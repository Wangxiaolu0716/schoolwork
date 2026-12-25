#!/usr/bin/env node
'use strict';

/**
 * Build ocs_enhanced.user.js from:
 *   - vendor/ocs/ocs.user.js         (OCS 5.11.0, MIT)
 *   - icve_userscript.user.js        (this repo's 智慧职教 helper, built by build_userscript.js)
 *   - plugins/cx_fullmark.user.js    (adapted DS4.1 超星作业满分助手)
 *
 * The three modules are IIFEs. OCS needs @run-at document-start and frames, so
 * the combined header keeps OCS's metadata and drops per-module @noframes /
 * @run-at. Module-level domain guards keep the modules scoped to their sites.
 */

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const vendorPath = path.join(root, 'vendor', 'ocs', 'ocs.user.js');
const icvePath = path.join(root, 'icve_userscript.user.js');
const cxPath = path.join(root, 'plugins', 'cx_fullmark.user.js');
const outPath = path.join(root, 'ocs_enhanced.user.js');

function splitUserscript(file, label) {
  // Normalize line endings so Windows and Linux produce the same bundle.
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const match = text.match(/^\/\/ ==UserScript==\r?\n([\s\S]*?)^\/\/ ==\/UserScript==\r?\n?/m);
  if (!match) throw new Error(`${label}: 找不到 UserScript 元数据头`);
  const meta = [];
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^\/\/\s*@(\S+)(?:\s+(.*))?$/);
    if (m) meta.push({ key: m[1], value: (m[2] || '').trim() });
  }
  return { meta, body: text.slice(match.index + match[0].length) };
}

function getOne(meta, key, label) {
  const values = meta.filter((m) => m.key === key).map((m) => m.value);
  if (values.length !== 1 || !values[0]) throw new Error(`${label}: @${key} 数量异常 (${values.length})`);
  return values[0];
}

function getAll(meta, key) {
  return meta.filter((m) => m.key === key).map((m) => m.value).filter(Boolean);
}

