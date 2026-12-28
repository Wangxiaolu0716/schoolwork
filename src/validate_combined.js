#!/usr/bin/env node
'use strict';

/**
 * Static checks for the combined OCS + icve + DS4.1 userscript.
 * Run after build_combined.js.
 */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const errors = [];
const fail = (message) => errors.push(message);

function read(file) {
  return fs.readFileSync(file, 'utf8');
}

function splitHeader(text, label) {
  const match = text.match(/^\/\/ ==UserScript==\r?\n([\s\S]*?)^\/\/ ==\/UserScript==\r?\n?/m);
  if (!match) {
    fail(`${label}: 缺少 UserScript 元数据头`);
    return { meta: [], body: text };
  }
  const meta = [];
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^\/\/\s*@(\S+)(?:\s+(.*))?$/);
    if (m) meta.push({ key: m[1], value: (m[2] || '').trim() });
  }
  return { meta, body: text.slice(match.index + match[0].length) };
}

function values(meta, key) {
  return meta.filter((m) => m.key === key).map((m) => m.value);
}

function one(meta, key) {
  const list = values(meta, key);
  return list.length === 1 ? list[0] : null;
}

const ocsFile = path.join(root, 'vendor', 'ocs', 'ocs.user.js');
const combinedFile = path.join(root, 'ocs_enhanced.user.js');
const pluginFile = path.join(root, 'plugins', 'cx_fullmark.user.js');

if (!fs.existsSync(ocsFile)) fail('缺少 vendor/ocs/ocs.user.js');
if (!fs.existsSync(combinedFile)) fail('缺少 ocs_enhanced.user.js');
if (!fs.existsSync(pluginFile)) fail('缺少 plugins/cx_fullmark.user.js');

if (!errors.length) {
  const ocs = splitHeader(read(ocsFile), 'OCS');
  const combined = splitHeader(read(combinedFile), 'combined');
  const plugin = splitHeader(read(pluginFile), 'plugin');

  const ocsVersion = one(ocs.meta, 'version');
  const combinedVersion = one(combined.meta, 'version');

  if (!/^\d+\.\d+\.\d+$/.test(String(combinedVersion || ''))) {
    fail(`combined 版本 ${combinedVersion} 不是合法的三段式 semver`);
  }
  if (one(combined.meta, 'name') !== '宇宙超级无敌答题助手') {
    fail('combined @name 不是“宇宙超级无敌答题助手”');
  }
  if (one(combined.meta, 'license') !== 'MIT') fail('combined @license 不是 MIT');
  if (one(combined.meta, 'run-at') !== 'document-start') fail('combined @run-at 不是 document-start');
  if (values(combined.meta, 'noframes').length) fail('combined 不能带 @noframes（会破坏 OCS 的 iframe 功能）');

  const expectedUpdate = 'https://raw.githubusercontent.com/Wangxiaolu0716/schoolwork/main/ocs_enhanced.user.js';
  if (one(combined.meta, 'updateURL') !== expectedUpdate) fail('combined @updateURL 异常');
  if (one(combined.meta, 'downloadURL') !== expectedUpdate) fail('combined @downloadURL 异常');

  const matches = values(combined.meta, 'match');
  for (const required of ['*://*.chaoxing.com/*', '*://*.chaoxing.cn/*', '*://*.zjy2.icve.com.cn/*', '*://*.icve.com.cn/*']) {
    if (!matches.includes(required)) fail(`combined @match 缺少 ${required}`);
  }

  const grants = values(combined.meta, 'grant');
  for (const required of [
    'GM_info',
    'GM_setValue',
    'GM_getValue',
    'GM_xmlhttpRequest',
    'GM_addStyle',
    'GM_setClipboard',
    'unsafeWindow'
  ]) {
    if (!grants.includes(required)) fail(`combined @grant 缺少 ${required}`);
  }

  if (!values(combined.meta, 'connect').includes('*')) {
    fail('combined @connect 缺少 *（4.1 答题服务地址可配置）');
  }

  if (!combined.body.includes('const STYLE =')) fail('combined 里找不到 OCS 主体');
  if (!combined.body.includes('宇宙超级无敌答题助手'))
    fail('combined 面板标题没有替换为“宇宙超级无敌答题助手”');
  if (combined.body.includes('title: `${logoSvg} OCS <span')) fail('combined 里仍残留旧 OCS 面板标题');
  if (!combined.body.includes('icveBankHelper.userBank.v1')) fail('combined 里找不到智慧职教题库模块');
  if (!combined.body.includes('cxfm_cfg_v1')) fail('combined 里找不到超星满分助手模块');

  if (!combined.body.includes('zjy2\\.icve\\.com\\.cn')) fail('combined 缺少智慧职教模块域名保护');
  if (!combined.body.includes('chaoxing\\.(com|cn)')) fail('combined 缺少超星模块域名保护');

  if (!combined.body.includes('THIRD_PARTY_NOTICES.md')) fail('combined 缺少第三方来源说明');
  if (!combined.body.includes('https://github.com/ocsjs/ocsjs')) fail('combined 缺少 OCS 源仓库链接');

  const pluginText = read(pluginFile);
  if (!/^\d+\.\d+\.\d+$/.test(String(one(plugin.meta, 'version') || ''))) {
    fail('4.1 插件 @version 不是合法的三段式 semver');
  }
  const endpointDefault = pluginText.match(/const CFG_DEFAULT = \{[\s\S]*?endpoint:\s*"([^"]*)"/);
  const tokenDefault = pluginText.match(/const CFG_DEFAULT = \{[\s\S]*?token:\s*"([^"]*)"/);
  if (!endpointDefault || endpointDefault[1].trim()) fail('4.1 插件默认 config 仍包含硬编码答题服务地址');
  if (!tokenDefault || tokenDefault[1].trim()) fail('4.1 插件默认 config 仍包含硬编码 Token');
  if (!pluginText.includes('请先在设置里填写答题服务地址和 Token')) fail('4.1 插件缺少未配置服务时的保护');
  if (/^\/\/ @connect\s+121\.43\.151\.118/m.test(pluginText)) fail('4.1 插件仍包含旧的答题服务 IP 限制');
  if (!pluginText.includes('fillFast: true')) fail('4.1 插件缺少极速填充默认开关');
  if (!pluginText.includes('autoNextWork: true')) fail('4.1 插件缺少自动下一份默认开关');
  if (!pluginText.includes('async function applyQuestionPlan')) fail('4.1 插件缺少批量填涂入口');
  if (!pluginText.includes('id="cxfm-c-fast"') || !pluginText.includes('id="cxfm-c-next"')) {
    fail('4.1 插件设置面板缺少极速填充/自动下一份开关');
  }
  if (!pluginText.includes('x-token-remaining')) fail('4.1 插件缺少 Token 剩余额度显示解析');

  if (errors.length) {
    console.log(`FAIL: ${errors.length} error(s)`);
    for (const message of errors) console.log(' -', message);
  } else {
    const icve = splitHeader(read(path.join(root, 'icve_userscript.user.js')), 'icve');
    console.log(`OK: combined OCS ${ocsVersion} + icve ${one(icve.meta, 'version')} + cx ${one(plugin.meta, 'version')}, version ${combinedVersion}, ${matches.length} matches, ${grants.length} grants`);
  }
}

if (errors.length) process.exit(1);
