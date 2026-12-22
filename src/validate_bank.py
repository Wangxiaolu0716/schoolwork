#!/usr/bin/env python3
"""Validate the built question bank and its generated userscript/CSV.

Run from anywhere:
    python src/validate_bank.py
"""

import csv
import json
import re
import sys
import unicodedata
import zipfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
errors = []


def fail(message):
    errors.append(message)


def norm_text(value):
    text = unicodedata.normalize("NFKC", str(value or ""))
    text = text.replace("\u00a0", " ").replace("\u200b", "")
    text = re.sub(r"\s+", "", text).lower()
    return re.sub(r"[，。、；：？！,.;:?!'\"“”‘’（）()【】\[\]《》<>—\-_／\\/]", "", text)


def load_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"))
    except Exception as exc:  # noqa: BLE001
        fail(f"无法读取 {path.name}: {exc}")
        return None


bank_path = ROOT / "icve_bank.json"
bank = load_json(bank_path)
if not isinstance(bank, dict):
    print("FAIL: icve_bank.json missing or invalid")
    sys.exit(1)

meta = bank.get("meta") or {}
questions = bank.get("questions")
if not isinstance(questions, list) or not questions:
    fail("icve_bank.json 缺少 questions 数组")

questions = questions if isinstance(questions, list) else []

if meta.get("total") != len(questions):
    fail(f"meta.total={meta.get('total')} != 实际 {len(questions)}")

official_unique = meta.get("officialUnique", 0)
new_unique = meta.get("newUniqueFromAssignments", 0)
if official_unique + new_unique != len(questions):
    fail(f"officialUnique+newUniqueFromAssignments 与 total 不一致: {official_unique}+{new_unique} != {len(questions)}")

actual_new_unique = sum(1 for q in questions if q.get("sourceKey") not in ("r1", "r2"))
if actual_new_unique != new_unique:
    fail(f"sourceKey 统计的作业新增题={actual_new_unique} != meta={new_unique}")

stem_keys = [q.get("stemKey") for q in questions if q.get("stemKey")]
if len(stem_keys) != len(questions):
    fail("存在空 stemKey")
duplicates = [k for k, n in Counter(stem_keys).items() if n > 1]
if duplicates:
    fail(f"题干未精确去重，有 {len(duplicates)} 个重复 stemKey")

variant_count = 0
variant_entries = 0
allowed_types = {"单选题", "多选题", "判断题"}

for idx, q in enumerate(questions, 1):
    where = f"第{idx}条({q.get('source', '?')} #{q.get('no', '?')})"
    if not str(q.get("stem") or "").strip():
        fail(f"{where}: stem 为空")
    if not str(q.get("stemKey") or "").strip():
        fail(f"{where}: stemKey 为空")
    if q.get("type") not in allowed_types:
        fail(f"{where}: 题型不在客观题范围内: {q.get('type')!r}")

    options = q.get("options") or []
    if not isinstance(options, list) or len(options) < 2:
        fail(f"{where}: options 少于 2 项")
        options = []
    keys = [str(o.get("key", "")) for o in options]
    if len(keys) != len(set(keys)):
        fail(f"{where}: 选项 key 重复")
    option_norms = set()
    for opt in options:
        text_norm = norm_text(opt.get("text"))
        if not text_norm:
            fail(f"{where}: 存在空选项文本")
        option_norms.add(text_norm)

    texts = q.get("answerTexts") or []
    if not isinstance(texts, list) or not texts:
        fail(f"{where}: answerTexts 为空")
    else:
        for wanted in texts:
            wanted_norm = norm_text(wanted)
            if not wanted_norm:
                fail(f"{where}: 空 answerText")
                continue
            if option_norms and not any(wanted_norm == o or wanted_norm in o or o in wanted_norm for o in option_norms):
                fail(f"{where}: answerText 匹配不到选项: {wanted!r}")

    answer = str(q.get("answer") or "")
    if answer and not set(answer) <= set(keys):
        fail(f"{where}: answer 字母与选项 key 不一致: {answer!r}")

    variants = q.get("variants") or []
    if not isinstance(variants, list):
        fail(f"{where}: variants 不是数组")
        variants = []
    if variants:
        variant_entries += 1
        seen_variant_ids = set()
        for vi, variant in enumerate(variants, 1):
            variant_count += 1
            vid = str(variant.get("id") or "")
            vexam = str(variant.get("examId") or "")
            if not vid:
                fail(f"{where} 版本{vi}: 缺 id")
            if not vexam:
                fail(f"{where} 版本{vi}: 缺 examId")
            if (vid, vexam) in seen_variant_ids:
                fail(f"{where} 版本{vi}: id/examId 重复")
            seen_variant_ids.add((vid, vexam))
            if not str(variant.get("answerTexts") or ""):
                fail(f"{where} 版本{vi}: answerTexts 为空")
            if variant.get("fallback") is not None and not isinstance(variant.get("fallback"), bool):
                fail(f"{where} 版本{vi}: fallback 不是布尔值")
            vopts = variant.get("options") or []
            vkeys = [str(o.get("key", "")) for o in vopts]
            vans = str(variant.get("answer") or "")
            if vans and not set(vans) <= set(vkeys):
                fail(f"{where} 版本{vi}: answer 字母与选项 key 不一致")

