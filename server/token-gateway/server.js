#!/usr/bin/env node
'use strict';

/**
 * 轻量 Token 网关：
 *   - 给插件发放带次数/有效期限制的 Token
 *   - 校验后转发到原有答题服务，原有服务的 Token 只保存在服务器环境变量里
 *   - 默认只监听 127.0.0.1，对外使用请放在 HTTPS 反向代理后面
 *
 * 仅使用 Node.js 内置模块（Node 18+，建议 Node 20 LTS）。
 */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const HOST = String(process.env.HOST || '127.0.0.1');
const PORT = Number(process.env.PORT || 8790);
const UPSTREAM_URL = String(process.env.UPSTREAM_URL || '').replace(/\/+$/, '');
const UPSTREAM_TOKEN = String(process.env.UPSTREAM_TOKEN || '');
const ADMIN_TOKEN = String(process.env.ADMIN_TOKEN || '');
const DATA_FILE = process.env.DATA_FILE
  ? path.resolve(process.env.DATA_FILE)
  : path.join(__dirname, 'data.json');
const MAX_BODY_BYTES = Number(process.env.MAX_BODY_BYTES || 1024 * 1024);
const UPSTREAM_TIMEOUT_MS = Number(process.env.UPSTREAM_TIMEOUT_MS || 70000);
const UPSTREAM_ENDPOINT = UPSTREAM_URL
  ? (/\/search$/.test(UPSTREAM_URL) ? UPSTREAM_URL : UPSTREAM_URL + '/search')
  : '';

if (!UPSTREAM_URL || !UPSTREAM_TOKEN || !ADMIN_TOKEN) {
  console.error('缺少环境变量：UPSTREAM_URL、UPSTREAM_TOKEN、ADMIN_TOKEN 都必须设置');
  process.exit(1);
}
if (!Number.isInteger(PORT) || PORT < 0 || PORT > 65535) {
  console.error('PORT 不合法');
  process.exit(1);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

let data = { tokens: [] };

function normalizeData(raw) {
  const out = { tokens: Array.isArray(raw && raw.tokens) ? raw.tokens : [] };
  out.tokens = out.tokens
    .filter(function (t) { return t && typeof t === 'object'; })
    .map(function (t) {
      return {
        id: String(t.id || crypto.randomUUID()),
        label: String(t.label || '未命名').slice(0, 60),
        hash: String(t.hash || ''),
        limit: Number(t.limit) > 0 ? Math.floor(Number(t.limit)) : 0,
        used: Math.max(0, Math.floor(Number(t.used) || 0)),
        enabled: t.enabled !== false,
        expiresAt: Number(t.expiresAt) > 0 ? Number(t.expiresAt) : 0,
        createdAt: Number(t.createdAt) > 0 ? Number(t.createdAt) : Date.now(),
      };
    })
    .filter(function (t) { return /^[a-f0-9]{64}$/i.test(t.hash); });
  return out;
}

function saveData() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmp = DATA_FILE + '.tmp-' + process.pid;
    const text = JSON.stringify(data, null, 2);
    fs.writeFileSync(tmp, text, { encoding: 'utf8', mode: 0o600 });
    try {
      fs.renameSync(tmp, DATA_FILE);
    } catch (e) {
      // Windows 上目标文件已存在时 rename 可能失败，回退为直接覆盖写
      fs.writeFileSync(DATA_FILE, text, { encoding: 'utf8', mode: 0o600 });
      try { fs.unlinkSync(tmp); } catch (x) {}
    }
  } catch (e) {
    console.error('[token-gateway] 写入数据文件失败:', e.message);
  }
}

try {
  if (fs.existsSync(DATA_FILE)) {
    data = normalizeData(JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')));
    console.log('[token-gateway] 已加载 Token 数据：' + data.tokens.length + ' 个');
  } else {
    saveData();
    console.log('[token-gateway] 新建 Token 数据文件：' + DATA_FILE);
  }
} catch (e) {
  console.error('[token-gateway] 读取 Token 数据失败：' + DATA_FILE + ' — ' + e.message);
  process.exit(1);
}

function quotaOf(rec) {
  const limit = Math.max(0, Math.floor(Number(rec.limit) || 0));
  const used = Math.max(0, Math.floor(Number(rec.used) || 0));
  return {
    limit: limit,
    used: used,
    remaining: limit > 0 ? Math.max(0, limit - used) : null,
  };
}

function quotaHeaders(rec) {
  const q = quotaOf(rec);
  return {
    'X-Token-Limit': q.limit > 0 ? String(q.limit) : 'unlimited',
    'X-Token-Used': String(q.used),
    'X-Token-Remaining': q.limit > 0 ? String(q.remaining) : 'unlimited',
  };
}

function isExpired(rec) {
  return Number(rec.expiresAt) > 0 && Date.now() >= Number(rec.expiresAt);
}

function publicToken(rec) {
  const q = quotaOf(rec);
  return {
    id: rec.id,
    label: rec.label,
    limit: q.limit > 0 ? q.limit : null,
    unlimited: q.limit === 0,
    used: q.used,
    remaining: q.remaining,
    enabled: rec.enabled !== false,
    createdAt: rec.createdAt,
    expiresAt: rec.expiresAt || null,
  };
}

function getHeader(req, name) {
  const v = req.headers[name];
  return Array.isArray(v) ? v[0] : v;
}

function findToken(raw) {
  const value = String(raw || '').trim();
  if (!value) return null;
  const hash = hashToken(value);
  return data.tokens.find(function (t) { return t.hash === hash; }) || null;
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a || ''));
  const y = Buffer.from(String(b || ''));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function isAdmin(req) {
  return safeEqual(getHeader(req, 'x-admin-token'), ADMIN_TOKEN);
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'content-type,x-token,x-admin-token',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Expose-Headers': 'X-Token-Limit,X-Token-Used,X-Token-Remaining',
  };
}

