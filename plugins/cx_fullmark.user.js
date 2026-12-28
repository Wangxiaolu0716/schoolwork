// ==UserScript==
// @name         超星作业满分助手（DS4.1 自动答·交·查分·重做）
// @namespace    local.cx-fullmark
// @version      0.3.0
// @description  超星学习通：调用自建答题服务(DS4.1)作答 → 自动提交 → 读取分数 → 未满分自动抓错题/正确答案并重做，循环直到满分。支持新版作业/章节测验/考试页（考试默认只填不交）；支持极速批量填涂与满分后自动下一份未完成作业。
// @author       local
// @match        *://*.chaoxing.com/*
// @match        *://*.chaoxing.cn/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// @grant        GM_setClipboard
// @grant        unsafeWindow
// @connect      *
// @run-at       document-idle
// ==/UserScript==

// ---------------------------------------------------------------------------
// 来源：本地 ScriptCat 脚本「超星作业满分助手（DS4.1 自动答·交·查分·重做）」v0.2.4
// 集成适配：仅在超星学习通域名运行；移除硬编码的答题服务地址与 Token；
//           未配置服务时不会自动作答或提交，配置项可在面板设置中填写。
// ---------------------------------------------------------------------------

(function () {
  "use strict";

  if (!/(^|\.)chaoxing\.(com|cn)$/i.test(location.hostname)) return;

  const VERSION = "0.3.0";
  const CFG_KEY = "cxfm_cfg_v1";
  const STATE_PREFIX = "cxfm_work_v1_";
  const LAST_WORK_KEY = "cxfm_last_work_v1";
  const PANEL_POS_KEY = "cxfm_panel_pos_v1";
  const LIST_URL_KEY = "cxfm_list_url_v1";
  const BACK_FLAG_KEY = "cxfm_back_flag_v1";
  const CFG_DEFAULT = {
    endpoint: "",
    token: "",
    autoRun: true,
    autoSubmit: true,
    examAutoSubmit: false,
    autoRedo: true,
    maxAttempts: 5,
    targetScore: 100,
    delayMs: 180,
    prefetchConcurrency: 4,
    fillFast: true,
    autoBackToList: true,
    autoNextWork: true,
    fillOnly: false,
    allowPartialSubmit: true,
  };

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.floor(Math.random() * Math.max(1, b - a));

  /* ================================================================== */
  /* PURE HELPERS (可被 Node 单测提取)                                    */
  /* ================================================================== */

  // ==PURE-START==
  function normText(s) {
    return String(s == null ? "" : s)
      .replace(/\u00a0/g, " ")
      .replace(/[\u200b-\u200f\u2028\u2029\ufeff]/g, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/【\s*(单选题|多选题|判断题|填空题|简答题|问答题|不定项选择题|不定项|选择题|其他)\s*】/g, " ")
      .replace(/[（(]\s*(单选题|多选题|判断题|填空题|简答题|问答题|不定项选择题|不定项|选择题)[^)）]{0,14}[)）]/g, " ")
      .replace(/[（(]\s*\d+(?:\.\d+)?\s*分\s*[)）]/g, " ")
      .replace(/^第\s*\d+\s*题[\s:：.、]*/, "")
      .replace(/^[（(]?\s*\d{1,3}\s*[)）.、:：]\s*/, "")
      .replace(/https?:\/\//g, " ")
      .replace(/[^\p{L}\p{N}]/gu, "");
  }

  function cleanTitle(raw) {
    let t = String(raw == null ? "" : raw)
      .replace(/\u00a0/g, " ")
      .replace(/[\u200b-\u200f\ufeff]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    t = t.replace(/^第?\s*\d{1,3}\s*[题.、．)）:：]\s*/, "");
    return t.trim();
  }

  function letterAt(i) {
    return i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + (i % 26));
  }

  /** 把 chaoxing 题型数字转成我们答题服务的 type */
  function mapTypeCode(code) {
    var n = Number(code);
    if (n === 0) return "single";
    if (n === 1 || n === 66) return "multiple";
    if (n === 2) return "completion";
    if (n === 3) return "judgement";
    if (n === 4 || n === 5 || n === 6) return "completion"; // 简答/论述 → 当作文本题
    if (n === 65) return "completion"; // 完形填空
    return "unknown";
  }

  function looksLikeJudgement(options) {
    if (!options || options.length < 2) return false;
    var pos = ["正确", "对", "是", "√", "t", "true", "yes", "y", "1"];
    var neg = ["错误", "错", "否", "×", "x", "f", "false", "no", "n", "0"];
    return options.every(function (o) {
      var n = normText(o.text || o);
      return pos.indexOf(n) >= 0 || neg.indexOf(n) >= 0;
    });
  }

  function inferType(optCount, hasCheckbox, hasRadio, hasText, title) {
    var t = String(title || "");
    if (/多选|不定项/.test(t)) return "multiple";
    if (/判断/.test(t)) return "judgement";
    if (/单选/.test(t)) return "single";
    if (/填空/.test(t)) return "completion";
    if (hasCheckbox) return "multiple";
    if (hasRadio) return "single";
    if (hasText) return "completion";
    return "unknown";
  }

  /**
   * 从一段文本里解析总分/得分。返回数字或 null。
   * 只会识别带「得分/成绩/总分/分数」关键词，或独占一行的「N 分」/「N/100」。
   */
  function parseScoresFromText(raw) {
    var t = String(raw == null ? "" : raw).replace(/\u00a0/g, " ").replace(/\r/g, "");
    var out = [];
    var re1 = /(?:本次得分|最终得分|我的得分|总得分|总分|成绩|分数|得分)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)\s*分?/g;
    var m;
    while ((m = re1.exec(t))) out.push(Number(m[1]));
    var re2 = /(?:^|\n)\s*(\d{1,3}(?:\.\d+)?)\s*分\s*(?=\n|$)/g;
    while ((m = re2.exec(t))) out.push(Number(m[1]));
    var re3 = /(?:^|\n)\s*(\d{1,3}(?:\.\d+)?)\s*\/\s*100\s*(?=\n|$)/g;
    while ((m = re3.exec(t))) out.push(Number(m[1]));
    var re4 = /(?:已完成|已提交|已批阅)\s*[:：]?\s*(\d{1,3}(?:\.\d+)?)\s*分/g;
    while ((m = re4.exec(t))) out.push(Number(m[1]));
    return out.filter(function (x) {
      return Number.isFinite(x) && x >= 0 && x <= 150;
    });
  }

  /** 从结果页某道题的整块文本里提取「正确答案」 */
  function extractCorrectAnswer(blockText) {
    var t = String(blockText == null ? "" : blockText).replace(/\u00a0/g, " ").replace(/\r/g, "");
    var m = t.match(/(?:正确答案|参考答案|标准答案)\s*[:：]?\s*([^\n]+)/);
    if (!m) return null;
    var a = String(m[1]).trim();
    a = a.replace(/^(?:答案\s*[:：]?\s*)+/, "");
    a = a.split(/\s*(?:我的答案|你的答案|答案解析|试题解析|解析\s*[:：])/)[0];
    a = a.split("得分")[0].replace(/[；;，,\s]+$/, "").trim();
    return a || null;
  }

  /** 从结果页某道题的整块文本里提取「我的答案」 */
  function extractMyAnswer(blockText) {
    var t = String(blockText == null ? "" : blockText).replace(/\u00a0/g, " ").replace(/\r/g, "");
    var m = t.match(/(?:我的答案|你的答案|作答结果|考生答案)\s*[:：]?\s*([^\n]+)/);
    if (!m) return null;
    var a = String(m[1]).trim();
    a = a.split(/\s*(?:正确答案|参考答案|标准答案|答案解析|试题解析|解析\s*[:：]|得分)/)[0];
    return a.replace(/[；;，,\s]+$/, "").trim() || null;
  }

  var JUDGE_POS = ["正确", "对", "是", "√", "t", "true", "yes", "y", "1"];
  var JUDGE_NEG = ["错误", "错", "否", "×", "x", "f", "false", "no", "n", "0"];

  function judgePolarity(s) {
    var n = normText(s);
    if (JUDGE_POS.indexOf(n) >= 0) return "pos";
    if (JUDGE_NEG.indexOf(n) >= 0) return "neg";
    return null;
  }

  function matchOptionText(options, needle) {
    if (!needle) return -1;
    var n = normText(needle);
    if (!n) return -1;
    var i;
    for (i = 0; i < options.length; i++) if (normText(options[i].text) === n) return i;
    var pol = judgePolarity(needle);
    if (pol) {
      for (i = 0; i < options.length; i++) {
        if (judgePolarity(options[i].text) === pol) return i;
      }
    }
    var best = -1;
    var bestScore = 0;
    for (i = 0; i < options.length; i++) {
      var on = normText(options[i].text);
      if (!on) continue;
      var sc = 0;
      if (on.indexOf(n) >= 0) sc = n.length / on.length;
      else if (n.indexOf(on) >= 0) sc = on.length / n.length;
      if (sc >= 0.6 && sc > bestScore) {
        bestScore = sc;
        best = i;
      }
    }
    return best;
  }

  /**
   * 把「答案文本」（可能来自结果页正确答案，或答题服务返回的选项文本/#连接）映射到选项下标数组。
   * 映射不上返回 null。
   */
  function mapAnswerToOptions(options, answer) {
    if (!options || !options.length) return null;
    var raw = String(answer == null ? "" : answer).replace(/\u00a0/g, " ").trim();
    if (!raw) return null;
    // 去掉前缀装饰
    raw = raw.replace(/^(?:正确答案|参考答案|答案)\s*[:：]?\s*/i, "").trim();
    if (!raw) return null;

    var idx, i, out = [];

    // 1) 完全等于某个选项文本（整串）
    idx = matchOptionText(options, raw);
    if (idx >= 0) return [idx];

    // 2) 判断题语义
    var pol = judgePolarity(raw);
    if (pol) {
      for (i = 0; i < options.length; i++) if (judgePolarity(options[i].text) === pol) return [i];
    }

    // 3) 字母形式：B / AB / A、B / A,C,D
    var compact = raw.replace(/[\s.、．,，;；/|\\:：()（）\[\]【】"']/g, "");
    if (/^[A-Za-z]{1,8}$/.test(compact) && compact.length <= options.length) {
      out = [];
      var ok = true;
      for (i = 0; i < compact.length; i++) {
        var li = compact.toUpperCase().charCodeAt(i) - 65;
        if (li < 0 || li >= options.length) {
          ok = false;
          break;
        }
        if (out.indexOf(li) < 0) out.push(li);
      }
      if (ok && out.length) return out.sort(function (a, b) { return a - b; });
    }

    // 4) 多答案文本：按 # ; ； 换行 | 拆分
    var parts = raw.split(/#|\n|;|；|\|/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length > 1) {
      out = [];
      var allOk = true;
      for (i = 0; i < parts.length; i++) {
        var hit = matchOptionText(options, parts[i]);
        if (hit < 0) {
          allOk = false;
          break;
        }
        if (out.indexOf(hit) < 0) out.push(hit);
      }
      if (allOk && out.length) return out.sort(function (a, b) { return a - b; });
    }

    // 5) 同一文本里包含多个选项（如「A. 键盘 B. 鼠标」）：尝试逐个找出
    out = [];
    var remain = raw;
    for (i = 0; i < options.length; i++) {
      var nt = normText(options[i].text);
      if (nt && normText(raw).indexOf(nt) >= 0) out.push(i);
    }
    if (out.length) return out.sort(function (a, b) { return a - b; });

    return null;
  }

  /** 组装发给 /search 的请求体 */
  function buildSearchPayload(q) {
    var optText = (q.options || [])
      .map(function (o, i) { return letterAt(i) + ". " + String(o.text || "").trim(); })
      .join("\n");
    return { title: String(q.title || ""), options: optText, type: q.type || "unknown" };
  }

  /** 题目 key：用于结果页答案 → 作业页题目 对齐 */
  function titleKey(title) {
    return normText(title);
  }

  function isAllCorrect(score, target) {
    return typeof score === "number" && score >= Number(target || 100) - 0.001;
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /** 把答案字符串拆成多个空的答案；'#' 为主分隔符 */
  function splitAnswerParts(text) {
    return String(text == null ? "" : text)
      .split("#")
      .map(function (s) { return String(s).trim(); });
  }

  /** 答案转 UEditor HTML（每行一个 <p>） */
  function answerToEditorHtml(text) {
    return String(text == null ? "" : text)
      .replace(/\r/g, "")
      .split("\n")
      .map(function (line) { return "<p>" + escapeHtml(line) + "</p>"; })
      .join("");
  }

  /**
   * 从结果页某道题的整块文本中尝试解析选项表 {A:"文本", B:"文本"...}
   * 兼容「A. 文本」「A、文本」「A 文本」以及「A」独占一行、下一行是文本。
   */
  function extractResultOptions(blockText) {
    var lines = String(blockText == null ? "" : blockText).replace(/\u00a0/g, " ").replace(/\r/g, "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    var map = {};
    var cur = null;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (/^(我的答案|正确答案|参考答案|标准答案|答案解析|试题解析|解析)/.test(line)) {
        cur = null;
        continue;
      }
      var m = line.match(/^([A-Ha-h])\s*[.、．:：)）]\s*(.+)$/) || line.match(/^([A-Ha-h])[\s\u3000]+(.+)$/);
      if (m && m[2].length <= 160 && !/^[A-Ha-h]$/.test(m[2].trim())) {
        map[m[1].toUpperCase()] = m[2].trim();
        cur = null;
        continue;
      }
      var only = line.match(/^([A-Ha-h])$/);
      if (only) {
        cur = only[1].toUpperCase();
        if (!map[cur]) map[cur] = "";
        continue;
      }
      if (cur && !map[cur]) {
        map[cur] = line.slice(0, 160);
        cur = null;
      }
    }
    return map;
  }

  /** 把字母型正确答案 + 选项表 转成选项文本数组；不是纯字母则返回 [] */
  function resolveCorrectTexts(rawAnswer, optMap) {
    if (!optMap) return [];
    var letters = String(rawAnswer == null ? "" : rawAnswer).replace(/[\s.、．,，;；:：()（）]/g, "");
    if (!/^[A-Ha-h]{1,8}$/.test(letters)) return [];
    var out = [];
    var up = letters.toUpperCase();
    for (var i = 0; i < up.length; i++) {
      var t = optMap[up[i]];
      if (!t) return [];
      if (out.indexOf(t) < 0) out.push(t);
    }
    return out;
  }
  // ==PURE-END==

  /* ================================================================== */
  /* GM 存储 / 配置                                                       */
  /* ================================================================== */

  function gmGet(key, dflt) {
    try {
      var v = GM_getValue(key);
      if (v === undefined || v === null) return dflt;
      return typeof v === "string" ? JSON.parse(v) : v;
    } catch (e) {
      return dflt;
    }
  }
  function gmSet(key, val) {
    try {
      GM_setValue(key, JSON.stringify(val));
    } catch (e) {}
  }

  var cfg = (function () {
    var saved = gmGet(CFG_KEY, {});
    var c = Object.assign({}, CFG_DEFAULT, saved && typeof saved === "object" ? saved : {});
    c.maxAttempts = Math.max(1, Math.min(12, Number(c.maxAttempts) || 5));
    c.delayMs = Math.max(50, Math.min(10000, Number(c.delayMs) || 180));
    c.prefetchConcurrency = Math.max(1, Math.min(8, Number(c.prefetchConcurrency) || 4));
    if (Number(c.delayMs) === 1200) c.delayMs = 180; // 旧默认值 1200 → 新默认 180，避免沿用旧的慢间隔
    c.targetScore = Math.max(1, Math.min(100, Number(c.targetScore) || 100));
    return c;
  })();
  function saveCfg() {
    gmSet(CFG_KEY, cfg);
  }

  function getWorkId() {
    try {
      var u = new URL(location.href);
      var id = u.searchParams.get("workId") || u.searchParams.get("workid") || "";
      if (id) return String(id);
    } catch (e) {}
    var el = document.querySelector("#workId, input[name='workId'], input#workId");
    if (el && el.value) return String(el.value);
    return "unknown";
  }

  function loadState(wid) {
    var workId = wid || getWorkId();
    var st = gmGet(STATE_PREFIX + workId, null);
    if (!st || typeof st !== "object") st = {};
    st.workId = workId;
    st.attempt = Math.max(1, Number(st.attempt) || 1);
    st.correctMap = st.correctMap && typeof st.correctMap === "object" ? st.correctMap : {};
    st.history = Array.isArray(st.history) ? st.history : [];
    st.wrong = Array.isArray(st.wrong) ? st.wrong : [];
    st.lastSubmitKey = st.lastSubmitKey || "";
    st.lastSubmitTs = Number(st.lastSubmitTs) || 0;
    st.done = !!st.done;
    return st;
  }
  function saveState(st, wid) {
    gmSet(STATE_PREFIX + (wid || st.workId || getWorkId()), st);
  }
  function resetState(wid) {
    try {
      GM_deleteValue(STATE_PREFIX + (wid || getWorkId()));
    } catch (e) {}
  }

  function loadLastWork() {
    var rec = gmGet(LAST_WORK_KEY, null);
    return rec && typeof rec === "object" && rec.workId ? rec : null;
  }
  function saveLastWork(rec) {
    gmSet(LAST_WORK_KEY, rec);
  }
  /** 记住作业列表页地址（满分后用于自动返回） */
  function saveListUrl(url) {
    try {
      if (!url) return;
      var u = new URL(url, location.href);
      if (!/\/mycourse\/stu$|\/mooc2\/work\/list$/.test(u.pathname)) return;
      var prev = gmGet(LIST_URL_KEY, null);
      if (prev && prev.url === u.href) {
        prev.ts = Date.now();
        gmSet(LIST_URL_KEY, prev);
        return;
      }
      gmSet(LIST_URL_KEY, { url: u.href, ts: Date.now() });
    } catch (e) {}
  }

  function currentListUrl() {
    try {
      if (window.top !== window) {
        var t = window.top.location.href;
        if (/\/mycourse\/stu$/.test(new URL(t).pathname)) return t;
      }
    } catch (e) {}
    return location.href;
  }

  /** 满分后返回进入时的作业列表页；带一次性标记，回到列表后不会被立刻再次自动点进 */
  async function backToListAfterDone(state) {
    if (!cfg.autoBackToList) return;
    var rec = gmGet(LIST_URL_KEY, null);
    var target = rec && rec.url && Date.now() - rec.ts < 6 * 3600 * 1000 ? rec.url : "";
    if (!target) {
      log("已满分（未记录到作业列表地址，不自动返回）");
      return;
    }
    gmSet(BACK_FLAG_KEY, { ts: Date.now(), workId: String((state && state.workId) || getWorkId()) });
    log("已满分，1.5 秒后自动返回作业列表…");
    await sleep(1500);
    location.href = target;
  }

  function rememberCurrentWork() {
    try {
      var wid = getWorkId();
      if (!wid || wid === "unknown") return;
      var u = new URL(location.href);
      var prev = loadLastWork();
      var title = extractWorkTitle();
      saveLastWork({
        workId: wid,
        title: title || (prev && prev.workId === wid ? prev.title : "") || "",
        courseId: u.searchParams.get("courseId") || u.searchParams.get("courseid") || (prev && prev.courseId) || "",
        classId: u.searchParams.get("classId") || u.searchParams.get("clazzid") || (prev && prev.classId) || "",
        cpi: u.searchParams.get("cpi") || (prev && prev.cpi) || "",
        ts: Date.now(),
      });
    } catch (e) {}
  }
  function extractWorkTitle() {
    try {
      var head = String(document.body.innerText || "").slice(0, 900);
      var m = head.match(/作业\s*\n+\s*([^\n]{1,60})\s*\n+\s*题量/);
      if (m) return m[1].trim();
      m = head.match(/测验\s*\n+\s*([^\n]{1,60})\s*\n+\s*题量/);
      if (m) return m[1].trim();
      var t = String(document.title || "").replace(/[-_|].*$/, "").replace(/学习通|超星|作业|章节测验|考试/g, "").trim();
      return t.length >= 2 && t.length <= 40 ? t : "";
    } catch (e) {
      return "";
    }
  }

  /* ================================================================== */
  /* 页面识别                                                             */
  /* ================================================================== */

  function detectPage() {
    var p = location.pathname;
    if (/\/work\/doHomeWorkNew$/.test(p)) return "chapter";
    if (/\/mooc2\/work\/dowork$/.test(p)) return "dowork";
    if (/selectWorkQuestionYiPiYue$/.test(p)) return "result";
    if (/\/mooc2\/work\/prompt$/.test(p)) return "prompt";
    if (/\/mooc2\/work\/view$/.test(p)) return "view";
    if (/reVersionTestStartNew$|mooc2\/exam\/preview$/.test(p)) return "exam";
    if (/\/work\/dowork$/.test(p)) return "dowork";
    if (/\/mycourse\/stu$/.test(p) && /(?:^|[?&])pageHeader=8(?:&|$)/.test(location.search)) return "list";
    if (/\/mooc2\/work\/list$/.test(p)) return "list";
    return "none";
  }

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    try {
      var r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      var cs = getComputedStyle(el);
      return cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity || 1) > 0.05;
    } catch (e) {
      return false;
    }
  }

  /* ================================================================== */
  /* DOM 适配器                                                           */
  /* ================================================================== */

  function stripOptionLabel(text) {
    return String(text == null ? "" : text)
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[A-Za-z]\s*[.、．,，:：)）\]】]\s*/, "")
      .replace(/^[（(]\s*[A-Za-z]\s*[)）]\s*/, "")
      .trim();
  }

  function isOptionSelected(opt) {
    var el = opt.el;
    if (!el) return false;
    if (el.matches && el.matches('input[type="radio"],input[type="checkbox"]')) return !!el.checked;
    var input = el.querySelector && el.querySelector('input[type="radio"],input[type="checkbox"]');
    if (input && input.checked) return true;
    if (el.matches && el.matches("input:checked")) return true;
    var nodes = [el].concat(Array.prototype.slice.call(el.querySelectorAll("*")));
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.getAttribute && n.getAttribute("aria-checked") === "true") return true;
      if (n.checked === true) return true;
      if (n.classList) {
        if (n.classList.contains("check_answer") || n.classList.contains("check_answer_dx") || n.classList.contains("cur") || n.classList.contains("selected") || n.classList.contains("active")) return true;
      }
    }
    return false;
  }

  function optionClickTargets(opt) {
    var el = opt.el;
    var list = [];
    var push = function (x) {
      if (x && x.nodeType === 1 && list.indexOf(x) < 0) list.push(x);
    };
    if (el.querySelector) {
      var ba = el.querySelector('[class*="before-after"]');
      push(ba);
      push(el.querySelector(".after"));
      push(el.querySelector(".answer_p"));
    }
    if (el.matches && el.matches('[class*="before-after"]')) push(el);
    if (el.matches && el.matches('input[type="radio"],input[type="checkbox"]')) push(el);
    else if (el.querySelector) push(el.querySelector('input[type="radio"],input[type="checkbox"]'));
    push(el);
    return list;
  }

  async function setOptionState(opt, want, fast) {
    if (isOptionSelected(opt) === want) return true;
    var targets = optionClickTargets(opt);
    for (var i = 0; i < targets.length; i++) {
      try {
        targets[i].click();
      } catch (e) {}
      await sleep(fast ? 60 : 120);
      if (isOptionSelected(opt) === want) return true;
    }
    // 点击被拦截时的兜底
    var el = opt.el;
    var input = el.matches && el.matches('input[type="radio"],input[type="checkbox"]') ? el : el.querySelector && el.querySelector('input[type="radio"],input[type="checkbox"]');
    if (input && input.checked !== want) {
      input.checked = want;
      try {
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
        input.click();
      } catch (e) {}
      if (isOptionSelected(opt) === want) return true;
    }
    var wrap = el.querySelector && el.querySelector('[class*="before-after"]');
    if (wrap) {
      wrap.setAttribute("aria-checked", want ? "true" : "false");
      wrap.classList.toggle("cur", want);
      if (isOptionSelected(opt) === want) return true;
    }
    if (want) el.classList.add("cur");
    else el.classList.remove("cur");
    return isOptionSelected(opt) === want;
  }

  function setNativeValue(el, value) {
    try {
      if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
        var proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        var desc = Object.getOwnPropertyDescriptor(proto, "value");
        if (desc && desc.set) desc.set.call(el, value);
        else el.value = value;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return String(el.value) === String(value);
      }
      if (el.isContentEditable || el.getAttribute("contenteditable") === "true") {
        el.focus();
        el.textContent = value;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        return String(el.textContent).indexOf(value) >= 0;
      }
    } catch (e) {}
    return false;
  }

  function getWindowCandidates() {
    var wins = [];
    try { if (typeof unsafeWindow !== "undefined" && unsafeWindow) wins.push(unsafeWindow); } catch (e) {}
    try { wins.push(window); } catch (e) {}
    try { if (window.parent && window.parent !== window && wins.indexOf(window.parent) < 0) wins.push(window.parent); } catch (e) {}
    try { if (window.top && window.top !== window && wins.indexOf(window.top) < 0) wins.push(window.top); } catch (e) {}
    return wins;
  }

  /** 用 UEditor 写入 HTML（id 为 textarea 的 id/name）；成功返回 true */
  function setUEditor(id, html) {
    if (!id) return false;
    var wins = getWindowCandidates();
    for (var i = 0; i < wins.length; i++) {
      var w = wins[i];
      if (!w) continue;
      try {
        if (w.UE && typeof w.UE.getEditor === "function") {
          var ed = null;
          try { ed = w.UE.getEditor(id); } catch (e) {}
          if (ed && typeof ed.setContent === "function") {
            ed.setContent(html);
            try { if (typeof ed.sync === "function") ed.sync(); } catch (e3) {}
            return true;
          }
        }
      } catch (e) {}
      try {
        if (w[id] && typeof w[id].setContent === "function") {
          w[id].setContent(html);
          try { if (typeof w[id].sync === "function") w[id].sync(); } catch (e4) {}
          return true;
        }
      } catch (e5) {}
    }
    return false;
  }

  function makeOption(el, text, letter) {
    return { el: el, text: text, letter: letter };
  }

  function mapTypeName(name) {
    var s = String(name || "");
    if (/多选|不定项/.test(s)) return "multiple";
    if (/判断/.test(s)) return "judgement";
    if (/填空/.test(s)) return "completion";
    if (/简答|论述|问答|名词解释/.test(s)) return "completion";
    if (/单选/.test(s)) return "single";
    return "unknown";
  }

  /** 收集题目里的文本作答区：UEditor 隐藏 textarea 与普通输入框/contenteditable */
  function collectTextAreas(root) {
    var editors = [];
    var textEls = [];
    Array.prototype.slice.call(root.querySelectorAll("textarea")).forEach(function (ta) {
      var id = ta.id || ta.name || "";
      var inEditDiv = false;
      try { inEditDiv = !!(ta.closest && ta.closest(".eidtDiv, .edui-editor")); } catch (e) {}
      if (/^answerEditor/i.test(id) || inEditDiv) editors.push({ el: ta, id: id });
      else if (!ta.disabled) textEls.push(ta);
    });
    Array.prototype.slice.call(root.querySelectorAll(".textDIV, [contenteditable='true'], input[type='text'], .num_option_dx, .num_option")).forEach(function (el) {
      if (el.disabled || el.type === "hidden") return;
      if (textEls.indexOf(el) >= 0) return;
      if (editors.some(function (x) { return x.el === el; })) return;
      try {
        if (el.closest && el.closest(".edui-editor, .eidtDiv")) return;
      } catch (e) {}
      if (el.matches && el.matches('input[type="radio"],input[type="checkbox"]')) return;
      textEls.push(el);
    });
    return { editors: editors, textEls: textEls };
  }

  /* ---------- 章节测验 doHomeWorkNew ---------- */

  var chapterAdapter = {
    name: "章节测验",
    roots: function () {
      return Array.prototype.slice.call(document.querySelectorAll(".TiMu")).filter(function (el) {
        return isVisible(el) || el.offsetHeight > 0;
      });
    },
    parse: function (root, idx) {
      var titleEl = root.querySelector(".Zy_TItle .clearfix") || root.querySelector(".Zy_TItle") || root.querySelector(".newZy_TItle") || root.querySelector(".Cy_TItle .clearfix") || root.querySelector(".Cy_TItle");
      var title = cleanTitle(titleEl ? titleEl.innerText : "");
      var typeInput = root.querySelector('input[name^="answertype"]');
      var rawType = typeInput ? typeInput.value : (root.getAttribute("typename") || root.getAttribute("data") || "");
      var type = mapTypeCode(rawType);
      if (type === "unknown") type = mapTypeName(root.getAttribute("typename") || title);
      var ul = root.querySelector("ul");
      var lis = ul ? Array.prototype.slice.call(ul.children).filter(function (n) { return n.tagName === "LI"; }) : [];
      var options = [];
      lis.forEach(function (li, i) {
        var input = li.querySelector('input[type="radio"],input[type="checkbox"]');
        var after = li.querySelector(".after");
        var txt = stripOptionLabel(after ? after.innerText : li.innerText);
        if (!txt) return;
        options.push(makeOption(li, txt, letterAt(i)));
      });
      var ta = collectTextAreas(root);
      var hasCheckbox = !!root.querySelector('input[type="checkbox"]');
      var hasRadio = !!root.querySelector('input[type="radio"]');
      var hasText = ta.editors.length > 0 || ta.textEls.length > 0;
      if (type === "unknown") type = inferType(options.length, hasCheckbox, hasRadio, hasText, title);
      return { root: root, index: idx, title: title, type: type, options: options, editors: ta.editors, textEls: ta.textEls, rawType: String(rawType || "") };
    },
  };

  /* ---------- 新版作业 / 考试 dowork / exam ---------- */

  function makeModernAdapter(name) {
    return {
      name: name,
      roots: function () {
        return Array.prototype.slice.call(document.querySelectorAll(".questionLi"));
      },
      parse: function (root, idx) {
        var titleEl = root.querySelector("h3, .mark_name");
        var title = cleanTitle(titleEl ? titleEl.innerText : "");
        var typeEl = root.querySelector('input[name^="answertype"], input[type^="hidden"]');
        var rawType = typeEl ? String(typeEl.value || "") : "";
        var type = mapTypeCode(rawType);
        if (type === "unknown") type = mapTypeName(root.getAttribute("typename") || title);
        var ansEls = Array.prototype.slice.call(root.querySelectorAll(".stem_answer .answerBg"));
        var options = [];
        ansEls.forEach(function (el, i) {
          var p = el.querySelector(".answer_p");
          var txt = stripOptionLabel(p ? p.innerText : el.innerText);
          if (!txt) return;
          options.push(makeOption(el, txt, letterAt(i)));
        });
        var ta = collectTextAreas(root);
        var hasText = ta.editors.length > 0 || ta.textEls.length > 0;
        var hasCheckbox = !!root.querySelector('input[type="checkbox"]');
        var hasRadio = !!root.querySelector('input[type="radio"]');
        if (type === "unknown") type = inferType(options.length, hasCheckbox, hasRadio, hasText, title);
        return { root: root, index: idx, title: title, type: type, options: options, editors: ta.editors, textEls: ta.textEls, rawType: rawType };
      },
    };
  }

  var doworkAdapter = makeModernAdapter("新版作业");
  var examAdapter = makeModernAdapter("考试");

  function getAdapter(kind) {
    if (kind === "chapter") return chapterAdapter;
    if (kind === "dowork") return doworkAdapter;
    if (kind === "exam") return examAdapter;
    return null;
  }

  /**
   * 把文本答案写进题目的作答区：优先 UEditor（超星填空题/简答题），其次普通输入框/contenteditable。
   * 返回 { ok, error }
   */
  async function fillTextQuestion(q, text, fast) {
    var parts = splitAnswerParts(text);
    var i;
    if (q.editors && q.editors.length) {
      var total = q.editors.length;
      var okCount = 0;
      for (i = 0; i < total; i++) {
        var ed = q.editors[i];
        var id = ed.id || (ed.el && (ed.el.id || ed.el.name)) || "";
        var rawVal = parts.length <= 1 ? parts[0] || "" : parts[i] || "";
        var html = answerToEditorHtml(rawVal);
        var ok = false;
        for (var attempt = 0; attempt < 3 && !ok; attempt++) {
          ok = setUEditor(id, html);
          if (!ok) await sleep(fast ? 150 : 350);
        }
        if (!ok) {
          // 兜底：直接写隐藏 textarea（部分页面保存时会读取它）
          ok = setNativeValue(ed.el, rawVal);
        }
        if (ok) okCount++;
        else log("第" + (q.index + 1) + "题 第" + (i + 1) + "个空 UEditor 写入失败（编辑器 id=" + id + "）");
      }
      if (okCount >= total) return { ok: true };
      if (!q.textEls || !q.textEls.length) return { ok: false, error: "UEditor 写入失败" };
    }
    var els = (q.textEls || []).filter(function (el) {
      var cls = String(el.className || "");
      return isVisible(el) || el.isContentEditable || cls.indexOf("textDIV") >= 0;
    });
    if (!els.length) return { ok: false, error: "未找到文本输入框" };
    var filled = 0;
    for (i = 0; i < els.length; i++) {
      var val = parts.length <= 1 ? parts[0] || "" : parts[i] || "";
      if (setNativeValue(els[i], val)) filled++;
    }
    return filled > 0 ? { ok: true } : { ok: false, error: "文本填写未生效" };
  }

  /* ================================================================== */
  /* 答题服务调用                                                         */
  /* ================================================================== */

  function askAnswerer(q) {
    var payload = buildSearchPayload(q);
    return new Promise(function (resolve) {
      if (!String(cfg.endpoint || "").trim() || !String(cfg.token || "").trim()) {
        resolve({ ok: false, error: "未配置答题服务地址或 Token" });
        return;
      }
      var url = String(cfg.endpoint || "").replace(/\/+$/, "") + "/search";
      try {
        GM_xmlhttpRequest({
          method: "POST",
          url: url,
          headers: { "Content-Type": "application/json", "x-token": String(cfg.token || "") },
          data: JSON.stringify(payload),
          timeout: 60000,
          onload: function (res) {
            updateQuotaFromResponse(res);
            try {
              var j = JSON.parse(res.responseText);
              if (j && j.code === 1 && Array.isArray(j.answers) && j.answers.length) resolve({ ok: true, data: j });
              else resolve({ ok: false, error: (j && j.msg) || "答题服务没有返回答案" });
            } catch (e) {
              resolve({ ok: false, error: "答题服务响应不是 JSON" });
            }
          },
          onerror: function () { resolve({ ok: false, error: "请求答题服务失败（网络/跨域）" }); },
          ontimeout: function () { resolve({ ok: false, error: "请求答题服务超时" }); },
        });
      } catch (e) {
        resolve({ ok: false, error: "GM_xmlhttpRequest 异常：" + (e && e.message) });
      }
    });
  }

  /* ================================================================== */
  /* 填答                                                                 */
  /* ================================================================== */

  async function applyChoice(q, indices, fast) {
    var want = {};
    indices.forEach(function (i) { want[i] = true; });
    var multi = q.type === "multiple";
    var i;
    if (multi) {
      for (i = 0; i < q.options.length; i++) {
        if (!want[i] && isOptionSelected(q.options[i])) {
          await setOptionState(q.options[i], false, fast);
        }
      }
    }
    for (i = 0; i < indices.length; i++) {
      var ok = await setOptionState(q.options[indices[i]], true, fast);
      if (!ok) return { ok: false, error: "点击选项未生效" };
    }
    for (i = 0; i < q.options.length; i++) {
      if (!!want[i] !== isOptionSelected(q.options[i])) {
        return { ok: false, error: "选中状态与目标不一致" };
      }
    }
    return { ok: true };
  }

  /** 把「结果页保存的正确答案」映射到当前选项/文本；映射不上返回 null */
  function resolveSavedAnswer(q, saved) {
    if (!saved) return null;
    if (!q.options.length) {
      if (saved.answer) return { rawAnswer: saved.answer, source: "正确答案" };
      return null;
    }
    if (saved.texts && saved.texts.length) {
      var tIdx = [];
      var tOk = true;
      for (var ti = 0; ti < saved.texts.length; ti++) {
        var hit = matchOptionText(q.options, saved.texts[ti]);
        if (hit < 0) {
          tOk = false;
          break;
        }
        if (tIdx.indexOf(hit) < 0) tIdx.push(hit);
      }
      if (tOk && tIdx.length === saved.texts.length) {
        return { targetIndices: tIdx.sort(function (a, b) { return a - b; }), source: "正确答案" };
      }
    }
    if (saved.answer) {
      var m = mapAnswerToOptions(q.options, saved.answer);
      if (m && m.length) return { targetIndices: m, source: "正确答案" };
    }
    return null;
  }

  /** 把答题服务响应解析成可写入的答案；失败返回 null */
  function answerFromService(q, res) {
    if (!res || !res.ok) return null;
    var ans = (res.data && res.data.answers && res.data.answers[0]) || {};
    if (!q.options.length) {
      return ans.answer ? { rawAnswer: String(ans.answer), source: "AI" } : null;
    }
    var m = mapAnswerToOptions(q.options, ans.answer);
    return m && m.length ? { targetIndices: m, source: "AI" } : null;
  }

  async function applyQuestionPlan(q, plan, fast) {
    if (q.options.length) return await applyChoice(q, plan.targetIndices, fast);
    return await fillTextQuestion(q, plan.rawAnswer, fast);
  }

  async function runWorkPage(kind, force) {
    var adapter = getAdapter(kind);
    if (!adapter) return;
    if (!String(cfg.endpoint || "").trim() || !String(cfg.token || "").trim()) {
      log("请先在设置里填写答题服务地址和 Token");
      return;
    }
    var state = loadState();
    var hrefKey = location.pathname + location.search;
    rememberCurrentWork();
    try {
      var ref = String(document.referrer || "");
      if (ref && /(\/mycourse\/stu|\/mooc2\/work\/list|pageHeader=8)/.test(ref)) saveListUrl(ref);
    } catch (e) {}

    if (!force && state.lastSubmitKey === hrefKey && Date.now() - state.lastSubmitTs < 90000) {
      log("本页刚刚已提交过，等待平台跳转到结果页…");
      return;
    }

    var roots = adapter.roots();
    if (!roots.length) {
      log("未识别到题目（页面可能还没渲染完成），稍后可重试");
      return;
    }
    var isExam = kind === "exam";
    log("检测到" + adapter.name + "，共 " + roots.length + " 题，第 " + state.attempt + " 轮" + (isExam ? "（考试页）" : ""));

    var tStart = Date.now();
    var questions = roots.map(function (root, i) { return adapter.parse(root, i); });

    // ===== 1) 并行预取：所有需要问 AI 的题目同时发请求（并发数 cfg.prefetchConcurrency）=====
    var resolved = new Array(questions.length).fill(null);
    var needAI = [];
    for (var pi = 0; pi < questions.length; pi++) {
      var pq = questions[pi];
      if (!pq.title) continue;
      var pre = resolveSavedAnswer(pq, state.correctMap[titleKey(pq.title)]);
      if (pre) resolved[pi] = pre;
      else needAI.push(pi);
    }
    if (needAI.length) {
      var left = needAI.length;
      var conc = Math.max(1, Math.min(cfg.prefetchConcurrency || 4, needAI.length));
      log("并行预取 " + needAI.length + " 题答案（并发 " + conc + "）…");
      var cursor = 0;
      var worker = async function () {
        while (!STOP) {
          var my = cursor++;
          if (my >= needAI.length) return;
          var qi = needAI[my];
          var q = questions[qi];
          var got = null;
          var lastErr = "";
          for (var attempt = 0; attempt < 2 && !got; attempt++) {
            if (STOP) return;
            var res = await askAnswerer(q);
            if (res.ok) {
              got = answerFromService(q, res);
              if (!got) {
                var rawA = (res.data.answers && res.data.answers[0] && res.data.answers[0].answer) || "";
                lastErr = "AI 答案「" + String(rawA).slice(0, 20) + "」对不上选项";
              }
            } else {
              lastErr = res.error || "请求失败";
            }
            if (!got && attempt === 0) await sleep(120);
          }
          if (got) resolved[qi] = got;
          else log("第" + (qi + 1) + "题 问 AI 失败：" + lastErr);
          left--;
          if (left > 0) log("答案进度 " + (needAI.length - left) + "/" + needAI.length);
        }
      };
      var workers = [];
      for (var wI = 0; wI < conc; wI++) workers.push(worker());
      await Promise.all(workers);
      if (STOP) {
        log("已手动停止");
        return;
      }
      log("答案预取完成（" + ((Date.now() - tStart) / 1000).toFixed(1) + "s），开始填涂…");
    }

    // ===== 2) 填涂：极速批量覆盖（可回退安全重试）或逐题安全填充 =====
    var failed = [];
    var done = 0;
    var fastFill = cfg.fillFast !== false;
    log("填涂模式：" + (fastFill ? "⚡ 极速批量覆盖（失败自动回退安全重试）" : "逐题安全填充"));

    if (fastFill) {
      var fastStart = Date.now();
      var pending = [];
      for (var fi = 0; fi < questions.length; fi++) {
        var fq = questions[fi];
        var flabel = "第" + (fi + 1) + "题";
        if (!fq.title) {
          failed.push(flabel + "：题干为空");
          continue;
        }
        if (!resolved[fi]) {
          failed.push(flabel + "：没有可用答案");
          continue;
        }
        pending.push({ q: fq, plan: resolved[fi], label: flabel });
      }

      if (pending.length) {
        log("⚡ 并行覆盖 " + pending.length + " 题…");
        var outcomes = await Promise.all(pending.map(async function (item) {
          if (STOP) return { item: item, cancelled: true };
          try {
            var fastResult = await applyQuestionPlan(item.q, item.plan, true);
            return { item: item, result: fastResult };
          } catch (err) {
            return { item: item, result: { ok: false, error: String((err && err.message) || err) } };
          }
        }));
        if (STOP) {
          log("已手动停止");
          return;
        }

        var retry = [];
        for (var oi = 0; oi < outcomes.length; oi++) {
          if (outcomes[oi].cancelled) continue;
          if (outcomes[oi].result && outcomes[oi].result.ok) done++;
          else retry.push(outcomes[oi]);
        }
        if (retry.length) {
          log("⚡ 快速覆盖有 " + retry.length + " 题未生效，自动回退逐题安全重试…");
          for (var ri = 0; ri < retry.length; ri++) {
            if (STOP) {
              log("已手动停止");
              return;
            }
            var rItem = retry[ri].item;
            var safeResult;
            try {
              safeResult = await applyQuestionPlan(rItem.q, rItem.plan, false);
            } catch (err2) {
              safeResult = { ok: false, error: String((err2 && err2.message) || err2) };
            }
            if (safeResult && safeResult.ok) {
              done++;
              log(rItem.label + " 极速失败，已用安全模式补填");
            } else {
              var safeErr = (safeResult && safeResult.error) || "填写未生效";
              failed.push(rItem.label + "：" + safeErr);
              log(rItem.label + " 作答失败：" + safeErr);
            }
          }
        }
        log("⚡ 批量覆盖完成：" + done + "/" + questions.length + " 题，填涂耗时 " + ((Date.now() - fastStart) / 1000).toFixed(2) + "s" + (failed.length ? "，失败 " + failed.length + " 题" : ""));
      } else {
        log("⚡ 批量覆盖：没有可填题目（" + failed.length + " 题预处理失败）");
      }
    } else {
      for (var i = 0; i < questions.length; i++) {
        if (STOP) {
          log("已手动停止");
          return;
        }
        var q = questions[i];
        var label = "第" + (i + 1) + "题";
        if (!q.title) {
          failed.push(label + "：题干为空");
          log(label + " 题干为空，跳过");
          continue;
        }
        var plan = resolved[i];
        if (!plan) {
          failed.push(label + "：没有可用答案");
          log(label + " 无可用答案，未作答");
          continue;
        }
        if (q.options.length) {
          var applied = await applyChoice(q, plan.targetIndices, false);
          if (!applied.ok) {
            failed.push(label + "：" + applied.error);
            log(label + " 作答失败：" + applied.error);
            continue;
          }
        } else {
          var appliedText = await fillTextQuestion(q, plan.rawAnswer, false);
          if (!appliedText.ok) {
            failed.push(label + "：" + (appliedText.error || "文本题填写失败"));
            log(label + " 文本题填写失败：" + (appliedText.error || "未生效") + "（题型：" + q.type + "）");
            continue;
          }
        }
        done++;
        log(label + " 已作答(" + plan.source + ")" + (q.options.length ? " [" + plan.targetIndices.map(function (x) { return letterAt(x); }).join("") + "]" : " " + String(plan.rawAnswer).slice(0, 16)));
        if (i < questions.length - 1) await sleep(rand(Math.round(cfg.delayMs * 0.6), Math.round(cfg.delayMs * 1.3)));
      }
      log("作答完成：" + done + "/" + questions.length + "，总用时 " + ((Date.now() - tStart) / 1000).toFixed(1) + "s" + (failed.length ? "，失败 " + failed.length + " 题" : ""));
    }
    if (failed.length) {
      if (!cfg.allowPartialSubmit) {
        log("存在未完成题目且未开启「有题失败也提交」，为防误交不自动提交");
        return;
      }
      log("有 " + failed.length + " 题没能填上，仍继续提交（未答题目按空提交）：" + failed.slice(0, 3).join("；"));
    }
    if (cfg.fillOnly) {
      log("仅填充模式：已停手，请人工检查后提交");
      return;
    }
    if (isExam && !cfg.examAutoSubmit) {
      log("考试页默认不自动提交；如需自动交卷请在设置里打开「考试自动交卷」");
      return;
    }
    if (!cfg.autoSubmit) {
      log("已关闭自动提交：请人工核对后提交");
      return;
    }

    await submitWork(state, hrefKey);
  }

  /* ================================================================== */
  /* 提交                                                                 */
  /* ================================================================== */

  function inPanel(el) {
    try {
      return !!(el && el.closest && el.closest("#cxfm-panel"));
    } catch (e) {
      return false;
    }
  }

  function visibleButtonCandidates(selector) {
    var list = [];
    try {
      document.querySelectorAll(selector).forEach(function (el) {
        if (el.disabled) return;
        if (inPanel(el)) return;
        if (isVisible(el)) list.push(el);
      });
    } catch (e) {}
    return list;
  }

  function textOf(el) {
    if (!el) return "";
    if (el.tagName === "INPUT") return String(el.value || "").replace(/\s+/g, " ").trim();
    return String(el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
  }

  var CLICKABLE_SEL = "button, a, input[type='button'], input[type='submit'], [role='button'], [onclick], [onmousedown], .jb_btn, .btn, [class*='btn'], [class*='Btn'], [class*='button'], span, div, li";

  function isInteractive(el) {
    try {
      if (el.matches("button, a, input[type='button'], input[type='submit'], [role='button'], [onclick], [onmousedown]")) return true;
      var cls = String(el.className || "");
      return /(^|\s)(jb_btn|btn)(\s|$)|btn|button/i.test(cls);
    } catch (e) {
      return false;
    }
  }

  function hasMatchingDescendant(el, t) {
    try {
      var kids = el.querySelectorAll("button, a, [role='button'], [onclick], .btn, .jb_btn, span, div, i, p");
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
        if (k === el || !isVisible(k)) continue;
        if (textOf(k) === t) return true;
      }
    } catch (e) {}
    return false;
  }

  /**
   * 文字优先找可点击目标：返回按「最像按钮」排序的候选。
   * 核心：若某元素内部还有文字完全相同的可见子孙，说明它只是容器（如 submit-bar），跳过它，
   * 避免「点到只包着按钮的 div」导致看起来点不到提交。
   */
  function findTextCandidates(reExact, reLoose, maxTextLen) {
    var maxLen = maxTextLen || 14;
    var all = visibleButtonCandidates(CLICKABLE_SEL);
    var found = [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      var t = textOf(el);
      if (!t || t.length > maxLen) continue;
      var isExact = reExact.test(t);
      if (!isExact && !(reLoose && reLoose.test(t))) continue;
      if (hasMatchingDescendant(el, t)) continue;
      var score = 0;
      if (isExact) score += 20;
      if (isInteractive(el)) score += 10;
      if (el.tagName === "BUTTON" || el.tagName === "A" || el.tagName === "INPUT") score += 6;
      if (inDialogLike(el)) score -= 3;
      score -= t.length;
      found.push({ el: el, text: t, score: score, order: i });
    }
    found.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    return found;
  }

  function inDialogLike(el) {
    try {
      return !!el.closest(".aui_state_highlight, .layui-layer, .el-message-box, .el-dialog, .ant-modal, .van-dialog, .modal, [class*='dialog'], [class*='popup'], [class*='pop'], [class*='confirm'], .workPop, #workPop, [class*='mask']");
    } catch (e) {
      return false;
    }
  }

  function findSubmitCandidates() {
    var exact = /^(提交|交卷|提交作业|提交答案|提交试卷|交卷并提交|立即提交)$/;
    var loose = /^(提交|交卷).{0,4}$/;
    var found = findTextCandidates(exact, loose, 12).filter(function (c) {
      if (/保存|暂存|返回|取消|重置|上一题|下一题|已提交|查看/.test(c.text)) return false;
      return true;
    });
    // 非弹窗里的主按钮优先
    found.sort(function (a, b) {
      var ad = inDialogLike(a.el) ? 1 : 0;
      var bd = inDialogLike(b.el) ? 1 : 0;
      return ad - bd || b.score - a.score || a.order - b.order;
    });
    return found.slice(0, 6).map(function (c) { return c.el; });
  }

  function findConfirmCandidates(exclude) {
    var exact = /^(确认提交|确定提交|确认交卷|确定交卷|继续提交|仍要提交|确认|确定)$/;
    var full = /^(提交|交卷|是)$/;
    var all = findTextCandidates(exact, full, 10);
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (exclude && (c.el === exclude || (exclude.contains && exclude.contains(c.el)))) continue;
      c.dialog = inDialogLike(c.el);
      out.push(c);
    }
    // 弹窗内优先、确认类词优先、文档序靠后（更上层）
    out.sort(function (a, b) {
      return (b.dialog ? 1 : 0) - (a.dialog ? 1 : 0) || b.score - a.score || b.order - a.order;
    });
    return out.map(function (c) { return c.el; });
  }

  function clickEl(el) {
    try { el.scrollIntoView({ block: "center" }); } catch (e) {}
    try { el.click(); return true; } catch (e) {}
    try {
      el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window }));
      el.dispatchEvent(new MouseEvent("mouseup", { bubbles: true, cancelable: true, view: window }));
      el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
      return true;
    } catch (e) {}
    return false;
  }

  function rememberSubmit(state, hrefKey) {
    state.lastSubmitKey = hrefKey;
    state.lastSubmitTs = Date.now();
    saveState(state);
  }

  async function submitWork(state, hrefKey) {
    var cands = findSubmitCandidates();
    if (!cands.length) {
      log("找不到提交按钮（请点「📋诊断」把页面按钮信息发我）");
      return;
    }
    var beforeHref = location.href;
    var clicked = false;

    for (var ci = 0; ci < cands.length && !clicked; ci++) {
      var btn = cands[ci];
      log("点击「" + textOf(btn).slice(0, 10) + "」(" + btn.tagName.toLowerCase() + ")" + (ci ? " [候选" + (ci + 1) + "]" : ""));
      // 先落盘防重复提交标记：确认后页面可能立刻跳转，来不及再写存储
      rememberSubmit(state, hrefKey);
      clickEl(btn);

      // 1) 等 1.5 秒看有没有确认弹窗 / 跳转 / 提交成功
      var t0 = Date.now();
      var sawDialog = false;
      var navigated = false;
      while (Date.now() - t0 < 1500) {
        await sleep(200);
        if (location.href !== beforeHref) { navigated = true; break; }
        if (findConfirmCandidates(btn).length) { sawDialog = true; break; }
        if (/提交成功|提交完成/.test(String(document.body.innerText || "").slice(0, 500))) { sawDialog = true; break; }
      }
      if (navigated) {
        clicked = true;
        log("页面已跳转");
        break;
      }

      if (!sawDialog) {
        log("点击后页面无反应，尝试其他候选…");
        continue;
      }

      // 2) 点确认弹窗（最多处理两层）
      var lastTarget = null;
      for (var round = 0; round < 3; round++) {
        var confs = findConfirmCandidates(btn);
        var target = null;
        for (var k = 0; k < confs.length; k++) {
          var tx = textOf(confs[k]);
          if (confs[k] === lastTarget) continue;
          if (/^(确认提交|确定提交|确认交卷|确定交卷|继续提交|仍要提交|确认|确定|提交|交卷|是)$/.test(tx)) {
            target = confs[k];
            break;
          }
        }
        if (!target) break;
        lastTarget = target;
        log("发现确认弹窗，点击「" + textOf(target).slice(0, 12) + "」");
        rememberSubmit(state, hrefKey);
        clickEl(target);
        // 等确认结果：跳转 / 弹窗消失 / 成功文案
        var tw = Date.now();
        while (Date.now() - tw < 2500) {
          await sleep(250);
          if (location.href !== beforeHref) break;
          if (/提交成功|提交完成/.test(String(document.body.innerText || "").slice(0, 600))) break;
          if (!findConfirmCandidates(btn).length) break;
        }
        if (location.href !== beforeHref) break;
        // 如果还有下一层不同确认框（比如“还有未作答题目，是否继续”），继续循环
        var remain = findConfirmCandidates(btn).filter(function (x) { return x !== lastTarget; });
        if (!remain.length) break;
      }

      clicked = true;
      rememberSubmit(state, hrefKey);

      // 3) 等提交后的跳转 / 成功提示 / 成绩出现
      var t1 = Date.now();
      while (Date.now() - t1 < 20000) {
        await sleep(400);
        if (location.href !== beforeHref) {
          log("提交后已跳转：" + location.pathname);
          return;
        }
        var textNow = String(document.body.innerText || "").slice(0, 1200);
        if (/提交成功|提交完成/.test(textNow)) {
          log("页面提示提交成功，等待跳转…");
          await sleep(1200);
          continue;
        }
        if (textNow.indexOf("正确答案") >= 0 || textNow.indexOf("作业详情") >= 0 || detectScore() !== null) {
          log("当前页已显示成绩/答案，按结果页继续处理");
          try { await runResultPage(); } catch (e) {}
          return;
        }
      }
      log("提交后 20 秒页面未跳转（平台可能停在作业页或需要手动确认）；请把面板日志和诊断发我");
      return;
    }

    if (!clicked) {
      log("提交按钮点击均无反应（页面文案：" + String(document.body.innerText || "").slice(0, 80).replace(/\s+/g, " ") + "）");
    }
  }

  /* ================================================================== */
  /* 结果页：读分 / 抓正确答案 / 错题 / 重做                                */
  /* ================================================================== */

  function findResultBlocks() {
    var selectors = [".TiMu", ".questionLi", ".questionBox", ".work-question", "[class*='question-item']", ".mark_item", ".mark_item_list > div", ".subject"];
    var best = [];
    var bestWithAnswer = 0;
    for (var i = 0; i < selectors.length; i++) {
      var els;
      try {
        els = Array.prototype.slice.call(document.querySelectorAll(selectors[i])).filter(function (e) { return isVisible(e) || e.offsetHeight > 0; });
      } catch (e) {
        continue;
      }
      if (!els.length) continue;
      var withAns = 0;
      els.forEach(function (e) {
        if (e.innerText && /正确答案|参考答案|标准答案/.test(e.innerText)) withAns++;
      });
      if (withAns > bestWithAnswer) {
        bestWithAnswer = withAns;
        best = els;
      }
      if (!best.length) best = els;
    }
    return best;
  }

  function detectScore() {
    var values = [];
    // 0) 超星新结果页(prompt)专用：<div class="subSucess">84.6分</div>
    try {
      var succ = document.querySelector(".subSucess");
      if (succ) {
        var vm = String(succ.innerText || "").match(/(\d+(?:\.\d+)?)/);
        if (vm) return Number(vm[1]);
      }
    } catch (e) {}
    // 1) 看 class/id 带 score/total 的元素（排除每道题块里的分值）
    var sel = "[class*='score'],[class*='Score'],[id*='score'],[id*='Score'],[class*='total'],[class*='fraction'],[class*='defen']";
    try {
      document.querySelectorAll(sel).forEach(function (el) {
        if (!isVisible(el)) return;
        try {
          if (el.closest && el.closest("[id^='question'], .questionLi, .TiMu, .mark_answer, .mark_item, .mark_score")) return;
        } catch (e) {}
        parseScoresFromText(el.innerText || "").forEach(function (v) { values.push(v); });
      });
    } catch (e) {}
    if (values.length) return Math.max.apply(null, values);
    // 2) 页面前部文本（通常头部显示总分）
    var head = String(document.body.innerText || "").slice(0, 1000);
    values = parseScoresFromText(head);
    if (values.length) return Math.max.apply(null, values);
    // 3) 整页文本里的「总分/成绩/得分」
    values = parseScoresFromText(String(document.body.innerText || ""));
    return values.length ? Math.max.apply(null, values) : null;
  }

  function findRedoButton() {
    // 优先真正可点的按钮/链接，避免点到包着按钮的父容器（父容器在文档序里更靠前）
    var interactive = visibleButtonCandidates("button, a, [role='button'], input[type='button'], .jb_btn, .btn");
    var generic = visibleButtonCandidates("span, div, p, li");
    var groups = [interactive, generic];
    for (var g = 0; g < groups.length; g++) {
      var all = groups[g];
      for (var i = 0; i < all.length; i++) {
        var t = textOf(all[i]);
        if (!t || t.length > 16) continue;
        if (/^(重做|再重做|重新作答|再做一次|重做一次|重新做)$/.test(t)) return all[i];
      }
    }
    for (var j = 0; j < interactive.length; j++) {
      var tt = textOf(interactive[j]);
      if (tt && tt.length <= 16 && /(重做|重新作答|再做一次)/.test(tt) && !/(次数|机会|不可|不能|不允许)/.test(tt)) return interactive[j];
    }
    return null;
  }

  async function runResultPage() {
    var state = loadState();
    log("进入结果页，等待成绩渲染…");
    for (var w = 0; w < 20; w++) {
      if (findResultBlocks().length || detectScore() !== null) break;
      await sleep(500);
    }
    var blocks = findResultBlocks();
    if (!blocks.length) {
      // 有些页面需要点「查看答案/查看解析」
      var revealCandidates = visibleButtonCandidates("button, a, [role='button'], .jb_btn, .btn").concat(visibleButtonCandidates("span, div"));
      var reveal = revealCandidates.find(function (el) {
        var t = textOf(el);
        return t && t.length <= 10 && /^(查看答案|显示答案|查看解析|查看错题|查看详情|查看答卷)$/.test(t);
      });
      if (reveal) {
        log("点击「" + textOf(reveal) + "」展开答案…");
        reveal.click();
        await sleep(1500);
        blocks = findResultBlocks();
      }
    }

    var score = detectScore();
    // 解析每题正确答案
    var found = 0;
    var wrong = [];
    blocks.forEach(function (b, i) {
      var text = String(b.innerText || "");
      var titleEl = b.querySelector && (b.querySelector(".Zy_TItle .clearfix") || b.querySelector(".Zy_TItle") || b.querySelector("h3"));
      var title = cleanTitle(titleEl ? titleEl.innerText : (text.split("\n").filter(Boolean)[0] || ""));
      if (!title) return;
      var correct = extractCorrectAnswer(text);
      var mine = extractMyAnswer(text);
      if (correct) {
        // 同时解析本题的选项列表：把「正确答案 B」换算成选项文本，
        // 重做时按文本回填，避免超星选项乱序造成字母错位
        var optMap = extractResultOptions(text);
        var texts = resolveCorrectTexts(correct, optMap);
        state.correctMap[titleKey(title)] = { answer: correct, texts: texts, ts: Date.now() };
        found++;
      }
      if (mine && correct && normText(mine) !== normText(correct)) {
        wrong.push({ title: title.slice(0, 120), mine: mine.slice(0, 60), correct: correct.slice(0, 60) });
      }
    });

    // 记录本轮
    if (score !== null) {
      state.history.push({ attempt: state.attempt, score: score, ts: Date.now() });
    }
    if (wrong.length) state.wrong = wrong.slice(0, 200);
    saveState(state);

    var scoreText = score === null ? "未识别到分数" : String(score) + " 分";
    updateScoreBadge(scoreText);
    log("本轮得分：" + scoreText + "（目标 " + cfg.targetScore + "），抓到正确答案 " + found + " 条" + (wrong.length ? "，错题 " + wrong.length + " 道" : ""));

    if (score === null) {
      log("未读取到分数，无法判断是否满分；如页面已有成绩，请把页面信息发我适配");
      return;
    }
    if (isAllCorrect(score, cfg.targetScore)) {
      state.done = true;
      saveState(state);
      log("🎉 已 " + score + " 分，停止重做");
      await backToListAfterDone(state);
      return;
    }
    if (!cfg.autoRedo) {
      log("未满分且已关闭自动重做");
      return;
    }
    if (state.attempt >= cfg.maxAttempts) {
      log("已重做 " + (state.attempt - 1) + " 次仍未满分，达到上限 " + cfg.maxAttempts + "，停止");
      return;
    }
    var redoBtn = findRedoButton();
    if (!redoBtn) {
      log("未找到「重做」按钮：可能不允许重做或次数已用完");
      return;
    }
    state.attempt += 1;
    saveState(state);
    log("点击「" + textOf(redoBtn).slice(0, 8) + "」，开始第 " + state.attempt + " 轮…");
    clickEl(redoBtn);
    await sleep(800);
    // 重做也可能弹确认框（「确定重做吗？」）
    var rc = findConfirmCandidates(redoBtn);
    if (rc.length) {
      log("确认重做弹窗：点击「" + textOf(rc[0]).slice(0, 10) + "」");
      clickEl(rc[0]);
    }
  }

  /* ================================================================== */
  /* 新结果页 prompt（只有总分+提交时间）与详情页 view（每题我的/正确答案） */
  /* ================================================================== */

  function recordHistory(state, score) {
    if (score === null || score === undefined) return;
    var lastH = state.history[state.history.length - 1];
    if (!lastH || lastH.attempt !== state.attempt || Math.abs(Number(lastH.score) - Number(score)) > 0.001) {
      state.history.push({ attempt: state.attempt, score: Number(score), ts: Date.now() });
    }
  }

  async function runPromptPage() {
    var state = loadState();
    rememberCurrentWork();
    log("进入成绩结果页(prompt)，读取总分…");
    var score = null;
    for (var w = 0; w < 18; w++) {
      var succ = document.querySelector(".subSucess");
      if (succ) {
        var m = String(succ.innerText || "").match(/(\d+(?:\.\d+)?)/);
        if (m) score = Number(m[1]);
      }
      if (score === null) score = detectScore();
      if (score !== null) break;
      await sleep(400);
    }
    var scoreText = score === null ? "未识别到分数" : String(score) + " 分";
    updateScoreBadge(scoreText);
    if (score !== null) {
      recordHistory(state, score);
      saveState(state);
    }
    log("本轮得分：" + scoreText + "（第 " + state.attempt + " 轮，目标 " + cfg.targetScore + "）");

    if (score !== null && isAllCorrect(score, cfg.targetScore)) {
      state.done = true;
      saveState(state);
      log("🎉 已 " + score + " 分，停止重做");
      await backToListAfterDone(state);
      return;
    }
    if (score !== null && !cfg.autoRedo) {
      log("未满分且已关闭自动重做");
      return;
    }
    if (score !== null && state.attempt >= cfg.maxAttempts) {
      log("已重做 " + (state.attempt - 1) + " 次仍未满分，达到上限 " + cfg.maxAttempts + "，停止");
      return;
    }

    // 进入详情页 view 才能看到每题「我的答案/正确答案/得分」并重做
    var detail = null;
    try { detail = document.querySelector(".detailBtn"); } catch (e) {}
    if (!detail) {
      var cands = findTextCandidates(/^(查看详情|查看答卷|查看答案|查看)$/, null, 8);
      if (cands.length) detail = cands[0].el;
    }
    if (detail) {
      log("点击「" + textOf(detail).slice(0, 8) + "」进入详情页，读取每题正确答案与错题…");
      clickEl(detail);
      await sleep(900);
      return;
    }
    // 页面没有可点按钮：从源码里找 viewWork 的跳转地址，或用当前参数拼详情页 URL
    var target = "";
    try {
      var src = String(document.documentElement.innerHTML || "");
      var mm = src.match(/\/mooc-ans\/mooc2\/work\/view\?[^"'\s<>\\]+/);
      if (mm) target = mm[0].replace(/&amp;/g, "&");
    } catch (e) {}
    if (!target) {
      try {
        var u = new URL(location.href);
        u.pathname = u.pathname.replace(/\/prompt$/, "/view");
        target = u.toString();
      } catch (e) {}
    }
    if (target) {
      log("未找到查看详情按钮，直接跳转详情页…");
      location.href = target;
    } else {
      log("结果页：没有找到查看详情入口，请把本页诊断发我");
    }
  }

  async function runViewPage() {
    var state = loadState();
    rememberCurrentWork();
    log("进入作业详情页(view)，解析每题答案与得分…");
    for (var w = 0; w < 22; w++) {
      if (document.querySelectorAll(".mark_answer, .stuAnswerContent, .rightAnswerContent").length) break;
      await sleep(400);
    }
    var blocks = Array.prototype.slice.call(document.querySelectorAll("[id^='question']"));
    blocks = blocks.filter(function (b) {
      try { return !!(b.querySelector && b.querySelector(".mark_answer, .mark_key, .stuAnswerContent, .rightAnswerContent, .mark_name")); } catch (e) { return false; }
    });
    if (!blocks.length) {
      blocks = findResultBlocks().filter(function (b) {
        try { return !!(b.querySelector && b.querySelector(".mark_answer, .stuAnswerContent, .rightAnswerContent, .mark_name")); } catch (e) { return false; }
      });
    }

    var found = 0;
    var wrong = [];
    var sum = 0;
    var anySum = false;
    blocks.forEach(function (b) {
      var text = String(b.innerText || "");
      var titleEl = b.querySelector(".mark_name, h3");
      var title = cleanTitle(titleEl ? titleEl.innerText : (text.split("\n").filter(Boolean)[0] || ""));
      if (!title) return;
      var mineEl = b.querySelector(".stuAnswerContent");
      var rightEl = b.querySelector(".rightAnswerContent");
      var mine = mineEl ? String(mineEl.innerText || "").trim() : extractMyAnswer(text);
      var correct = rightEl ? String(rightEl.innerText || "").trim() : extractCorrectAnswer(text);

      // 选项表：从详情页的 li 解析（如 "A. 人才" 或 "A 人才"）
      var optMap = {};
      try {
        var lis = b.querySelectorAll("ul.mark_letter li, .mark_letter li");
        lis.forEach(function (li, i) {
          var t = String(li.innerText || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
          if (!t) return;
          var mm = t.match(/^([A-Ha-h])\s*[.、．:：)）]?\s*(.+)$/);
          if (mm) optMap[mm[1].toUpperCase()] = mm[2].trim();
          else optMap[String.fromCharCode(65 + i)] = t;
        });
      } catch (e) {}
      if (!Object.keys(optMap).length) optMap = extractResultOptions(text);

      if (correct) {
        var texts = resolveCorrectTexts(correct, optMap);
        state.correctMap[titleKey(title)] = { answer: correct, texts: texts, ts: Date.now() };
        found++;
      }

      var isWrong = false;
      try { isWrong = !!b.querySelector(".marking_cuo"); } catch (e) {}
      if (!isWrong && mine && correct) isWrong = normText(mine) !== normText(correct);
      if (isWrong) {
        wrong.push({ title: title.slice(0, 120), mine: String(mine || "").slice(0, 60), correct: String(correct || "").slice(0, 60) });
      }

      try {
        var scEl = b.querySelector(".totalScore");
        if (scEl) {
          var sm = String(scEl.innerText || "").match(/(\d+(?:\.\d+)?)/);
          if (sm) {
            sum += Number(sm[1]);
            anySum = true;
          }
        }
      } catch (e) {}
    });

    // 总分：优先把每题 .totalScore 相加（详情页最可靠）
    var score = null;
    if (anySum) score = Number(sum.toFixed(2));
    if (score === null) score = detectScore();

    if (wrong.length) state.wrong = wrong.slice(0, 200);
    if (score !== null) recordHistory(state, score);
    saveState(state);

    var scoreText = score === null ? "未识别到分数" : String(score) + " 分";
    updateScoreBadge(scoreText);
    log("详情页：共 " + blocks.length + " 题，抓到正确答案 " + found + " 条" + (wrong.length ? "，错题 " + wrong.length + " 道" : "") + "，合计得分 " + scoreText);

    if (score === null) {
      log("未识别到总分，无法判断是否满分；请把本页诊断发我");
      return;
    }
    if (isAllCorrect(score, cfg.targetScore)) {
      state.done = true;
      saveState(state);
      log("🎉 已 " + score + " 分，停止重做");
      await backToListAfterDone(state);
      return;
    }
    if (!cfg.autoRedo) {
      log("未满分且已关闭自动重做");
      return;
    }
    if (state.attempt >= cfg.maxAttempts) {
      log("已重做 " + (state.attempt - 1) + " 次仍未满分，达到上限 " + cfg.maxAttempts + "，停止");
      return;
    }
    var redoBtn = findRedoButton();
    if (!redoBtn) {
      log("详情页未找到「重做」按钮：可能不允许重做或次数已用完");
      return;
    }
    state.attempt += 1;
    saveState(state);
    log("点击「" + textOf(redoBtn).slice(0, 8) + "」，开始第 " + state.attempt + " 轮…");
    clickEl(redoBtn);
    await sleep(800);
    var rc = findConfirmCandidates(redoBtn);
    if (rc.length) {
      log("确认重做弹窗：点击「" + textOf(rc[0]).slice(0, 10) + "」");
      clickEl(rc[0]);
    }
  }

  /* ================================================================== */
  /* 作业列表页：提交后平台常回到这里，自动找本次作业并进入详情/结果页      */
  /* ================================================================== */

  var LIST_ACTION_RE = /^(查看详情|查看答卷|查看答案|查看解析|查看作业|查看成绩|查看|重做|重做作业|再次作答|重新作答|再做一次|继续作答|开始作答|去作答|开始做作业|开始做题|去完成|去做题|做作业|做作业题|进入作业|立即作答|立即答题|开始答题|去答题|答题|作答|进入|去学习|开始学习|继续学习|去查看|查看题目)$/;
  var LIST_DOING_RE = /^(去作答|开始作答|继续作答|去完成|去做题|做作业|做作业题|开始做作业|立即作答|立即答题|开始答题|去答题|重做|重做作业|再次作答|重新作答|再做一次|答题|作答)$/;
  var LIST_TODO_RE = /(待做|待重做|未提交|未完成|未交|未开始|进行中|待完成|未参与|待作答|未作答|未答)/;
  var LIST_DONE_RE = /(已完成|已提交|已批阅|已交|已完成作业)/;

  /** 清理按钮/状态文字里的尾巴符号（> › → 等） */
  function cleanActionText(t) {
    return String(t == null ? "" : t).replace(/\u00a0/g, " ").replace(/[\s>›»→＞》〉]+$/g, "").replace(/^[\s<‹«←＜《〈]+/g, "").replace(/\s+/g, " ").trim();
  }

  function findActionCandidatesIn(scope) {
    var list = [];
    try {
      var all = scope.querySelectorAll("button, a, [role='button'], [onclick], .btn, .jb_btn, span, div, p, li");
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (!isVisible(el) || inPanel(el)) continue;
        var raw = textOf(el);
        if (!raw || raw.length > 24) continue;
        var t = cleanActionText(raw);
        if (!t || t.length > 14) continue;
        if (!LIST_ACTION_RE.test(t)) continue;
        if (hasMatchingDescendant(el, raw)) continue;
        var score = (isInteractive(el) ? 10 : 0) - t.length;
        list.push({ el: el, text: t, score: score, order: i });
      }
    } catch (e) {}
    list.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    return list;
  }

  function preferResultAction(cands) {
    var prefer = [/^(查看详情|查看答卷|查看答案|查看解析|查看作业|查看成绩)$/, /^查看$/, /^(重做|重做作业|再次作答|重新作答|再做一次)$/, /^(继续作答|开始作答|去作答|开始做作业|去完成|去做题|做作业|做作业题|立即作答|立即答题|开始答题|去答题|进入作业|答题|作答|进入|去学习|开始学习|继续学习)$/];
    for (var p = 0; p < prefer.length; p++) {
      for (var j = 0; j < cands.length; j++) if (prefer[p].test(cands[j].text)) return cands[j];
    }
    return cands[0] || null;
  }

  /** 从按钮所在位置向上找它的作业卡片容器（文字长度受限，避免爬到整页） */
  function cardOf(el) {
    try {
      var c = el.closest && el.closest("li, tr, .work-item, .workItem, .work_item, .titTxt, [class*='work-item'], [class*='workItem'], [class*='work_item'], [class*='card'], [class*='item']");
      if (c && textOf(c).length <= 320) return c;
    } catch (e) {}
    var best = el;
    var cur = el;
    for (var up = 0; up < 5 && cur && cur.parentElement; up++) {
      cur = cur.parentElement;
      var t = textOf(cur);
      if (t.length > 200) break;
      best = cur;
    }
    return best;
  }

  function findStatusCandidates() {
    var out = [];
    try {
      var all = document.querySelectorAll("span, div, strong, p, em, i, b, li, a");
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (!isVisible(el) || inPanel(el)) continue;
        var raw = textOf(el);
        if (!raw || raw.length > 16) continue;
        var t = cleanActionText(raw);
        if (!t || t.length > 10) continue;
        if (!LIST_TODO_RE.test(t)) continue;
        if (hasMatchingDescendant(el, raw)) continue;
        out.push({ el: el, text: t, order: i });
      }
    } catch (e) {}
    return out;
  }

  /**
   * 单次尝试：在列表页上找到要进入/要查看的作业并点击。
   * 返回 true 表示已经完成了一次动作（点击或标记完成），false 表示当前 DOM 还找不到，调用方会稍后重试。
   */
  function tryListAction(ctx) {
    var hasRec = ctx.hasRec, recDone = ctx.recDone, wid = ctx.wid, title = ctx.title, st = ctx.st;

    // 策略 1：按 workId 找带作业入口的链接（仅当历史作业未完成）
    if (hasRec && !recDone) {
      try {
        var links = Array.prototype.slice.call(document.querySelectorAll("a[href], [onclick]")).filter(function (el) {
          if (!isVisible(el) || inPanel(el)) return false;
          var s = String(el.getAttribute("href") || "") + " " + String(el.getAttribute("onclick") || "");
          return s.indexOf(wid) >= 0 && /(selectWorkQuestionYiPiYue|work\/view|doWork|dowork|work\/prompt|work\/list)/.test(s);
        });
        if (links.length) {
          log("找到带 workId=" + wid + " 的作业入口，点击进入…");
          clickEl(links[0]);
          return true;
        }
      } catch (e) {}
    }

    // 策略 2：按作业标题定位卡片（仅当历史作业未完成）
    if (hasRec && !recDone && title && title.length >= 2) {
      var els = Array.prototype.slice.call(document.querySelectorAll("li, div, a, span, p, h1, h2, h3, h4, tr")).filter(function (el) {
        if (!isVisible(el) || inPanel(el)) return false;
        var t = textOf(el);
        return t.indexOf(title) >= 0 && t.length <= title.length + 160;
      });
      if (els.length) {
        els.sort(function (a, b) { return textOf(a).length - textOf(b).length; });
        var titleEl = els[0];
        var card = titleEl;
        for (var up = 0; up < 5 && card; up++) {
          var acts0 = findActionCandidatesIn(card);
          if (acts0.length) break;
          card = card.parentElement;
        }
        var cardText = card ? textOf(card) : "";
        var scores = parseScoresFromText(cardText);
        if (scores.length && isAllCorrect(Math.max.apply(null, scores), cfg.targetScore)) {
          var bestScore = Math.max.apply(null, scores);
          var lastH = st.history[st.history.length - 1];
          if (!lastH || lastH.attempt !== st.attempt || lastH.score !== bestScore) {
            st.history.push({ attempt: st.attempt, score: bestScore, ts: Date.now() });
          }
          st.done = true;
          saveState(st, wid);
          updateScoreBadge(String(bestScore) + " 分");
          log("🎉 作业列表显示已 " + bestScore + " 分，完成");
          return true;
        }
        var acts = card ? findActionCandidatesIn(card) : [];
        if (!acts.length) {
          log("未发现操作按钮，点击作业标题进入详情…");
          clickEl(titleEl);
          return true;
        }
        var pick = preferResultAction(acts);
        log("点击作业卡片上的「" + pick.text + "」…");
        clickEl(pick.el);
        return true;
      }
    }

    // 策略 3：页面上直接存在进入作答/详情页的链接（href/onclick 带 dowork / view / prompt），且所属卡片不是已完成
    try {
      var direct = Array.prototype.slice.call(document.querySelectorAll("a[href], [onclick], [data-url], [data-href]")).filter(function (el) {
        if (!isVisible(el) || inPanel(el)) return false;
        var s = String(el.getAttribute("href") || "") + " " + String(el.getAttribute("onclick") || "") + " " + String(el.getAttribute("data-url") || "") + " " + String(el.getAttribute("data-href") || "");
        if (!/(dowork|doHomeWorkNew|work\/view|work\/prompt)/.test(s)) return false;
        var c = cardOf(el);
        var ct = textOf(c);
        if (hasRec && recDone && ((wid && (s.indexOf(wid) >= 0 || ct.indexOf(wid) >= 0)) || (title && ct.indexOf(title) >= 0))) return false;
        if (ct && (LIST_DONE_RE.test(ct) || /(?:^|\D)100\s*分/.test(ct)) && !/(重做|未提交|待做|未完成|未交)/.test(ct)) return false;
        return true;
      });
      if (direct.length) {
        // 优先「去作答/做作业」类入口
        direct.sort(function (a, b) {
          var ta = /(dowork|doHomeWorkNew)/.test(String(a.getAttribute("href") || "") + String(a.getAttribute("onclick") || "")) ? 0 : 1;
          var tb = /(dowork|doHomeWorkNew)/.test(String(b.getAttribute("href") || "") + String(b.getAttribute("onclick") || "")) ? 0 : 1;
          return ta - tb;
        });
        log("找到作业直达链接，点击进入…");
        clickEl(direct[0]);
        return true;
      }
    } catch (e) {}

    // 策略 4：自动从列表里挑一个「可做的」作业点进去（不依赖历史记录）
    var actions = findActionCandidatesIn(document.body);
    var best = null;
    for (var ai = 0; ai < actions.length; ai++) {
      var a = actions[ai];
      var ac = cardOf(a.el);
      var ct2 = textOf(ac);
      if (!ct2) continue;
      // 已满分的历史作业（或列表里显示 100 分 / 已完成的卡片）不再进入
      if (ctx.justBack && LIST_DONE_RE.test(ct2) && !LIST_TODO_RE.test(ct2)) continue;
      if (ctx.justBack && /(?:^|\D)100\s*分/.test(ct2) && !LIST_TODO_RE.test(ct2)) continue;
      if (ctx.justBack && /待批阅/.test(ct2) && !LIST_TODO_RE.test(ct2)) continue;
      var isRecCard = hasRec && ((wid && (ct2.indexOf(wid) >= 0 || (function () { try { return String(ac.outerHTML || "").slice(0, 500).indexOf(wid) >= 0; } catch (e) { return false; } })())) || (title && ct2.indexOf(title) >= 0));
      if (hasRec && recDone && isRecCard) continue;
      var sc = 0;
      if (hasRec && !recDone && isRecCard) sc += 100;
      if (LIST_TODO_RE.test(ct2)) sc += 40;
      if (LIST_DOING_RE.test(a.text)) sc += 25;
      if (LIST_DONE_RE.test(ct2) && !LIST_TODO_RE.test(ct2) && !/(重做|重新作答|再次作答)/.test(ct2)) sc -= 45;
      if (/待批阅/.test(ct2)) sc -= 15;
      if (/(?:^|\D)100\s*分/.test(ct2) && !LIST_TODO_RE.test(ct2)) sc -= 10;
      if (/查看详情|查看答卷|查看答案|查看解析|查看作业|查看成绩/.test(a.text)) sc += 6;
      else if (/^查看$/.test(a.text)) sc += 2;
      sc -= ai * 0.01;
      if (!best || sc > best.score) best = { action: a, text: ct2, score: sc };
    }
    if (best && best.score > 0) {
      log("选中作业卡片：「" + cleanActionText(best.text).slice(0, 46) + "」→ 点击「" + best.action.text + "」");
      clickEl(best.action.el);
      return true;
    }

    // 策略 5：没有操作按钮，点状态为待做/未提交的标签或所属卡片（跳过已完成作业与旧目标）
    try {
      var statusEls = findStatusCandidates().filter(function (c) {
        var card = cardOf(c.el);
        var ct = textOf(card);
        if (hasRec && recDone && ((wid && ct.indexOf(wid) >= 0) || (title && ct.indexOf(title) >= 0))) return false;
        if (LIST_DONE_RE.test(ct)) return false;
        return true;
      });
      if (statusEls.length) {
        var sEl = statusEls[0].el;
        log("发现状态「" + statusEls[0].text + "」，点击所属作业卡片进入…");
        var tgt = (sEl.closest && sEl.closest("a, [onclick], .btn, button")) || sEl;
        clickEl(tgt);
        return true;
      }
    } catch (e) {}

    // 策略 6：页面只有唯一的结果页链接
    // 从满分作业自动返回后，不点「唯一的详情链接」，否则可能反复点回刚做完的作业。
    if (!ctx.justBack) {
      try {
        var any = Array.prototype.slice.call(document.querySelectorAll("a[href*='selectWorkQuestionYiPiYue'], a[href*='mooc2/work/view']")).filter(function (el) { return isVisible(el) && !inPanel(el); });
        if (any.length === 1) {
          log("点击页面唯一的作业详情链接…");
          clickEl(any[0]);
          return true;
        }
      } catch (e) {}
    }

    return false;
  }

  async function runListPage() {
    // 刚在满分后自动跳回列表：开启自动下一份就继续找未完成作业；
    // 否则保持原来的「停一次，让用户自己选」行为。
    var backFlag = gmGet(BACK_FLAG_KEY, null);
    var justBack = false;
    if (backFlag && Date.now() - backFlag.ts < 25000) {
      justBack = true;
      try { GM_deleteValue(BACK_FLAG_KEY); } catch (e) {}
      if (!cfg.autoNextWork) {
        log("已从满分作业返回作业列表（本份完成，等待你选择下一份）");
        return;
      }
      log("已从满分作业返回作业列表，自动寻找下一份未完成作业…");
    }
    saveListUrl(currentListUrl());

    var rec = loadLastWork();
    var hasRec = !!(rec && rec.workId && Date.now() - rec.ts <= 3 * 3600 * 1000);
    var wid = hasRec ? String(rec.workId) : "";
    var title = hasRec ? String(rec.title || "") : "";
    var st = hasRec ? loadState(wid) : null;
    var recDone = !!(st && st.done);
    var ctx = { hasRec: hasRec, recDone: recDone, wid: wid, title: title, st: st, justBack: justBack };
    if (hasRec) {
      log("作业列表页：目标 workId=" + wid + (title ? "「" + title + "」" : "") + (recDone ? "（已满分，自动找其他待做作业）" : ""));
    } else {
      log("作业列表页：自动寻找可进入的作业…");
    }

    // 列表可能是异步渲染的：最多等 ~12 秒，内容出现就点
    for (var attempt = 0; attempt < 26; attempt++) {
      if (STOP) return;
      try {
        if (tryListAction(ctx)) return;
      } catch (e) {
        try { console.error("[CX-FM] list error", e); } catch (x) {}
      }
      await sleep(450);
    }
    if (recDone) log("作业列表页：已完成的作业不再重做，列表里也没找到其他待做作业");
    else log("作业列表页：没找到可进入的作业（点「📋诊断」把 actionCandidates 发我适配）");
  }

  /* ================================================================== */
  /* 面板 UI                                                              */
  /* ================================================================== */

  var panel = null;
  var logLines = [];
  var STOP = false;
  var RUNNING = false;
  var lastAutoKey = "";
  // 只有顶层窗口或「顶层没有悬浮窗」的 iframe 才能创建面板，避免出现两个悬浮窗
  var panelAllowed = window.top === window;

  function log(msg) {
    var line = new Date().toLocaleTimeString("zh-CN", { hour12: false }) + " " + msg;
    logLines.push(line);
    if (logLines.length > 60) logLines.shift();
    try {
      console.log("[CX-FM]", msg);
      // 跨页面保留最近日志，便于提交跳转后排查
      sessionStorage.setItem("cxfm_last_log", JSON.stringify({ href: location.href, ts: Date.now(), lines: logLines.slice(-30) }));
      // 全流程日志累积（跨导航保留），排查链路时用
      var allLog = [];
      try { allLog = JSON.parse(sessionStorage.getItem("cxfm_log_all") || "[]"); } catch (e2) { allLog = []; }
      allLog.push(line + " @ " + location.pathname);
      if (allLog.length > 160) allLog = allLog.slice(-160);
      sessionStorage.setItem("cxfm_log_all", JSON.stringify(allLog));
    } catch (e) {}
    var el = document.getElementById("cxfm-log");
    if (el) {
      el.textContent = logLines.slice(-9).join("\n");
      el.scrollTop = el.scrollHeight;
    }
  }

  var CSS = `
#cxfm-panel{position:fixed;top:12px;right:12px;width:320px;z-index:2147483646;background:#fff;color:#1f2937;border:1px solid #d6e0ea;border-radius:10px;box-shadow:0 8px 24px rgba(15,23,42,.18);font:12px/1.5 -apple-system,"Microsoft YaHei",sans-serif;overflow:hidden}
#cxfm-panel .hd{display:flex;align-items:center;gap:6px;padding:8px 10px;background:linear-gradient(90deg,#1d4ed8,#3b82f6);color:#fff;font-weight:700;font-size:13px;user-select:none;cursor:move}
#cxfm-panel.dragging{opacity:.92;box-shadow:0 12px 32px rgba(15,23,42,.3)}
#cxfm-panel .hd .v{font-weight:400;opacity:.75;font-size:11px}
#cxfm-panel .hd button{margin-left:auto;background:rgba(255,255,255,.2);border:0;color:#fff;border-radius:6px;padding:2px 8px;cursor:pointer}
#cxfm-panel .bd{padding:8px 10px}
#cxfm-panel .row{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:12px}
#cxfm-panel .badge{background:#eef4ff;color:#1d4ed8;border-radius:999px;padding:1px 8px;font-size:11px}
#cxfm-panel .score{color:#b45309;font-weight:700}
#cxfm-panel .quota{color:#64748b;font-size:11px;margin-left:auto;white-space:nowrap}
#cxfm-log{white-space:pre-wrap;word-break:break-all;background:#0f172a;color:#cbd5e1;border-radius:6px;padding:6px 8px;height:126px;overflow:auto;font-family:Consolas,Menlo,monospace;font-size:11px;line-height:1.45}
#cxfm-panel .btns{display:flex;gap:6px;margin-top:7px;flex-wrap:wrap}
#cxfm-panel button.act{flex:1;min-width:62px;padding:5px 4px;border:1px solid #cbd5e1;background:#f8fafc;color:#1f2937;border-radius:6px;cursor:pointer;font-size:12px}
#cxfm-panel button.act:hover{background:#eff6ff;border-color:#93c5fd}
#cxfm-panel button.primary{background:#2563eb;border-color:#2563eb;color:#fff}
#cxfm-panel button.primary:hover{background:#1d4ed8}
#cxfm-cfg{margin-top:7px;border-top:1px dashed #dbe4ee;padding-top:7px;display:none}
#cxfm-cfg.show{display:block}
#cxfm-cfg label{display:flex;align-items:center;gap:6px;margin:4px 0;font-size:11px;color:#475569}
#cxfm-cfg label span{width:74px;flex:none}
#cxfm-cfg input[type=text],#cxfm-cfg input[type=number]{flex:1;min-width:0;border:1px solid #cbd5e1;border-radius:5px;padding:3px 6px;font-size:11px}
#cxfm-cfg .chk{gap:12px;flex-wrap:wrap}
#cxfm-cfg .chk label{width:auto;margin:0}
#cxfm-panel.min .bd{display:none}
`;
  try {
    if (typeof GM_addStyle === "function") GM_addStyle(CSS);
    else {
      var st = document.createElement("style");
      st.textContent = CSS;
      document.head.appendChild(st);
    }
  } catch (e) {}

  function ensurePanel() {
    if (panelAllowed !== true) return;
    if (panel || document.getElementById("cxfm-panel")) return;
    var wrap = document.createElement("div");
    wrap.id = "cxfm-panel";
    wrap.innerHTML = `
      <div class="hd">📝 超星满分助手 <span class="v">v${VERSION}</span><button id="cxfm-min" title="最小化">—</button></div>
      <div class="bd">
        <div class="row"><span class="badge" id="cxfm-kind">检测中…</span><span class="score" id="cxfm-score"></span><span class="quota" id="cxfm-quota"></span></div>
        <div id="cxfm-log"></div>
        <div class="btns">
          <button class="act primary" id="cxfm-run">▶ 开始</button>
          <button class="act" id="cxfm-stop">⏹ 停止</button>
          <button class="act" id="cxfm-cfg-btn">⚙ 设置</button>
          <button class="act" id="cxfm-diag">📋 诊断</button>
          <button class="act" id="cxfm-wrong">📕 错题本</button>
          <button class="act" id="cxfm-reset">♻ 重置</button>
        </div>
        <div id="cxfm-cfg">
          <label><span>答题服务</span><input type="text" id="cxfm-c-endpoint" /></label>
          <label><span>Token</span><input type="password" id="cxfm-c-token" autocomplete="off" /></label>
          <label><span>满分目标</span><input type="number" id="cxfm-c-target" min="1" max="100" /></label>
          <label><span>最多轮次</span><input type="number" id="cxfm-c-max" min="1" max="12" /></label>
          <label><span>安全间隔ms</span><input type="number" id="cxfm-c-delay" min="50" max="10000" step="50" title="仅在关闭极速批量填充后使用" /></label>
          <div class="chk">
            <label><input type="checkbox" id="cxfm-c-autorun" /> 打开页面自动运行</label>
            <label title="检索完答案后并行覆盖全部题目，失败会自动回退逐题重试"><input type="checkbox" id="cxfm-c-fast" /> ⚡ 极速批量覆盖</label>
            <label><input type="checkbox" id="cxfm-c-autosubmit" /> 自动提交</label>
            <label><input type="checkbox" id="cxfm-c-autoredo" /> 未满分自动重做</label>
            <label><input type="checkbox" id="cxfm-c-fillonly" /> 只填不交</label>
            <label><input type="checkbox" id="cxfm-c-exam" /> 考试自动交卷</label>
            <label><input type="checkbox" id="cxfm-c-partial" /> 有题失败也提交</label>
            <label><input type="checkbox" id="cxfm-c-back" /> 满分后返回作业列表</label>
            <label title="需要同时开启「打开页面自动运行」和「满分后返回作业列表」"><input type="checkbox" id="cxfm-c-next" /> 满分后自动下一份未完成作业</label>
          </div>
          <div class="btns"><button class="act primary" id="cxfm-c-save">保存设置</button><button class="act" id="cxfm-c-test">测试连接</button></div>
        </div>
      </div>`;
    (document.body || document.documentElement).appendChild(wrap);
    panel = wrap;

    document.getElementById("cxfm-min").onclick = function () {
      wrap.classList.toggle("min");
      this.textContent = wrap.classList.contains("min") ? "+" : "—";
    };
    document.getElementById("cxfm-run").onclick = function () {
      STOP = false;
      lastAutoKey = "";
      if (RUNNING) {
        log("正在运行中，请稍候…");
        return;
      }
      var k = effectiveKind();
      if (k === "result") run("result");
      else if (k === "prompt") run("prompt");
      else if (k === "view") run("view");
      else if (k === "list") run("list");
      else if (k === "chapter" || k === "dowork" || k === "exam") run(k, true);
      else log("当前页面不是超星作业/测验/结果/详情页");
    };
    document.getElementById("cxfm-stop").onclick = function () {
      STOP = true;
      log("已发送停止信号");
    };
    document.getElementById("cxfm-cfg-btn").onclick = function () {
      var box = document.getElementById("cxfm-cfg");
      box.classList.toggle("show");
      if (box.classList.contains("show")) fillCfgForm();
    };
    document.getElementById("cxfm-c-save").onclick = saveCfgForm;
    document.getElementById("cxfm-c-test").onclick = testEndpoint;
    document.getElementById("cxfm-diag").onclick = copyDiagnostics;
    document.getElementById("cxfm-wrong").onclick = function () {
      var st = loadState();
      if (!st.wrong || !st.wrong.length) {
        log("当前没有记录到错题（只有结果页显示「我的答案」与「正确答案」不同时才会记录）");
        return;
      }
      var text = st.wrong.map(function (w, i) {
        return (i + 1) + ". " + w.title + "\n   我的答案：" + (w.mine || "未作答") + "\n   正确答案：" + w.correct;
      }).join("\n");
      try {
        if (typeof GM_setClipboard === "function") GM_setClipboard("【错题本】共 " + st.wrong.length + " 道\n" + text, "text");
        else if (navigator.clipboard) navigator.clipboard.writeText(text);
        log("错题本（" + st.wrong.length + " 道）已复制到剪贴板");
      } catch (e) {
        log("复制错题本失败：" + (e && e.message));
      }
      try { console.log("[CX-FM-WRONG]\n" + text); } catch (e) {}
    };
    document.getElementById("cxfm-reset").onclick = function () {
      resetState();
      log("已重置本题的答题进度/正确答案缓存");
    };
    makeDraggable(wrap);
    fillCfgForm();
  }

  /** 悬浮窗拖动：按住标题栏拖动，位置存到 GM 存储，下次打开保持 */
  function makeDraggable(wrap) {
    var hd = wrap.querySelector(".hd");
    if (!hd) return;
    var saved = gmGet(PANEL_POS_KEY, null);
    if (saved && typeof saved.left === "number" && typeof saved.top === "number") {
      wrap.style.left = Math.max(0, Math.min(window.innerWidth - 80, saved.left)) + "px";
      wrap.style.top = Math.max(0, Math.min(window.innerHeight - 40, saved.top)) + "px";
      wrap.style.right = "auto";
    }
    var drag = { on: false, sx: 0, sy: 0, ox: 0, oy: 0, moved: false };
    var start = function (x, y) {
      var r = wrap.getBoundingClientRect();
      drag.on = true; drag.moved = false;
      drag.sx = x; drag.sy = y; drag.ox = r.left; drag.oy = r.top;
      wrap.style.right = "auto";
      wrap.style.left = r.left + "px";
      wrap.style.top = r.top + "px";
      wrap.classList.add("dragging");
    };
    var move = function (x, y) {
      if (!drag.on) return;
      var dx = x - drag.sx, dy = y - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      var maxL = Math.max(0, window.innerWidth - Math.min(wrap.offsetWidth, 80));
      var maxT = Math.max(0, window.innerHeight - 36);
      var l = Math.max(0, Math.min(maxL, drag.ox + dx));
      var t = Math.max(0, Math.min(maxT, drag.oy + dy));
      wrap.style.left = l + "px";
      wrap.style.top = t + "px";
    };
    var end = function () {
      if (!drag.on) return;
      drag.on = false;
      wrap.classList.remove("dragging");
      var r = wrap.getBoundingClientRect();
      gmSet(PANEL_POS_KEY, { left: Math.round(r.left), top: Math.round(r.top) });
    };
    hd.addEventListener("mousedown", function (e) {
      if (e.target && e.target.closest && e.target.closest("button")) return;
      e.preventDefault();
      start(e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", function (e) { if (drag.on) { move(e.clientX, e.clientY); e.preventDefault(); } });
    window.addEventListener("mouseup", end);
    hd.addEventListener("touchstart", function (e) {
      if (e.target && e.target.closest && e.target.closest("button")) return;
      var t = e.touches[0]; if (!t) return;
      start(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      if (!drag.on) return;
      var t = e.touches[0]; if (!t) return;
      move(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener("touchend", end);
    window.addEventListener("resize", function () {
      try {
        var r = wrap.getBoundingClientRect();
        if (r.right > window.innerWidth) wrap.style.left = Math.max(0, window.innerWidth - wrap.offsetWidth) + "px";
        if (r.bottom > window.innerHeight) wrap.style.top = Math.max(0, window.innerHeight - 40) + "px";
      } catch (e) {}
    });
  }

  function fillCfgForm() {
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v; };
    var chk = function (id, v) { var el = document.getElementById(id); if (el) el.checked = !!v; };
    set("cxfm-c-endpoint", cfg.endpoint);
    set("cxfm-c-token", cfg.token);
    set("cxfm-c-target", cfg.targetScore);
    set("cxfm-c-max", cfg.maxAttempts);
    set("cxfm-c-delay", cfg.delayMs);
    chk("cxfm-c-autorun", cfg.autoRun);
    chk("cxfm-c-fast", cfg.fillFast !== false);
    chk("cxfm-c-autosubmit", cfg.autoSubmit);
    chk("cxfm-c-autoredo", cfg.autoRedo);
    chk("cxfm-c-fillonly", cfg.fillOnly);
    chk("cxfm-c-exam", cfg.examAutoSubmit);
    chk("cxfm-c-partial", cfg.allowPartialSubmit);
    chk("cxfm-c-back", cfg.autoBackToList);
    chk("cxfm-c-next", cfg.autoNextWork !== false);
  }

  function saveCfgForm() {
    var val = function (id, d) { var el = document.getElementById(id); return el ? el.value : d; };
    var chk = function (id) { var el = document.getElementById(id); return el ? !!el.checked : false; };
    var oldEp = cfg.endpoint, oldTk = cfg.token;
    cfg.endpoint = String(val("cxfm-c-endpoint", cfg.endpoint)).trim().replace(/\/+$/, "");
    cfg.token = String(val("cxfm-c-token", cfg.token)).trim();
    if (oldEp !== cfg.endpoint || oldTk !== cfg.token) updateQuotaBadge("");
    cfg.targetScore = Math.max(1, Math.min(100, Number(val("cxfm-c-target", 100)) || 100));
    cfg.maxAttempts = Math.max(1, Math.min(12, Number(val("cxfm-c-max", 5)) || 5));
    cfg.delayMs = Math.max(50, Math.min(10000, Number(val("cxfm-c-delay", 180)) || 180));
    cfg.autoRun = chk("cxfm-c-autorun");
    cfg.fillFast = chk("cxfm-c-fast");
    cfg.autoSubmit = chk("cxfm-c-autosubmit");
    cfg.autoRedo = chk("cxfm-c-autoredo");
    cfg.fillOnly = chk("cxfm-c-fillonly");
    cfg.examAutoSubmit = chk("cxfm-c-exam");
    cfg.allowPartialSubmit = chk("cxfm-c-partial");
    cfg.autoBackToList = chk("cxfm-c-back");
    cfg.autoNextWork = chk("cxfm-c-next");
    saveCfg();
    lastAutoKey = "";
    log("设置已保存");
    if (cfg.autoNextWork && !cfg.autoRun) log("提示：自动下一份需要同时开启「打开页面自动运行」");
    if (cfg.autoNextWork && !cfg.autoBackToList) log("提示：自动下一份需要同时开启「满分后返回作业列表」");
  }

  function testEndpoint() {
    var ep = String((document.getElementById("cxfm-c-endpoint") || {}).value || cfg.endpoint).trim().replace(/\/+$/, "");
    var tk = String((document.getElementById("cxfm-c-token") || {}).value || cfg.token).trim();
    if (!ep || !tk) {
      log("请先填写答题服务地址和 Token");
      return;
    }
    log("测试连接 " + ep + " …");
    GM_xmlhttpRequest({
      method: "POST",
      url: ep + "/search",
      headers: { "Content-Type": "application/json", "x-token": tk },
      data: JSON.stringify({ title: "【单选题】1+1等于几？", options: "A. 1\nB. 2\nC. 3", type: "single" }),
      timeout: 60000,
      onload: function (res) {
        updateQuotaFromResponse(res);
        try {
          var j = JSON.parse(res.responseText);
          if (j && j.code === 1 && j.answers && j.answers[0]) log("连接成功，测试题答案：" + j.answers[0].answer);
          else log("连接失败：" + ((j && j.msg) || res.responseText.slice(0, 80)));
        } catch (e) {
          log("连接失败：响应不是 JSON");
        }
      },
      onerror: function () { log("连接失败：网络或跨域错误"); },
      ontimeout: function () { log("连接失败：超时"); },
    });
  }

  function updateKindBadge(kind) {
    var el = document.getElementById("cxfm-kind");
    if (!el) return;
    var names = { chapter: "章节测验页", dowork: "新版作业页", exam: "考试页", result: "结果/详情页", prompt: "成绩结果页", view: "作业详情页", list: "作业列表页", none: "非答题页" };
    el.textContent = names[kind] || kind;
  }
  function updateScoreBadge(t) {
    var el = document.getElementById("cxfm-score");
    if (el) el.textContent = t || "";
  }
  function parseQuotaHeaders(raw) {
    var out = {};
    try {
      String(raw || "").split(/\r?\n/).forEach(function (line) {
        var i = line.indexOf(":");
        if (i < 0) return;
        var k = line.slice(0, i).trim().toLowerCase();
        var v = line.slice(i + 1).trim();
        if (k === "x-token-limit") out.limit = v;
        else if (k === "x-token-used") out.used = v;
        else if (k === "x-token-remaining") out.remaining = v;
      });
    } catch (e) {}
    return out;
  }
  function updateQuotaBadge(text) {
    var el = document.getElementById("cxfm-quota");
    if (el) el.textContent = text || "";
  }
  function updateQuotaFromResponse(res) {
    try {
      var q = parseQuotaHeaders((res && (res.responseHeaders || res.headers)) || "");
      if (!q || (!q.remaining && !q.limit && !q.used)) return;
      var text = "";
      if (q.remaining === "unlimited") text = "额度不限";
      else if (q.remaining != null && q.remaining !== "") {
        text = "额度剩 " + q.remaining + " 次";
        if (q.limit && q.limit !== "unlimited") text += "（共 " + q.limit + "）";
      } else if (q.limit) {
        text = "已用 " + (q.used || "?") + " 次";
      }
      if (text) updateQuotaBadge(text);
    } catch (e) {}
  }

  function copyDiagnostics() {
    var diag = {
      version: VERSION,
      href: location.href,
      pathname: location.pathname,
      kind: detectPage(),
      workId: getWorkId(),
      fillFast: cfg.fillFast !== false,
      autoNextWork: cfg.autoNextWork !== false,
      inIframe: window.top !== window,
      bodyTextHead: String(document.body.innerText || "").slice(0, 400),
      bodyTextTail: String(document.body.innerText || "").slice(-300),
      roots: {},
      buttons: [],
      submitCandidates: [],
      actionCandidates: [],
      scoreGuess: null,
      lastWork: loadLastWork(),
      logTail: [],
      firstRootHtml: "",
    };
    try {
      var sl = JSON.parse(sessionStorage.getItem("cxfm_last_log") || "null");
      if (sl && Array.isArray(sl.lines)) diag.logTail = sl.lines.slice(-25);
      var allL = JSON.parse(sessionStorage.getItem("cxfm_log_all") || "[]");
      if (Array.isArray(allL) && allL.length) diag.logTail = allL.slice(-40);
    } catch (e) {}
    try { diag.scoreGuess = detectScore(); } catch (e) {}
    try {
      diag.submitCandidates = findSubmitCandidates().map(function (el) { return el.tagName + "." + String(el.className || "").slice(0, 30) + ":" + textOf(el).slice(0, 10); });
    } catch (e) {}
    try {
      var acs = findActionCandidatesIn(document.body);
      diag.actionCandidates = acs.slice(0, 12).map(function (c) { return c.el.tagName + "." + String(c.el.className || "").slice(0, 24) + ":" + c.text; });
    } catch (e) {}
    ["chapter", "dowork", "exam"].forEach(function (k) {
      var a = getAdapter(k);
      if (a) {
        try { diag.roots[k] = a.roots().length; } catch (e) {}
      }
    });
    try {
      visibleButtonCandidates("button, a, [role='button'], .jb_btn, .btn, input[type='button'], input[type='submit']").slice(0, 30).forEach(function (el) {
        var t = textOf(el);
        if (t) diag.buttons.push(t.slice(0, 20));
      });
    } catch (e) {}
    try {
      var r = (getAdapter(detectPage()) || { roots: function () { return []; } }).roots()[0] || findResultBlocks()[0];
      if (r) diag.firstRootHtml = r.outerHTML.slice(0, 1800);
    } catch (e) {}
    var text = JSON.stringify(diag, null, 2);
    try {
      if (typeof GM_setClipboard === "function") GM_setClipboard(text, "text");
      else if (navigator.clipboard) navigator.clipboard.writeText(text);
      log("诊断信息已复制到剪贴板，可发给开发者适配页面");
    } catch (e) {
      log("复制失败：" + (e && e.message));
    }
    try { console.log("[CX-FM-DIAG]", text); } catch (e) {}
  }

  /* ================================================================== */
  /* 运行调度                                                             */
  /* ================================================================== */

  async function run(kind, force) {
    if (RUNNING) {
      log("正在运行中…");
      return;
    }
    STOP = false;
    RUNNING = true;
    var startKind = effectiveKind();
    try {
      if (kind === "result") await runResultPage();
      else if (kind === "prompt") await runPromptPage();
      else if (kind === "view") await runViewPage();
      else if (kind === "list") await runListPage();
      else await runWorkPage(kind, force);
    } catch (e) {
      log("运行出错：" + ((e && e.message) || e));
      try { console.error(e); } catch (x) {}
    } finally {
      RUNNING = false;
      try {
        // 运行期间页面若已切换（SPA 路由），不要吞掉新页面的自动运行
        lastAutoKey = effectiveKind() === startKind ? currentAutoKey() : "__kind_changed__";
      } catch (e) {}
      updateKindBadge(effectiveKind());
    }
  }

  function looksLikeListFallback() {
    if (detectPage() !== "none") return false;
    try {
      var rec = loadLastWork();
      if (!rec || !rec.title || Date.now() - rec.ts > 3 * 3600 * 1000) return false;
      if (!/\/mycourse\/stu$/.test(location.pathname)) return false;
      var t = String(document.body.innerText || "");
      if (t.indexOf(rec.title) < 0) return false;
      if (document.querySelectorAll(".TiMu, .questionLi").length) return false;
      return /(查看详情|查看答卷|查看答案|重做|继续作答|开始作答|再次作答|查看)/.test(t);
    } catch (e) {
      return false;
    }
  }

  function effectiveKind() {
    var k = detectPage();
    if (k === "none" && looksLikeListFallback()) return "list";
    return k;
  }

  function currentAutoKey() {
    var k = effectiveKind();
    if (k === "list") {
      var rec = loadLastWork();
      return "list|" + location.pathname + location.search + "|" + (rec ? rec.workId + "|" + rec.ts : "");
    }
    var st = loadState();
    return k + "|" + location.pathname + location.search + "|" + st.attempt;
  }

  function resultLooksReady() {
    try {
      if (document.body.innerText && /正确答案|参考答案|标准答案|得分|成绩/.test(document.body.innerText)) return true;
      if (findResultBlocks().length) return true;
      if (detectScore() !== null) return true;
    } catch (e) {}
    return false;
  }
  function workLooksReady(kind) {
    var a = getAdapter(kind);
    if (!a) return false;
    try { return a.roots().length > 0; } catch (e) { return false; }
  }

  function tick() {
    try {
      if (!document.body) return;
      var kind = effectiveKind();
      if (kind !== "none") ensurePanel();
      updateKindBadge(kind);
      if (kind === "none") return;
      if (RUNNING || !cfg.autoRun) return;

      var state = loadState();
      var autoKey = currentAutoKey();
      if (autoKey === lastAutoKey) return;

      if (kind === "result") {
        if (resultLooksReady()) {
          lastAutoKey = autoKey;
          run("result");
        }
      } else if (kind === "prompt" || kind === "view") {
        if (resultLooksReady()) {
          lastAutoKey = autoKey;
          run(kind);
        }
      } else if (kind === "list") {
        lastAutoKey = autoKey;
        run("list");
      } else if (kind === "chapter" || kind === "dowork") {
        if (workLooksReady(kind)) {
          lastAutoKey = autoKey;
          run(kind, false);
        }
      } else if (kind === "exam") {
        if (cfg.examAutoSubmit && cfg.autoSubmit && workLooksReady(kind)) {
          lastAutoKey = autoKey;
          run("exam", false);
        }
      }
    } catch (e) {
      try { console.error("[CX-FM] tick error", e); } catch (x) {}
    }
  }

  // 页面若用原生 alert/confirm，会卡住脚本定时器：记录日志并自动放行确认框
  try {
    var UW = (typeof unsafeWindow !== "undefined" && unsafeWindow) || window;
    if (!UW.__cxfmPatched) {
      UW.__cxfmPatched = true;
      UW.alert = function (msg) {
        try { log("页面弹窗：" + String(msg || "").slice(0, 100)); } catch (e) {}
      };
      UW.confirm = function (msg) {
        try { log("页面确认框已自动确定：" + String(msg || "").slice(0, 80)); } catch (e) {}
        return true;
      };
    }
  } catch (e) {}

  /* ---- 只有一个悬浮窗：顶层 frame 持面板；iframe 问顶层要不要显示，顶层有面板时 iframe 静默 ---- */
  function resolvePanelDecision() {
    try {
      if (panelAllowed === true && effectiveKind() !== "none") ensurePanel();
    } catch (e) {}
  }

  if (window.top !== window) {
    var __cxfmMsgId = "cxfm-" + Math.random().toString(36).slice(2) + "-" + Date.now();
    panelAllowed = null;
    var __cxfmOnMsg = function (ev) {
      var d = ev && ev.data;
      if (d && d.__cxfm === "top-panel" && d.id === __cxfmMsgId) {
        panelAllowed = !d.has;
        try { window.removeEventListener("message", __cxfmOnMsg); } catch (e) {}
        resolvePanelDecision();
      }
    };
    try { window.addEventListener("message", __cxfmOnMsg); } catch (e) {}
    try {
      window.top.postMessage({ __cxfm: "who-has-panel", id: __cxfmMsgId }, "*");
    } catch (e) {
      panelAllowed = true;
      resolvePanelDecision();
    }
    setTimeout(function () {
      if (panelAllowed === null) {
        // 顶层没回应（可能非同源且不合作）：自己显示面板，保证功能可用
        panelAllowed = true;
        try { window.removeEventListener("message", __cxfmOnMsg); } catch (e) {}
        resolvePanelDecision();
      }
    }, 450);
  } else {
    window.addEventListener("message", function (ev) {
      var d = ev && ev.data;
      if (!d || d.__cxfm !== "who-has-panel") return;
      var has = false;
      try {
        has = effectiveKind() !== "none" || !!document.getElementById("cxfm-panel");
      } catch (e) {}
      try {
        var src = ev.source || window;
        src.postMessage({ __cxfm: "top-panel", id: d.id, has: has }, "*");
      } catch (e) {}
    });
  }

  tick();
  setInterval(tick, 1000);
})();