if meta.get("variants") != variant_count:
    fail(f"meta.variants={meta.get('variants')} != 实际 {variant_count}")
if meta.get("variantEntries") != variant_entries:
    fail(f"meta.variantEntries={meta.get('variantEntries')} != 实际 {variant_entries}")

# User-facing CSV must stay row-aligned with the JSON bank.
csv_path = ROOT / "icve_bank.csv"
if csv_path.exists():
    try:
        with csv_path.open(encoding="utf-8-sig", newline="") as f:
            rows = list(csv.reader(f))
        if len(rows) != len(questions) + 1:
            fail(f"icve_bank.csv 行数={len(rows)}，期望 {len(questions) + 1}")
        if rows and len(rows[0]) != 19:
            fail(f"icve_bank.csv 列数={len(rows[0])}，期望 19")
    except Exception as exc:  # noqa: BLE001
        fail(f"icve_bank.csv 无法读取: {exc}")
else:
    fail("缺少 icve_bank.csv")

# The workbook is optional to open here; at minimum it must be a readable zip.
xlsx_path = ROOT / "icve_bank.xlsx"
if xlsx_path.exists():
    try:
        with zipfile.ZipFile(xlsx_path) as zf:
            if "xl/workbook.xml" not in zf.namelist():
                fail("icve_bank.xlsx 缺少 workbook.xml")
    except Exception as exc:  # noqa: BLE001
        fail(f"icve_bank.xlsx 不是有效的工作簿: {exc}")
else:
    fail("缺少 icve_bank.xlsx")

# Check the built userscript, its embedded bank, and template version.
script_path = ROOT / "icve_userscript.user.js"
if script_path.exists():
    script = script_path.read_text(encoding="utf-8")
    version_meta = re.search(r"^//\s*@version\s+(\S+)", script, re.M)
    version_code = re.search(r"const VERSION = '([^']+)'", script)
    if not version_meta or not version_code:
        fail("用户脚本缺少 @version 或 VERSION")
    elif version_meta.group(1) != version_code.group(1):
        fail(f"用户脚本 metadata 版本 {version_meta.group(1)} != VERSION {version_code.group(1)}")

    template_path = ROOT / "src" / "icve_userscript.template.js"
    if template_path.exists():
        template = template_path.read_text(encoding="utf-8")
        template_version = re.search(r"^//\s*@version\s+(\S+)", template, re.M)
        if version_meta and template_version and version_meta.group(1) != template_version.group(1):
            fail(f"用户脚本 @version {version_meta.group(1)} != 模板 @version {template_version.group(1)}")
        if "__BANK_JSON__" not in template:
            fail("模板缺少 __BANK_JSON__ 占位符")
    else:
        fail("缺少 src/icve_userscript.template.js")

    token = "const BUILTIN_BANK = "
    start = script.find(token)
    if start < 0:
        fail("用户脚本里找不到 BUILTIN_BANK")
    else:
        start += len(token)
        end = script.find(";\n", start)
        if end < 0:
            fail("无法定位 BUILTIN_BANK 结尾")
        else:
            try:
                built = json.loads(script[start:end])
                if len(built) != len(questions):
                    fail(f"内置题库={len(built)}，JSON题库={len(questions)}")
                bank_pairs = Counter((str(q.get("id", "")), q.get("stemKey", "")) for q in questions)
                built_pairs = Counter((str(q.get("id", "")), q.get("stemKey", "")) for q in built)
                if bank_pairs != built_pairs:
                    fail("内置题库的题目 ID / stemKey 与 icve_bank.json 不一致")
                built_variants = sum(len(q.get("variants") or []) for q in built)
                if built_variants != variant_count:
                    fail(f"内置题库 variants={built_variants}，期望 {variant_count}")
            except Exception as exc:  # noqa: BLE001
                fail(f"BUILTIN_BANK 不是合法 JSON: {exc}")
else:
    fail("缺少 icve_userscript.user.js")

# The original 408-question Word review export is kept for the Excel review sheets.
official_path = ROOT / "src" / "data" / "official_review_408.json"
if official_path.exists():
    official = load_json(official_path)
    official_questions = (official or {}).get("questions") or []
    if len(official_questions) != 408:
        fail(f"official_review_408.json 题数={len(official_questions)}，期望 408")
    counts = Counter(q.get("sourceKey") for q in official_questions)
    if counts.get("r1") != 211 or counts.get("r2") != 197:
        fail(f"official_review_408.json 分题集数量异常: {dict(counts)}")
else:
    fail("缺少 src/data/official_review_408.json")

if errors:
    print(f"FAIL: {len(errors)} error(s)")
    for message in errors[:80]:
        print(" -", message)
    if len(errors) > 80:
        print(f" ... and {len(errors) - 80} more")
    sys.exit(1)

print(
    "OK: "
    f"{len(questions)} questions, "
    f"{variant_entries} entries with variants, "
    f"{variant_count} variants, "
    f"{meta.get('sources') and len(meta.get('sources'))} assignment sources"
)