function sendJson(res, status, payload, extraHeaders) {
  const body = Buffer.from(JSON.stringify(payload), 'utf8');
  res.writeHead(status, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
  }, extraHeaders || {}));
  res.end(body);
}

function readBody(req, maxBytes) {
  return new Promise(function (resolve, reject) {
    let total = 0;
    let tooLarge = false;
    const chunks = [];
    req.on('data', function (chunk) {
      total += chunk.length;
      if (total > maxBytes) {
        tooLarge = true;
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', function () {
      if (tooLarge) {
        const err = new Error('请求体过大');
        err.code = 'BODY_TOO_LARGE';
        reject(err);
        return;
      }
      resolve(Buffer.concat(chunks));
    });
    req.on('error', reject);
  });
}

function badTokenReason(rec) {
  if (!rec) return 'Token 无效';
  if (rec.enabled === false) return 'Token 已停用';
  if (isExpired(rec)) return 'Token 已过期';
  return '';
}

async function handleSearch(req, res) {
  const rec = findToken(getHeader(req, 'x-token'));
  const reason = badTokenReason(rec);
  if (reason) {
    req.resume();
    sendJson(res, 401, { code: 0, msg: reason }, corsHeaders());
    return;
  }

  const q = quotaOf(rec);
  if (q.limit > 0 && q.used >= q.limit) {
    req.resume();
    sendJson(res, 429, {
      code: 0,
      msg: 'Token 使用次数已用完（' + q.used + '/' + q.limit + '）',
    }, Object.assign(corsHeaders(), quotaHeaders(rec)));
    return;
  }

  let raw;
  try {
    raw = await readBody(req, MAX_BODY_BYTES);
  } catch (e) {
    sendJson(res, e.code === 'BODY_TOO_LARGE' ? 413 : 400, {
      code: 0,
      msg: e.code === 'BODY_TOO_LARGE' ? '请求体过大' : '读取请求失败',
    }, corsHeaders());
    return;
  }

  try {
    JSON.parse(raw.toString('utf8'));
  } catch (e) {
    sendJson(res, 400, { code: 0, msg: '请求体不是合法 JSON' }, corsHeaders());
    return;
  }

  // 先预占一次，防止并发请求同时越过上限；失败时再退回。
  rec.used = Math.max(0, Math.floor(Number(rec.used) || 0)) + 1;
  saveData();

  let upstreamRes;
  let text = '';
  try {
    upstreamRes = await fetch(UPSTREAM_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-token': UPSTREAM_TOKEN,
      },
      body: raw,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    text = await upstreamRes.text();
  } catch (e) {
    rec.used = Math.max(0, rec.used - 1);
    saveData();
    sendJson(res, 502, { code: 0, msg: '上游答题服务连接失败' }, Object.assign(corsHeaders(), quotaHeaders(rec)));
    return;
  }

  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch (e) {}
  const upstreamOk = upstreamRes.ok && parsed && parsed.code === 1 &&
    Array.isArray(parsed.answers) && parsed.answers.length > 0;
  if (!upstreamOk) {
    rec.used = Math.max(0, rec.used - 1);
    saveData();
  }

  const headers = Object.assign(corsHeaders(), quotaHeaders(rec), {
    'Content-Type': upstreamRes.headers.get('content-type') || 'application/json; charset=utf-8',
  });
  const body = Buffer.from(text, 'utf8');
  headers['Content-Length'] = body.length;
  res.writeHead(upstreamRes.status, headers);
  res.end(body);
}

function handleQuota(req, res) {
  const rec = findToken(getHeader(req, 'x-token'));
  const reason = badTokenReason(rec);
  if (reason) {
    sendJson(res, 401, { code: 0, msg: reason }, corsHeaders());
    return;
  }
  sendJson(res, 200, Object.assign({ code: 1 }, publicToken(rec)), Object.assign(corsHeaders(), quotaHeaders(rec)));
}

async function handleAdminCreate(req, res) {
  let raw;
  try {
    raw = await readBody(req, MAX_BODY_BYTES);
  } catch (e) {
    sendJson(res, e.code === 'BODY_TOO_LARGE' ? 413 : 400, { code: 0, msg: '读取请求失败' });
    return;
  }
  let body = {};
  if (raw.length) {
    try {
      body = JSON.parse(raw.toString('utf8'));
    } catch (e) {
      sendJson(res, 400, { code: 0, msg: '请求体不是合法 JSON' });
      return;
    }
  }

  let limit = 0;
  if (body.limit !== undefined && body.limit !== null) {
    const n = Number(body.limit);
    if (!Number.isInteger(n) || n < 0) {
      sendJson(res, 400, { code: 0, msg: 'limit 必须是非负整数；0 表示不限次数' });
      return;
    }
    limit = n;
  }

  let expiresAt = 0;
  if (body.expiresAt !== undefined && body.expiresAt !== null && body.expiresAt !== '') {
    const parsedMs = typeof body.expiresAt === 'number' ? body.expiresAt : Date.parse(String(body.expiresAt));
    if (!Number.isFinite(parsedMs) || parsedMs <= 0) {
      sendJson(res, 400, { code: 0, msg: 'expiresAt 必须是毫秒时间戳或可解析的日期字符串' });
      return;
    }
    if (parsedMs <= Date.now()) {
      sendJson(res, 400, { code: 0, msg: 'expiresAt 必须晚于当前时间' });
      return;
    }
    expiresAt = Math.floor(parsedMs);
  }

  const label = String(body.label || '未命名').trim().slice(0, 60) || '未命名';
  const plainText = 'ocg_' + crypto.randomBytes(24).toString('base64url');
  const rec = {
    id: crypto.randomUUID(),
    label: label,
    hash: hashToken(plainText),
    limit: limit,
    used: 0,
    enabled: true,
    expiresAt: expiresAt,
    createdAt: Date.now(),
  };
  data.tokens.push(rec);
  saveData();
  sendJson(res, 201, Object.assign({ code: 1, token: plainText }, publicToken(rec)));
}

function handleAdminList(req, res) {
  sendJson(res, 200, { code: 1, tokens: data.tokens.map(publicToken) });
}

function handleAdminToggle(req, res, id, enabled) {
  const rec = data.tokens.find(function (t) { return t.id === id; });
  if (!rec) {
    sendJson(res, 404, { code: 0, msg: 'Token 不存在' });
    return;
  }
  rec.enabled = enabled;
  saveData();
  sendJson(res, 200, Object.assign({ code: 1 }, publicToken(rec)));
}

const server = http.createServer(async function (req, res) {
  try {
    const url = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));
    const pathname = url.pathname;

    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders());
      res.end();
      return;
    }
    if (req.method === 'GET' && pathname === '/healthz') {
      sendJson(res, 200, { ok: true, service: 'token-gateway' });
      return;
    }
    if (req.method === 'POST' && pathname === '/search') {
      await handleSearch(req, res);
      return;
    }
    if (req.method === 'GET' && pathname === '/quota') {
      handleQuota(req, res);
      return;
    }

    if (pathname.startsWith('/admin/')) {
      if (!isAdmin(req)) {
        sendJson(res, 401, { code: 0, msg: '管理员凭据无效' });
        return;
      }
      if (req.method === 'POST' && pathname === '/admin/tokens') {
        await handleAdminCreate(req, res);
        return;
      }
      if (req.method === 'GET' && pathname === '/admin/tokens') {
        handleAdminList(req, res);
        return;
      }
      const m = pathname.match(/^\/admin\/tokens\/([^/]+)\/(disable|enable)$/);
      if (req.method === 'POST' && m) {
        handleAdminToggle(req, res, decodeURIComponent(m[1]), m[2] === 'enable');
        return;
      }
    }

    sendJson(res, 404, { code: 0, msg: '未找到接口' });
  } catch (e) {
    console.error('[token-gateway] 请求处理失败:', e && e.stack ? e.stack : e);
    if (!res.headersSent) {
      sendJson(res, 500, { code: 0, msg: '网关内部错误' });
    } else {
      try { res.end(); } catch (x) {}
    }
  }
});

server.listen(PORT, HOST, function () {
  const addr = server.address();
  console.log('[token-gateway] listening on http://' + HOST + ':' + addr.port);
  console.log('[token-gateway] upstream=' + UPSTREAM_ENDPOINT);
  console.log('[token-gateway] data=' + DATA_FILE);
});
