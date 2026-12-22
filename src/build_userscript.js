#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const bankPath = path.join(root, 'icve_bank.json');
const templatePath = path.join(__dirname, 'icve_userscript.template.js');
const outPath = path.join(root, 'icve_userscript.user.js');

const source = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
const full = source.questions;
if (!Array.isArray(full) || !full.length) {
  throw new Error('icve_bank.json 里没有 questions 数组');
}

const compact = full.map((q) => ({
  id: q.id,
  source: q.source,
  examId: q.examId || '',
  taskId: q.taskId || '',
  no: q.no || 0,
  type: q.type,
  score: q.score || 0,
  stem: q.stem,
  options: (q.options || []).map((o) => ({ key: o.key, text: o.text })),
  answer: q.answer,
  answerTexts: q.answerTexts,
  explanation: q.explanation,
  stemKey: q.stemKey,
  variants: (q.variants || []).map((v) => ({
    id: v.id,
    examId: v.examId || '',
    taskId: v.taskId || '',
    source: v.source || '',
    no: v.no || 0,
    answer: v.answer || '',
    answerTexts: v.answerTexts || [],
    options: (v.options || []).map((o) => ({ key: o.key, text: o.text })),
    fallback: v.fallback !== false
  }))
}));

const bankJson = JSON.stringify(compact)
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029');

const template = fs.readFileSync(templatePath, 'utf8');
if (!template.includes('__BANK_JSON__')) {
  throw new Error('模板里找不到 __BANK_JSON__ 占位符');
}

const output = template.replace('__BANK_JSON__', bankJson);
fs.writeFileSync(outPath, output, 'utf8');
console.log(`built ${compact.length} items -> ${path.relative(root, outPath)} (${Buffer.byteLength(output, 'utf8')} bytes)`);
