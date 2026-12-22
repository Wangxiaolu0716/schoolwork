// ==UserScript==
// @name         智慧职教 SPOC 题库助手（诊断 / 自动作答 / 抓答案）
// @namespace    local.icve.bank.helper
// @version      1.2.0
// @description  智慧职教 zjy2.icve.com.cn：诊断当前页面、按内置/导入题库自动填答（自适应题目与选项乱序、按作业答案版本）、抓取详情页官方正确答案、导入导出题库 JSON。
// @author       @超级宅王小路
// @match        https://zjy2.icve.com.cn/study/*
// @homepageURL  https://github.com/Wangxiaolu0716/icve-bank-helper
// @supportURL   https://github.com/Wangxiaolu0716/icve-bank-helper/issues
// @updateURL    https://raw.githubusercontent.com/Wangxiaolu0716/icve-bank-helper/main/icve_userscript.user.js
// @downloadURL  https://raw.githubusercontent.com/Wangxiaolu0716/icve-bank-helper/main/icve_userscript.user.js
// @grant        GM_setClipboard
// @grant        GM_addStyle
// @run-at       document-idle
// @noframes
// ==/UserScript==

(function () {
  'use strict';
  if (window.top !== window) return;

  const VERSION = '1.2.0';
  const PANEL_ID = 'ibh-panel';
  const USER_BANK_KEY = 'icveBankHelper.userBank.v1';
  const POS_KEY = 'icveBankHelper.panelPos.v1';
  const BUILTIN_BANK = __BANK_JSON__;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const cleanText = (s) => String(s == null ? '' : s)
    .replace(/\u00a0/g, ' ')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();

  function normStem(s) {
    return String(s == null ? '' : s)
      .replace(/\u00a0/g, ' ')
      .replace(/[\u200b-\u200f\u2028\u2029\ufeff]/g, '')
      .replace(/\s+/g, '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[，。、；：？！,.;:?!'"“”‘’（）()【】\[\]《》<>—\-_\/\\]/g, '');
  }

  function judgePolarity(text) {
    const n = cleanText(text).toLowerCase().replace(/[\s.。．]/g, '');
    if (['正确', '对', '是', '√', 'true', 't', 'yes', 'y'].includes(n)) return 'pos';
    if (['错误', '错', '否', '×', 'x', 'false', 'f', 'no', 'n'].includes(n)) return 'neg';
    return '';
  }

  function letterAt(i) {
    return i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + (i % 26));
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    try {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      const cs = getComputedStyle(el);
      return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0.05;
    } catch (e) {
      return false;
    }
  }

  let panel = null;

  function inPanel(el) {
    try {
      return !!(el && el.closest && el.closest('#' + PANEL_ID));
    } catch (e) {
      return false;
    }
  }

  /* ================================================================== */
  /* 题库                                                               */
  /* ================================================================== */

  function normalizeBankItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const stem = cleanText(raw.stem || raw.q || raw.title || '');
    if (!stem) return null;

    let opts = raw.options || raw.o || [];
    if (!Array.isArray(opts)) opts = [];
    opts = opts.map((o, i) => {
      if (typeof o === 'string') return { key: letterAt(i), text: cleanText(o) };
      return {
        key: String(o.key != null ? o.key : (o.letter != null ? o.letter : (o.k != null ? o.k : letterAt(i)))).toUpperCase(),
        text: cleanText(o.text != null ? o.text : (o.t != null ? o.t : ''))
      };
    }).filter((o) => o.text);

    let texts = raw.answerTexts || raw.correctTexts || raw.correctText || raw.a || [];
    if (!Array.isArray(texts)) texts = [String(texts)];
    texts = texts.map((t) => cleanText(t)).filter(Boolean);

    let answer = String(
      raw.answer != null ? raw.answer :
      (raw.correctRaw != null ? raw.correctRaw : (raw.l != null ? raw.l : ''))
    ).replace(/[^A-Za-z]/g, '').toUpperCase();

    if (!texts.length && answer && opts.length) {
      texts = answer.split('').map((ch) => {
        const hit = opts.find((o) => o.key === ch);
        return hit ? hit.text : '';
      }).filter(Boolean);
    }
    if (!answer && texts.length) {
      answer = opts.filter((o) => texts.some((t) => normStem(o.text) === normStem(t))).map((o) => o.key).join('');
    }

    const variants = Array.isArray(raw.variants)
      ? raw.variants.map(normalizeVariant).filter(Boolean)
      : [];

    return {
      id: String(raw.id || raw.i || ''),
      source: raw.source || raw.s || '',
      examId: raw.examId || '',
      taskId: raw.taskId || '',
      no: Number(raw.no) || 0,
      type: raw.type || raw.t || '',
      stem,
      options: opts,
      answer,
      answerTexts: texts,
      explanation: cleanText(raw.explanation || raw.e || ''),
      stemKey: normStem(stem),
      variants
    };
  }

  function normalizeVariant(raw) {
    if (!raw || typeof raw !== 'object') return null;
    let opts = raw.options || raw.o || [];
    if (!Array.isArray(opts)) opts = [];
    opts = opts.map((o, i) => {
      if (typeof o === 'string') return { key: letterAt(i), text: cleanText(o) };
      return {
        key: String(o.key != null ? o.key : (o.letter != null ? o.letter : (o.k != null ? o.k : letterAt(i)))).toUpperCase(),
        text: cleanText(o.text != null ? o.text : (o.t != null ? o.t : ''))
      };
    }).filter((o) => o.text);
    let texts = raw.answerTexts || raw.correctTexts || raw.correctText || raw.a || [];
    if (!Array.isArray(texts)) texts = [String(texts)];
    texts = texts.map((t) => cleanText(t)).filter(Boolean);
    let answer = String(
      raw.answer != null ? raw.answer :
      (raw.correctRaw != null ? raw.correctRaw : (raw.l != null ? raw.l : ''))
    ).replace(/[^A-Za-z]/g, '').toUpperCase();
    if (!texts.length && answer && opts.length) {
      texts = answer.split('').map((ch) => {
        const hit = opts.find((o) => o.key === ch);
        return hit ? hit.text : '';
      }).filter(Boolean);
    }
    if (!texts.length) return null;
    return {
      id: String(raw.id || raw.i || ''),
      examId: raw.examId || '',
      taskId: raw.taskId || '',
      source: raw.source || raw.s || '',
      no: Number(raw.no) || 0,
      answer,
      answerTexts: texts,
      options: opts,
      fallback: raw.fallback !== false
    };
  }

  function loadUserItems() {
    try {
      const raw = window.localStorage.getItem(USER_BANK_KEY);
      if (!raw) return [];
      const j = JSON.parse(raw);
      if (Array.isArray(j)) return j;
      if (j && Array.isArray(j.questions)) return j.questions;
    } catch (e) { /* ignore */ }
    return [];
  }

  function saveUserItems(items) {
    try {
      window.localStorage.setItem(USER_BANK_KEY, JSON.stringify(items));
      return true;
    } catch (e) {
      return false;
    }
  }

  const builtinItems = BUILTIN_BANK.map(normalizeBankItem).filter(Boolean);
  let userItems = loadUserItems().map(normalizeBankItem).filter(Boolean);
  let bank = buildBank();

  function buildBank() {
    const builtinByStem = new Map();
    for (const q of builtinItems) {
      if (q && q.stemKey && !builtinByStem.has(q.stemKey)) builtinByStem.set(q.stemKey, q);
    }
    const extraUserItems = [];
    for (const u of userItems) {
      if (!u) continue;
      const b = builtinByStem.get(u.stemKey);
      // Same-answer copies of a built-in question are redundant. Keep user
      // items that carry variants or a different answer, so no exam-specific
      // information is lost.
      if (b && (!u.variants || !u.variants.length) && sameAnswerSet(b, u)) continue;
      extraUserItems.push(u);
    }
    const byId = new Map();
    const noIdItems = [];
    for (const q of builtinItems.concat(extraUserItems)) {
      if (!q) continue;
      if (q.id) byId.set(q.id, q);
      else noIdItems.push(q);
    }
    const all = Array.from(byId.values());
    for (const q of noIdItems) {
      if (!all.some((x) => x.stemKey === q.stemKey)) all.push(q);
    }
    const byStem = new Map();
    for (const q of all) {
      if (q.stemKey && !byStem.has(q.stemKey)) byStem.set(q.stemKey, q);
    }
    const variantById = new Map();
    for (const q of all) {
      for (const v of (q.variants || [])) {
        if (!v || !v.id) continue;
        const list = variantById.get(v.id);
        if (list) list.push({ entry: q, variant: v });
        else variantById.set(v.id, [{ entry: q, variant: v }]);
      }
    }
    return { all, byId, byStem, variantById };
  }

  function rebuildBank() {
    bank = buildBank();
  }

  function upsertUserItems(models) {
    let added = 0;
    let updated = 0;
    for (const q of models) {
      const idx = userItems.findIndex((x) => (q.id && x.id === q.id) || (!q.id && x.stemKey === q.stemKey));
      if (idx >= 0) {
        userItems[idx] = q;
        updated++;
      } else {
        userItems.push(q);
        added++;
      }
    }
    if (added || updated) saveUserItems(userItems);
    rebuildBank();
    return { added, updated };
  }

  function currentExamId() {
    try {
      const p = new URLSearchParams(location.search);
      return p.get('id') || p.get('examId') || p.get('examPaperId') || '';
    } catch (e) {
      return '';
    }
  }

  function mergeVariant(base, variant) {
    return Object.assign({}, base, {
      id: variant.id || base.id,
      examId: variant.examId || base.examId,
      taskId: variant.taskId || base.taskId,
      source: variant.source || base.source,
      no: variant.no || base.no,
      answer: variant.answer || base.answer,
      answerTexts: variant.answerTexts && variant.answerTexts.length ? variant.answerTexts : base.answerTexts,
      options: variant.options && variant.options.length ? variant.options : base.options
    });
  }

  function pickVariantForExam(entry) {
    const variants = entry && entry.variants ? entry.variants : [];
    if (!variants.length) return null;
    const examId = currentExamId();
    if (!examId) return null;
    const safe = variants.filter((v) => v.examId === examId && v.fallback !== false);
    if (!safe.length) return null;
    const keys = new Set(safe.map((v) => (v.answerTexts || []).map(normStem).filter(Boolean).sort().join('|')));
    if (keys.size !== 1) return null;
    return safe[0];
  }

  function findBankEntry(q) {
    if (q.id && bank.byId.has(q.id)) return bank.byId.get(q.id);
    if (q.id && bank.variantById && bank.variantById.has(q.id)) {
      const list = bank.variantById.get(q.id);
      const hit = list.find((x) => x.entry.stemKey === q.stemKey) || list[0];
      if (hit) return mergeVariant(hit.entry, hit.variant);
    }
    if (q.stemKey && bank.byStem.has(q.stemKey)) {
      const entry = bank.byStem.get(q.stemKey);
      const v = pickVariantForExam(entry);
      return v ? mergeVariant(entry, v) : entry;
    }
    return null;
  }

  function sameAnswerSet(a, b) {
    const one = (a.answerTexts || []).map(normStem).filter(Boolean).sort().join('|');
    const two = (b.answerTexts || []).map(normStem).filter(Boolean).sort().join('|');
    return !!one && one === two;
  }

  function findOptionIndices(options, bq) {
    if (!options || !options.length || !bq) return [];
    const out = [];
    for (const wanted of (bq.answerTexts || [])) {
      if (!wanted) continue;
      let idx = options.findIndex((o) => normStem(o.text) === normStem(wanted));
      if (idx < 0) {
        const pol = judgePolarity(wanted);
        if (pol) idx = options.findIndex((o) => judgePolarity(o.text) === pol);
      }
      if (idx < 0) {
        idx = options.findIndex((o) => {
          const a = normStem(o.text);
          const b = normStem(wanted);
          return !!(a && b && (a.includes(b) || b.includes(a)));
        });
      }
      if (idx >= 0 && !out.includes(idx)) out.push(idx);
    }
    if (!out.length && bq.answer && bq.options && bq.options.length === options.length) {
      const sameOrder = bq.options.every((bo, i) => options[i] && normStem(bo.text) === normStem(options[i].text));
      if (sameOrder) {
        for (const ch of bq.answer) {
          const idx = options.findIndex((o) => o.key === ch);
          if (idx >= 0 && !out.includes(idx)) out.push(idx);
        }
      }
    }
    return out.sort((a, b) => a - b);
  }

  /* ================================================================== */
  /* 页面解析                                                           */
  /* ================================================================== */

  function getQuestionRoots() {
    let roots = Array.from(document.querySelectorAll('.subjectList .subjectDet'));
    if (!roots.length) roots = Array.from(document.querySelectorAll('.subjectDet, .questionLi'));
    const seen = new Set();
    return roots.filter((r) => {
      if (seen.has(r)) return false;
      seen.add(r);
      return !!(r.innerText || '').trim();
    });
  }

  function parseHeader(text) {
    const head = cleanText(text);
    const hm = head.match(/^\s*(\d+)\s*[\.、．]?\s*【\s*([^】]+?)\s*】\s*(?:[（(]?\s*([\d.]+)\s*分?\s*[)）]?)?/);
    return {
      no: hm ? Number(hm[1]) : null,
      type: hm ? String(hm[2]).replace(/\s+/g, '') : '',
      score: hm && hm[3] ? Number(hm[3]) : null
    };
  }

  function getHeaderText(root) {
    const el = root.querySelector('.title, .seeTitle .xvhao, .xvhao, .question-title');
    return cleanText(el ? (el.innerText || el.textContent || '') : '');
  }

  function getStem(root) {
    const candidates = [
      root.querySelector('h5 .htmlP'),
      root.querySelector('h5'),
      root.querySelector('.titleBox .seeTitle .htmlP'),
      root.querySelector('.titleBox .seeTitle'),
      root.querySelector('.seeTitle .htmlP')
    ];
    for (const el of candidates) {
      if (!el) continue;
      const clone = el.cloneNode(true);
      clone.querySelectorAll('.xvhao, .title, .el-tag').forEach((n) => n.remove());
      const t = cleanText(clone.innerText || clone.textContent || '');
      if (t) return t;
    }
    return '';
  }

  function isOptionSelectedEl(el) {
    if (!el) return false;
    try {
      if (el.classList && el.classList.contains('is-checked')) return true;
      if (el.getAttribute && el.getAttribute('aria-checked') === 'true') return true;
      const inp = el.querySelector && el.querySelector('input');
      if (inp && inp.checked) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function parseOptions(root) {
    let els = Array.from(root.querySelectorAll('.optionList label'));
    if (!els.length) els = Array.from(root.querySelectorAll('.optionList [role="radio"], .optionList [role="checkbox"], .optionList li'));
    if (!els.length) els = Array.from(root.querySelectorAll('.stem_answer .answerBg'));

    const out = [];
    els.forEach((el, i) => {
      let txt = cleanText(el.innerText || el.textContent || '');
      if (!txt) return;
      let key = '';
      const m = txt.match(/^\s*([A-Za-z])\s*[.、．:：)）]?\s*/);
      if (m) {
        key = m[1].toUpperCase();
        txt = txt.slice(m[0].length).trim();
      }
      if (!key) key = letterAt(i);
      const input = el.querySelector('input');
      out.push({
        el,
        key,
        text: txt,
        input,
        selected: isOptionSelectedEl(el)
      });
    });
    return out;
  }

  function parseDomQuestion(root, idx) {
    const header = parseHeader(getHeaderText(root));
    const stem = getStem(root);
    return {
      root,
      id: root.id || '',
      no: header.no || (idx + 1),
      type: header.type,
      score: header.score,
      stem,
      stemKey: normStem(stem),
      options: parseOptions(root)
    };
  }

  function parseAnswerInfo(root, options) {
    const ansEl = root.querySelector('.answerDet');
    if (!ansEl) return null;
    const ansText = String(ansEl.innerText || '').replace(/\u00a0/g, ' ').replace(/\r/g, '');
    const am = ansText.match(/正确答案\s*[:：]\s*([\s\S]*?)(?=\n?\s*解析\s*[:：]|$)/);
    const em = ansText.match(/解析\s*[:：]\s*([\s\S]*)$/);
    const rawAns = (am ? am[1] : '').replace(/\s+/g, '').trim();

    let letters = [];
    const rawLetters = (rawAns.match(/[A-Za-z]/g) || []).map((c) => c.toUpperCase());
    if (rawLetters.length && rawLetters.every((ch) => options.some((o) => o.key === ch))) {
      letters = Array.from(new Set(rawLetters));
    }
    let texts = letters.map((ch) => {
      const hit = options.find((o) => o.key === ch);
      return hit ? hit.text : '';
    }).filter(Boolean);

    if (!texts.length && rawAns) {
      const pol = judgePolarity(rawAns);
      if (pol) {
        const hit = options.find((o) => judgePolarity(o.text) === pol);
        if (hit) {
          texts = [hit.text];
          letters = [hit.key];
        }
      }
      if (!texts.length) {
        const hit = options.find((o) => normStem(o.text) === normStem(rawAns));
        if (hit) {
          texts = [hit.text];
          letters = [hit.key];
        }
      }
      if (!texts.length) texts = [rawAns];
    }

    if (!texts.length) return null;
    return {
      letters,
      texts,
      explanation: cleanText(em ? em[1] : '').replace(/\n+/g, ' ')
    };
  }

  function findExamName() {
    const lines = String(document.body.innerText || '').split('\n').map((s) => s.trim()).filter(Boolean);
    for (const line of lines.slice(0, 40)) {
      if (line.length > 40) continue;
      if (/得分|用时|次数|提交时间|批阅|要求|返回/.test(line)) continue;
      if (/^(复习题|模块|第.+章|TR_|.{0,14}(作业|测验|考试|练习))/.test(line)) return line;
    }
    return '';
  }

  function domToBank(root, idx, source) {
    const q = parseDomQuestion(root, idx);
    const info = parseAnswerInfo(root, q.options);
    if (!info) return null;
    const params = new URLSearchParams(location.search);
    return {
      id: q.id,
      source: source || '页面抓取',
      examId: params.get('id') || '',
      taskId: params.get('taskId') || '',
      no: q.no,
      type: q.type,
      score: q.score,
      stem: q.stem,
      options: q.options.map((o) => ({ key: o.key, text: o.text })),
      answer: info.letters.join(''),
      answerTexts: info.texts,
      explanation: info.explanation
    };
  }

  function detectKind() {
    const roots = getQuestionRoots();
    if (!roots.length) return 'other';
    if (document.querySelectorAll('.answerDet').length > 0) return 'view';
    for (const r of roots) {
      const inputs = r.querySelectorAll('input[type="radio"], input[type="checkbox"]');
      for (const inp of inputs) {
        if (!inp.disabled) return 'work';
      }
    }
    return 'view-locked';
  }

  /* ================================================================== */
  /* 日志与面板                                                         */
  /* ================================================================== */

  const logLines = [];
  let busy = false;

  function log(msg) {
    const line = new Date().toLocaleTimeString('zh-CN', { hour12: false }) + ' ' + msg;
    logLines.push(line);
    if (logLines.length > 80) logLines.shift();
    try { console.log('[ICVE-BANK]', msg); } catch (e) { /* ignore */ }
    const el = document.getElementById('ibh-log');
    if (el) {
      el.textContent = logLines.slice(-11).join('\n');
      el.scrollTop = el.scrollHeight;
    }
  }

  function copyText(text) {
    try {
      if (typeof GM_setClipboard === 'function') {
        GM_setClipboard(text, 'text');
        return true;
      }
    } catch (e) { /* ignore */ }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  const CSS = `
#ibh-panel{position:fixed;top:12px;right:12px;width:362px;z-index:2147483646;background:#fff;color:#1f2937;border:1px solid #d6e0ea;border-radius:10px;box-shadow:0 8px 24px rgba(15,23,42,.18);font:12px/1.5 -apple-system,"Microsoft YaHei",sans-serif;overflow:hidden}
#ibh-panel .ibh-hd{display:flex;align-items:center;gap:6px;padding:8px 10px;background:linear-gradient(90deg,#5b21b6,#2563eb);color:#fff;font-weight:700;font-size:13px;cursor:move;user-select:none}
#ibh-panel .ibh-hd .ibh-ver{font-weight:400;opacity:.75;font-size:11px}
#ibh-panel .ibh-hd button{margin-left:auto;background:rgba(255,255,255,.22);border:0;color:#fff;border-radius:6px;padding:2px 8px;cursor:pointer;font:12px/1.4 inherit}
#ibh-panel .ibh-bd{padding:8px 10px}
#ibh-panel .ibh-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;font-size:12px}
#ibh-panel .ibh-badge{background:#eef4ff;color:#1d4ed8;border-radius:999px;padding:1px 8px;white-space:nowrap}
#ibh-panel .ibh-stat{color:#475569;text-align:right;font-size:11px}
#ibh-log{white-space:pre-wrap;word-break:break-all;background:#0f172a;color:#cbd5e1;border-radius:6px;padding:6px 8px;height:132px;overflow:auto;font-family:Consolas,Menlo,monospace;font-size:11px;line-height:1.45}
#ibh-panel .ibh-btns{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}
#ibh-panel button.ibh-act{flex:1;min-width:64px;padding:5px 4px;border:1px solid #cbd5e1;background:#f8fafc;color:#1f2937;border-radius:6px;cursor:pointer;font-size:12px;font-family:inherit}
#ibh-panel button.ibh-act:hover{background:#eff6ff;border-color:#93c5fd}
#ibh-panel button.ibh-act.primary{background:#2563eb;border-color:#2563eb;color:#fff}
#ibh-panel button.ibh-act.primary:hover{background:#1d4ed8}
#ibh-panel .ibh-tip{margin-top:6px;color:#64748b;font-size:11px;line-height:1.4}
#ibh-panel.ibh-min .ibh-bd{display:none}
`;

  function addStyle() {
    try {
      if (typeof GM_addStyle === 'function') {
        GM_addStyle(CSS);
        return;
      }
    } catch (e) { /* ignore */ }
    const st = document.createElement('style');
    st.id = 'ibh-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function makeDraggable(wrap) {
    const hd = wrap.querySelector('.ibh-hd');
    if (!hd) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(POS_KEY) || 'null');
      if (saved && typeof saved.left === 'number' && typeof saved.top === 'number') {
        wrap.style.left = Math.max(0, Math.min(window.innerWidth - 80, saved.left)) + 'px';
        wrap.style.top = Math.max(0, Math.min(window.innerHeight - 40, saved.top)) + 'px';
        wrap.style.right = 'auto';
      }
    } catch (e) { /* ignore */ }

    let drag = null;
    hd.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      const r = wrap.getBoundingClientRect();
      drag = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top };
      wrap.style.left = r.left + 'px';
      wrap.style.top = r.top + 'px';
      wrap.style.right = 'auto';
      try { hd.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    });
    hd.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      const l = Math.max(0, Math.min(window.innerWidth - 80, drag.ox + dx));
      const t = Math.max(0, Math.min(window.innerHeight - 36, drag.oy + dy));
      wrap.style.left = l + 'px';
      wrap.style.top = t + 'px';
    });
    const endDrag = () => {
      if (!drag) return;
      drag = null;
      const r = wrap.getBoundingClientRect();
      try { window.localStorage.setItem(POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch (e) { /* ignore */ }
    };
    hd.addEventListener('pointerup', endDrag);
    hd.addEventListener('pointercancel', endDrag);
  }

  function ensurePanel() {
    if (panel && document.getElementById(PANEL_ID)) return panel;
    if (document.getElementById(PANEL_ID)) {
      panel = document.getElementById(PANEL_ID);
      return panel;
    }
    addStyle();
    const wrap = document.createElement('div');
    wrap.id = PANEL_ID;
    wrap.innerHTML = `
      <div class="ibh-hd">智慧职教题库助手 <span class="ibh-ver">v${VERSION}</span><button type="button" id="ibh-min" title="最小化">—</button></div>
      <div class="ibh-bd">
        <div class="ibh-row"><span class="ibh-badge" id="ibh-kind">检测中…</span><span class="ibh-stat" id="ibh-stat"></span></div>
        <div id="ibh-log"></div>
        <div class="ibh-btns">
          <button type="button" class="ibh-act" data-act="diag">诊断</button>
          <button type="button" class="ibh-act primary" data-act="answer">一键作答</button>
          <button type="button" class="ibh-act" data-act="harvest">抓取答案</button>
          <button type="button" class="ibh-act" data-act="submit">提交</button>
          <button type="button" class="ibh-act" data-act="export">导出题库</button>
          <button type="button" class="ibh-act" data-act="import">导入题库</button>
          <button type="button" class="ibh-act" data-act="clear" title="清空浏览器里保存的附加题库">清空附加</button>
        </div>
        <input type="file" id="ibh-file" accept=".json,application/json" style="display:none">
        <div class="ibh-tip">作者：@超级宅王小路 · 「一键作答」只填不交；「提交」会转点站内提交作业与确认框；「抓取答案」读取详情页官方答案并存入本地题库。</div>
      </div>`;
    (document.body || document.documentElement).appendChild(wrap);
    panel = wrap;

    const minBtn = wrap.querySelector('#ibh-min');
    minBtn.addEventListener('click', () => {
      wrap.classList.toggle('ibh-min');
      minBtn.textContent = wrap.classList.contains('ibh-min') ? '+' : '—';
    });

    wrap.querySelector('[data-act="diag"]').addEventListener('click', runDiag);
    wrap.querySelector('[data-act="answer"]').addEventListener('click', () => withBusy(autoAnswer));
    wrap.querySelector('[data-act="harvest"]').addEventListener('click', () => harvestCurrentView(false));
    wrap.querySelector('[data-act="submit"]').addEventListener('click', () => withBusy(doSubmit));
    wrap.querySelector('[data-act="export"]').addEventListener('click', exportBank);
    wrap.querySelector('[data-act="import"]').addEventListener('click', () => {
      const f = wrap.querySelector('#ibh-file');
      if (f) f.click();
    });
    wrap.querySelector('[data-act="clear"]').addEventListener('click', () => {
      if (!userItems.length) {
        log('附加题库已经是空的');
        return;
      }
      let ok = false;
      try {
        ok = window.confirm('清空浏览器里保存的附加题库？内置题库不受影响，此操作不可恢复。');
      } catch (e) { ok = false; }
      if (!ok) return;
      userItems = [];
      saveUserItems(userItems);
      rebuildBank();
      refreshStatus();
      log('已清空附加题库；当前合并 ' + bank.all.length + ' 题');
    });

    const file = wrap.querySelector('#ibh-file');
    file.addEventListener('change', () => {
      const f = file.files && file.files[0];
      if (f) importFile(f);
      file.value = '';
    });

    makeDraggable(wrap);
    return wrap;
  }

  function updateStatusUi(kind, statText) {
    const names = {
      work: '作答页',
      view: '详情页 · 有答案',
      'view-locked': '详情页 · 无答案',
      other: '未识别题目页'
    };
    const b = document.getElementById('ibh-kind');
    const s = document.getElementById('ibh-stat');
    if (b) b.textContent = names[kind] || kind;
    if (s) s.textContent = statText || '';
  }

  function refreshStatus() {
    const kind = detectKind();
    const roots = getQuestionRoots();
    const ansCount = document.querySelectorAll('.answerDet').length;

    if (kind === 'work') {
      let matched = 0;
      roots.forEach((r, i) => {
        const q = parseDomQuestion(r, i);
        const bq = findBankEntry(q);
        if (bq && findOptionIndices(q.options, bq).length) matched++;
      });
      updateStatusUi(kind, '题目 ' + roots.length + ' · 可作答 ' + matched + ' · 题库 ' + bank.all.length);
    } else if (kind === 'view') {
      updateStatusUi(kind, '题目 ' + roots.length + ' · 答案 ' + ansCount + ' · 题库 ' + bank.all.length);
    } else if (kind === 'view-locked') {
      updateStatusUi(kind, '题目 ' + roots.length + ' · 未发布答案');
    } else {
      updateStatusUi(kind, '题库 ' + bank.all.length + ' 题');
    }
  }

  /* ================================================================== */
  /* 操作                                                               */
  /* ================================================================== */

  function runDiag() {
    const kind = detectKind();
    const roots = getQuestionRoots();
    const qs = roots.map((r, i) => parseDomQuestion(r, i));
    const ansBlocks = document.querySelectorAll('.answerDet').length;
    let matched = 0;
    let fillable = 0;
    const unmatched = [];
    qs.forEach((q) => {
      const bq = findBankEntry(q);
      if (!bq) {
        unmatched.push((q.no || '?') + ' 未匹配: ' + q.stem.slice(0, 32));
        return;
      }
      matched++;
      if (findOptionIndices(q.options, bq).length) fillable++;
      else unmatched.push((q.no || '?') + ' 选项不匹配');
    });
    const diag = {
      url: location.href,
      kind,
      total: qs.length,
      answerBlocks: ansBlocks,
      matched,
      fillable,
      bankSize: bank.all.length,
      userBankSize: userItems.length,
      unmatched: unmatched.slice(0, 20)
    };
    log('诊断：' + kind + ' · 题目 ' + qs.length + ' · 题库命中 ' + matched + '/' + qs.length + ' · 可作答 ' + fillable);
    if (unmatched.length) log('未匹配样例：' + unmatched.slice(0, 3).join('；'));
    const ok = copyText(JSON.stringify(diag, null, 2));
    log(ok ? '诊断 JSON 已复制到剪贴板' : '诊断完成（剪贴板不可用，详情见控制台）');
  }

  function clickOptionEl(el) {
    if (!el || typeof el.click !== 'function') return false;
    try {
      el.click();
      return true;
    } catch (e) {
      return false;
    }
  }

  function clickNeeded(q, idxs) {
    const want = new Set(idxs);
    const isMulti = /多选|不定项/.test(q.type || '') || q.options.some((o) => o.input && o.input.type === 'checkbox');
    if (isMulti) {
      q.options.forEach((opt, i) => {
        if (!!opt.selected !== want.has(i)) clickOptionEl(opt.el);
      });
    } else {
      const cur = q.options.findIndex((o) => o.selected);
      if (cur !== idxs[0]) clickOptionEl(q.options[idxs[0]].el);
    }
  }

  function selectedIndices(root) {
    return parseOptions(root).map((o, i) => (o.selected ? i : -1)).filter((i) => i >= 0);
  }

  async function autoAnswer() {
    const kind = detectKind();
    if (kind !== 'work') {
      log(kind === 'view' ? '当前是详情页，不是作答页' : '当前页面未识别到作答题目');
      return;
    }
    const roots = getQuestionRoots();
    const qs = roots.map((r, i) => parseDomQuestion(r, i));
    const plans = [];
    const unmatched = [];
    const noOption = [];
    qs.forEach((q) => {
      const bq = findBankEntry(q);
      if (!bq) {
        unmatched.push(q.no);
        return;
      }
      const idxs = findOptionIndices(q.options, bq);
      if (!idxs.length) {
        noOption.push(q.no);
        return;
      }
      plans.push({ q, idxs });
    });

    log('匹配题库 ' + plans.length + '/' + qs.length + ' 题，开始填答…' +
      (unmatched.length ? ' 未匹配 ' + unmatched.length + ' 题' : ''));

    for (const p of plans) clickNeeded(p.q, p.idxs);
    await sleep(280);

    let ok = 0;
    let fails = [];
    for (const p of plans) {
      const sel = selectedIndices(p.q.root);
      if (sel.length === p.idxs.length && sel.every((v, i) => v === p.idxs[i])) ok++;
      else fails.push(p);
    }
    if (fails.length) {
      for (const p of fails) {
        p.q.options = parseOptions(p.q.root);
        clickNeeded(p.q, p.idxs);
      }
      await sleep(320);
      ok = 0;
      fails = [];
      for (const p of plans) {
        const sel = selectedIndices(p.q.root);
        if (sel.length === p.idxs.length && sel.every((v, i) => v === p.idxs[i])) ok++;
        else fails.push(p);
      }
    }

    log('已作答 ' + ok + '/' + qs.length + ' 题' +
      (fails.length ? '；失败 ' + fails.length + ' 题（第 ' + fails.slice(0, 5).map((p) => p.q.no).join('、') + ' 题）' : '') +
      (unmatched.length ? '；无题库 ' + unmatched.length + ' 题' : '') +
      (noOption.length ? '；选项对不上 ' + noOption.length + ' 题' : ''));
    if (fails.length || noOption.length) log('可点「诊断」把未匹配情况复制出来排查。');
    refreshStatus();
  }

  function findSubmitButton() {
    const exact = /^(提交作业|提交试卷|提交答卷|提交答案|交卷|提交)$/;
    const all = document.querySelectorAll('button, a, input[type="button"], input[type="submit"]');
    for (const el of all) {
      if (inPanel(el) || !isVisible(el) || el.disabled) continue;
      const t = cleanText(el.innerText || el.value || '');
      if (exact.test(t)) return el;
    }
    return null;
  }

  function findConfirmButton() {
    const seen = new Set();
    const selectors = [
      '.el-message-box__btns button',
      '.el-message-box button',
      '.el-dialog__footer .el-button',
      '.el-dialog .el-button',
      '.el-dialog__wrapper .el-button',
      '[role="dialog"] button'
    ];
    for (const sel of selectors) {
      for (const el of document.querySelectorAll(sel)) {
        if (seen.has(el) || inPanel(el) || !isVisible(el) || el.disabled) continue;
        seen.add(el);
        const t = cleanText(el.innerText || el.textContent || '');
        if (/^(确定|确认|确认提交|确定提交|继续提交|是)$/.test(t)) return el;
      }
    }
    return null;
  }

  async function doSubmit() {
    const kind = detectKind();
    if (kind !== 'work') {
      log('当前不是作答页，不能提交');
      return;
    }
    let ok = false;
    try {
      ok = window.confirm('确认提交作业？这会消耗一次作答机会。');
    } catch (e) { ok = false; }
    if (!ok) return;

    const btn = findSubmitButton();
    if (!btn) {
      log('未找到“提交作业/交卷”按钮');
      return;
    }
    log('点击提交按钮：' + cleanText(btn.innerText || btn.value || ''));
    clickOptionEl(btn);
    await sleep(700);

    let confirms = 0;
    for (let i = 0; i < 4; i++) {
      const c = findConfirmButton();
      if (!c) break;
      log('点击确认按钮：' + cleanText(c.innerText || c.textContent || ''));
      clickOptionEl(c);
      confirms++;
      await sleep(900);
    }
    if (!confirms) log('没有发现确认弹窗，若站点已提交则忽略。');
    await sleep(800);
    log('提交流程已执行；若页面停在弹窗，刷新后到详情页点“查看”即可看到答案。');
  }

  function harvestCurrentView(silent) {
    const roots = getQuestionRoots();
    const withAns = roots.filter((r) => r.querySelector('.answerDet'));
    if (!roots.length || !withAns.length) {
      if (!silent) log('当前页面未发现官方答案（需要先提交并进入查看详情页）');
      return { count: 0, withAnswers: 0, added: 0 };
    }
    const source = findExamName() || '页面抓取';
    const items = [];
    withAns.forEach((r, i) => {
      const q = domToBank(r, i, source);
      if (q) items.push(q);
    });
    if (!items.length) {
      if (!silent) log('发现答案块但未能解析出正确答案');
      return { count: roots.length, withAnswers: 0, added: 0 };
    }

    const upserts = [];
    for (const q of items) {
      const ex = (q.id && bank.byId.get(q.id)) || bank.byStem.get(q.stemKey);
      if (!ex) {
        upserts.push(q);
        continue;
      }
      const sameAns = sameAnswerSet(ex, q);
      const sameExp = (ex.explanation || '') === (q.explanation || '');
      if (!sameAns || !sameExp) upserts.push(q);
    }

    const before = bank.all.length;
    if (upserts.length) upsertUserItems(upserts);
    refreshStatus();
    const added = bank.all.length - before;
    log('抓取完成：本页 ' + roots.length + ' 题，含答案 ' + items.length + ' 题；题库新增 ' + added + ' 题，现共 ' + bank.all.length + ' 题');
    return { count: roots.length, withAnswers: items.length, added };
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob([text], { type: mime || 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    (document.body || document.documentElement).appendChild(a);
    a.click();
    setTimeout(() => {
      try { a.remove(); } catch (e) { /* ignore */ }
      try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ }
    }, 1000);
  }

  function exportBank() {
    const questions = bank.all.map((q) => ({
      id: q.id,
      source: q.source,
      examId: q.examId || '',
      taskId: q.taskId || '',
      no: q.no || 0,
      type: q.type || '',
      stem: q.stem,
      options: q.options.map((o) => ({ key: o.key, text: o.text })),
      answer: q.answer || '',
      answerTexts: q.answerTexts || [],
      explanation: q.explanation || '',
      variants: (q.variants || []).map((v) => ({
        id: v.id || '',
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
    const payload = {
      meta: {
        name: '智慧职教 SPOC 题库',
        exportedAt: new Date().toISOString(),
        count: questions.length,
        builtinCount: builtinItems.length,
        userAddedCount: userItems.length
      },
      questions
    };
    const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    downloadText('icve_bank_export_' + stamp + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    log('已导出题库：' + questions.length + ' 题');
  }

  function importFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || ''));
        let items = Array.isArray(data) ? data : (data && Array.isArray(data.questions) ? data.questions : null);
        if (!items) throw new Error('不是有效的题库 JSON（需要 questions 数组）');
        const models = items.map(normalizeBankItem).filter(Boolean);
        if (!models.length) throw new Error('题库中没有可用题目');
        const res = upsertUserItems(models);
        log('导入 ' + models.length + ' 题：用户题库新增 ' + res.added + '、更新 ' + res.updated + '；当前题库共 ' + bank.all.length + ' 题');
        refreshStatus();
      } catch (e) {
        log('导入失败：' + (e && e.message ? e.message : e));
      }
    };
    reader.onerror = () => log('读取文件失败');
    reader.readAsText(file, 'utf-8');
  }

  async function withBusy(fn) {
    if (busy) {
      log('正在执行，请稍候…');
      return;
    }
    busy = true;
    try {
      await fn();
    } catch (e) {
      log('执行出错：' + (e && e.message ? e.message : e));
      try { console.error(e); } catch (x) { /* ignore */ }
    } finally {
      busy = false;
    }
  }

  /* ================================================================== */
  /* 页面轮询与初始化                                                   */
  /* ================================================================== */

  let lastStatusSig = '';
  let lastHarvestSig = '';

  function tick() {
    try {
      ensurePanel();
      const roots = getQuestionRoots();
      const ansCount = document.querySelectorAll('.answerDet').length;
      const kind = detectKind();
      const sig = location.href + '|' + roots.length + '|' + ansCount;
      if (sig !== lastStatusSig) {
        lastStatusSig = sig;
        refreshStatus();
      }

      if (kind === 'view' && !busy && ansCount > 0 && ansCount === roots.length) {
        const firstAns = String((document.querySelector('.answerDet') || {}).innerText || '').slice(0, 80);
        const hs = location.href.split('#')[0] + '|' + roots.length + '|' + ansCount + '|' + firstAns;
        if (hs !== lastHarvestSig) {
          lastHarvestSig = hs;
          harvestCurrentView(true);
        }
      }
    } catch (e) {
      try { console.error('[ICVE-BANK] tick error', e); } catch (x) { /* ignore */ }
    }
  }

  function init() {
    if (document.getElementById(PANEL_ID)) return;
    ensurePanel();
    log('题库助手 v' + VERSION + ' 已加载；内置 ' + builtinItems.length + ' 题，附加 ' + userItems.length + ' 题，合并后 ' + bank.all.length + ' 题');
    refreshStatus();
    tick();
    setInterval(tick, 1500);
    window.addEventListener('popstate', () => { lastStatusSig = ''; setTimeout(tick, 300); });
    window.addEventListener('hashchange', () => { lastStatusSig = ''; setTimeout(tick, 300); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
