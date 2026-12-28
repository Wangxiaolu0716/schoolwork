'use strict';

/**
 * zero-dependency smoke test:
 *   node server/token-gateway/smoke-test.js
 * 启动一个 mock 上游和网关进程，检查限额、退款、停用、管理员鉴权。
 */

const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

const UPSTREAM_TOKEN = 'smoke-upstream-token';
const ADMIN_TOKEN = 'smoke-admin-token';

function listen(server) {
  return new Promise(function (resolve, reject) {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', function () {
      resolve(server.address().port);
    });
  });
}

function close(server) {
  return new Promise(function (resolve) {
    if (!server) return resolve();
    server.close(function () { resolve(); });
  });
}

function waitForGateway(child) {
  return new Promise(function (resolve, reject) {
    let output = '';
    const timer = setTimeout(function () {
      reject(new Error('网关启动超时：' + output));
    }, 10000);
    child.stdout.on('data', function (chunk) {
      output += chunk.toString();
      const m = output.match(/listening on http:\/\/127\.0\.0\.1:(\d+)/);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    });
    child.stderr.on('data', function (chunk) {
      output += chunk.toString();
    });
    child.once('exit', function (code) {
      clearTimeout(timer);
      reject(new Error('网关提前退出（' + code + '）：' + output));
    });
  });
}

async function request(method, url, body, headers) {
  const res = await fetch(url, {
    method: method,
    headers: Object.assign({ 'content-type': 'application/json' }, headers || {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch (e) {}
  return { status: res.status, headers: res.headers, json: json, text: text };
}

async function main() {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ocg-smoke-'));
  const upstream = http.createServer(function (req, res) {
    if (req.method !== 'POST' || req.url !== '/search') {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ code: 0, msg: 'not found' }));
      return;
    }
    let raw = '';
    req.on('data', function (chunk) { raw += chunk.toString(); });
    req.on('end', function () {
      if (req.headers['x-token'] !== UPSTREAM_TOKEN) {
        res.writeHead(401, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ code: 0, msg: 'bad upstream token' }));
        return;
      }
      let body = {};
      try { body = JSON.parse(raw); } catch (e) {}
      const ok = String(body.title || '') !== '' && String(body.title) !== 'FAIL';
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(ok ? { code: 1, answers: [{ answer: 'A' }] } : { code: 0, msg: 'no answer' }));
    });
  });

  let gateway = null;
  try {
    const upstreamPort = await listen(upstream);
    gateway = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
      env: Object.assign({}, process.env, {
        HOST: '127.0.0.1',
        PORT: '0',
        UPSTREAM_URL: 'http://127.0.0.1:' + upstreamPort,
        UPSTREAM_TOKEN: UPSTREAM_TOKEN,
        ADMIN_TOKEN: ADMIN_TOKEN,
        DATA_FILE: path.join(tempDir, 'data.json'),
      }),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const port = await waitForGateway(gateway);
    const base = 'http://127.0.0.1:' + port;

    // 管理员鉴权
    const noAdmin = await request('POST', base + '/admin/tokens', { label: 'x' });
    assert.equal(noAdmin.status, 401);
    const wrongAdmin = await request('POST', base + '/admin/tokens', { label: 'x' }, { 'x-admin-token': 'wrong' });
    assert.equal(wrongAdmin.status, 401);

    // 发行一个 2 次 Token
    const created = await request('POST', base + '/admin/tokens', { label: 'smoke-limit-2', limit: 2 }, { 'x-admin-token': ADMIN_TOKEN });
    assert.equal(created.status, 201, created.text);
    assert.equal(created.json.code, 1);
    assert.match(created.json.token, /^ocg_/);
    const token = created.json.token;

    // 无 Token / 错误 Token
    assert.equal((await request('POST', base + '/search', { title: 'q' })).status, 401);
    assert.equal((await request('POST', base + '/search', { title: 'q' }, { 'x-token': 'bad' })).status, 401);

    // 第 1、2 次，配额按请求预占并成功扣次
    const first = await request('POST', base + '/search', { title: 'q1' }, { 'x-token': token });
    assert.equal(first.status, 200, first.text);
    assert.equal(first.json.code, 1);
    assert.equal(first.headers.get('x-token-limit'), '2');
    assert.equal(first.headers.get('x-token-used'), '1');
    assert.equal(first.headers.get('x-token-remaining'), '1');

    const second = await request('POST', base + '/search', { title: 'q2' }, { 'x-token': token });
    assert.equal(second.status, 200, second.text);
    assert.equal(second.headers.get('x-token-used'), '2');
    assert.equal(second.headers.get('x-token-remaining'), '0');

    // 第 3 次被拦截
    const third = await request('POST', base + '/search', { title: 'q3' }, { 'x-token': token });
    assert.equal(third.status, 429, third.text);
    assert.equal(third.json.code, 0);
    assert.match(third.json.msg, /用完/);

    // 查询配额
    const quota = await request('GET', base + '/quota', undefined, { 'x-token': token });
    assert.equal(quota.status, 200, quota.text);
    assert.equal(quota.json.used, 2);
    assert.equal(quota.json.remaining, 0);
    assert.equal(quota.json.limit, 2);

    // 上游失败不计次：limit=1，先发一个会返回 code:0 的请求，再发成功请求
    const createdRefund = await request('POST', base + '/admin/tokens', { label: 'refund', limit: 1 }, { 'x-admin-token': ADMIN_TOKEN });
    const refundToken = createdRefund.json.token;
    const failedQuery = await request('POST', base + '/search', { title: 'FAIL' }, { 'x-token': refundToken });
    assert.equal(failedQuery.status, 200, failedQuery.text);
    assert.equal(failedQuery.json.code, 0);
    const retryAfterRefund = await request('POST', base + '/search', { title: 'ok' }, { 'x-token': refundToken });
    assert.equal(retryAfterRefund.status, 200, retryAfterRefund.text);
    assert.equal(retryAfterRefund.json.code, 1);
    assert.equal(retryAfterRefund.headers.get('x-token-remaining'), '0');

    // 管理员停用后不能再用
    const disabled = await request('POST', base + '/admin/tokens/' + created.json.id + '/disable', {}, { 'x-admin-token': ADMIN_TOKEN });
    assert.equal(disabled.status, 200, disabled.text);
    assert.equal(disabled.json.enabled, false);
    assert.equal((await request('POST', base + '/search', { title: 'q' }, { 'x-token': token })).status, 401);

    // 列表接口
    const list = await request('GET', base + '/admin/tokens', undefined, { 'x-admin-token': ADMIN_TOKEN });
    assert.equal(list.status, 200, list.text);
    assert.equal(list.json.code, 1);
    assert.ok(list.json.tokens.length >= 2);
    assert.equal(JSON.stringify(list.json).includes(token), false, '列表不应返回明文 Token');

    console.log('OK: token gateway smoke test passed');
  } finally {
    if (gateway) gateway.kill();
    await close(upstream);
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch (e) {}
  }
}

main().catch(function (err) {
  console.error(err && err.stack ? err.stack : err);
  process.exitCode = 1;
});