function uniq(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

const ocs = splitUserscript(vendorPath, 'OCS');
const icve = splitUserscript(icvePath, 'icve');
const cx = splitUserscript(cxPath, 'cx');

const ocsVersion = getOne(ocs.meta, 'version', 'OCS');
const icveVersion = getOne(icve.meta, 'version', 'icve');
const cxVersion = getOne(cx.meta, 'version', 'cx');
// ScriptCat requires semantic versioning: MAJOR.MINOR.PATCH (three numeric parts).
const combinedVersion = '5.12.1';

// Keep OCS's grants, matches and connect targets, then add anything the
// helper modules need. Drop @noframes because OCS needs to run in frames.
const matches = uniq([...getAll(ocs.meta, 'match'), ...getAll(icve.meta, 'match'), ...getAll(cx.meta, 'match')]);
const grants = uniq([...getAll(ocs.meta, 'grant'), ...getAll(icve.meta, 'grant'), ...getAll(cx.meta, 'grant')]);
const connects = uniq([...getAll(ocs.meta, 'connect'), ...getAll(icve.meta, 'connect'), ...getAll(cx.meta, 'connect')]);

for (const needed of ['GM_xmlhttpRequest', 'GM_setValue', 'GM_getValue', 'GM_addStyle', 'GM_setClipboard', 'unsafeWindow']) {
  if (!grants.includes(needed)) throw new Error(`拒绝构建：缺少 @grant ${needed}`);
}
if (!matches.includes('*://*.chaoxing.com/*') || !matches.includes('*://*.chaoxing.cn/*')) {
  throw new Error('拒绝构建：@match 缺少超星域名');
}
if (!matches.includes('*://*.zjy2.icve.com.cn/*')) {
  throw new Error('拒绝构建：@match 缺少智慧职教 zjy2 域名');
}
if (getOne(ocs.meta, 'license', 'OCS') !== 'MIT') {
  throw new Error('拒绝构建：OCS 许可证不是 MIT');
}
if (getOne(ocs.meta, 'run-at', 'OCS') !== 'document-start') {
  throw new Error('拒绝构建：OCS 期望 document-start');
}
if (getOne(cx.meta, 'author', 'cx') !== 'local') {
  throw new Error('拒绝构建：超星满分助手作者信息异常');
}

const lines = [];
lines.push('// ==UserScript==');
lines.push('// @name         宇宙超级无敌答题助手');
// Deliberately keep the original namespace so ScriptCat sees this as the
// same userscript for update purposes after the repository rename.
lines.push('// @namespace    https://github.com/Wangxiaolu0716/icve-bank-helper#ocs-enhanced');
lines.push(`// @version      ${combinedVersion}`);
lines.push(
  `// @description  宇宙超级无敌答题助手：OCS ${ocsVersion} 网课助手 + 智慧职教 SPOC 题库助手 v${icveVersion}（444 题、按作业答案版本） + 超星作业满分助手 v${cxVersion}（DS4.1，自动答·交·查分·重做；需在面板填写自己的答题服务和 Token）。`
);
lines.push('// @author       enncy (OCS), @超级宅王小路 (智慧职教题库), local (超星满分助手)');
lines.push('// @license      MIT');
for (const item of matches) lines.push(`// @match        ${item}`);
for (const item of grants) lines.push(`// @grant        ${item}`);
for (const item of connects) lines.push(`// @connect      ${item}`);
lines.push('// @run-at       document-start');
lines.push('// @homepage     https://github.com/Wangxiaolu0716/schoolwork');
lines.push('// @supportURL   https://github.com/Wangxiaolu0716/schoolwork/issues');
lines.push('// @source       https://github.com/ocsjs/ocsjs');
lines.push('// @source       https://github.com/Wangxiaolu0716/schoolwork');
lines.push('// @icon         https://cdn.ocsjs.com/logo.png');
lines.push('// @antifeature  payment');
lines.push('// @updateURL    https://raw.githubusercontent.com/Wangxiaolu0716/schoolwork/main/ocs_enhanced.user.js');
lines.push('// @downloadURL  https://raw.githubusercontent.com/Wangxiaolu0716/schoolwork/main/ocs_enhanced.user.js');
lines.push('// ==/UserScript==');
lines.push('');
lines.push('// ---------------------------------------------------------------------------');
lines.push(`// 融合脚本组成：`);
lines.push(`//   1. OCS ${ocsVersion} — Copyright (c) 2022 enncy — MIT — https://github.com/ocsjs/ocsjs`);
lines.push(`//   2. 智慧职教 SPOC 题库助手 v${icveVersion} — https://github.com/Wangxiaolu0716/schoolwork`);
lines.push(`//   3. 超星作业满分助手（DS4.1）v${cxVersion} — 改编自本地 ScriptCat 脚本（作者 local）`);
lines.push('//   4. 组合与适配 — Wangxiaolu0716 — MIT');
lines.push('// 许可证与来源详见 THIRD_PARTY_NOTICES.md 和 vendor/ocs/LICENSE。');
lines.push('// ---------------------------------------------------------------------------');
lines.push('');

let ocsBody = ocs.body.replace(/^\r?\n/, '');
const ocsTitleNeedle =
  'title: `${logoSvg} OCS <span style="font-size: 12px; color: #969696;">v${infos.script.version}</span>`';
const ocsTitleReplacement =
  'title: `${logoSvg} 宇宙超级无敌答题助手 <span style="font-size: 12px; color: #969696;">v${infos.script.version} · OCS</span>`';
if (ocsBody.split(ocsTitleNeedle).length !== 2) {
  throw new Error('OCS 面板标题与预期不一致，无法替换为“宇宙超级无敌答题助手”');
}
ocsBody = ocsBody.replace(ocsTitleNeedle, () => ocsTitleReplacement);
const icveBody = icve.body.replace(/^\r?\n/, '');
const cxBody = cx.body.replace(/^\r?\n/, '');

// Guard the existing icve helper: it was originally @noframes + exact @match,
// but it is now injected on every OCS-matched page. Keep it on zjy2 /study/.
const icveWrapped = [
  '// ── [模块] 智慧职教 SPOC 题库助手（原 icve_userscript.user.js）──────────────',
  'if (/(^|\\.)zjy2\\.icve\\.com\\.cn$/i.test(location.hostname) && /^\\/study(?:\\/|$)/.test(location.pathname)) {',
  icveBody,
  '}'
].join('\n');

// The cx module has its own guard at the top of the IIFE.
const cxWrapped = [
  '// ── [模块] 超星作业满分助手（DS4.1，原 ScriptCat 本地脚本）───────────────────',
  cxBody
].join('\n');

const output = [
  ...lines,
  ocsBody.trimEnd(),
  '',
  ';',
  '',
  icveWrapped.trimEnd(),
  '',
  ';',
  '',
  cxWrapped.trimEnd(),
  ''
].join('\n');

fs.writeFileSync(outPath, output, 'utf8');
console.log(`built ${path.basename(outPath)}: OCS ${ocsVersion}, icve ${icveVersion}, cx ${cxVersion}, version ${combinedVersion}, ${Buffer.byteLength(output, 'utf8')} bytes`);
console.log(`metadata: ${matches.length} matches, ${grants.length} grants, ${connects.length} connects`);
