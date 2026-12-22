# 智慧职教 SPOC 题库助手

[![Validate](https://github.com/Wangxiaolu0716/icve-bank-helper/actions/workflows/validate.yml/badge.svg)](https://github.com/Wangxiaolu0716/icve-bank-helper/actions/workflows/validate.yml)

作者：[@超级宅王小路](https://github.com/Wangxiaolu0716)

用于智慧职教 `zjy2.icve.com.cn` 学习空间的 Edge / ScriptCat 用户脚本，内置《工业互联网导论》复习题与作业题，去重后共 **444 题**。

## 更新记录

- **v1.2.0**：仓库加入用户脚本模板、用户脚本/Excel/CSV 构建脚本、校验脚本与 GitHub Actions；面板新增「清空附加」按钮。
- **v1.1.2**：浏览器本地附加题库里与内置题库题干相同、答案相同的重复条目，在合并时自动忽略，不再重复计数；同时修正 TR_ 系列作业的名称识别。
- 题库由 400 道复习题（去重）+ 本次新增 **44 道作业题**组成，共 **444 题**。
- 作业列表 **20 份作业已全部覆盖**：复习题1/2、模块二～模块七作业1（客观题）、TR_1～TR_6、第1～第6次作业（共用）；其中第1次作业通过已有作答记录补入了 16 道客观题（1 道问答题未收）。
- 第1次作业的 16 道客观题均已包含在题库已有题目中，因此题库总数仍为 444。
- 简答题/问答题等主观题未收录，本次共跳过 5 道问答题。
- 同一题干在不同作业中平台答案不一致时，题库会保留一个主答案，并记录 **按作业区分的答案版本**（当前 27 道题、45 个版本）。脚本作答时会按当前作业 ID 优先匹配对应版本。
- 题库按题干文字精确去重；平台题干有错别字或改写时保留独立条目，保证作答时能匹配到。

## 功能

- **诊断页面**：识别作答页 / 详情页，显示题目数与题库匹配数。
- **一键作答**：按题库自动填涂，只填不交。
- **乱序自适应**：优先按平台题目 ID、其次按题干文字匹配；答案按**正确选项文字**匹配当前选项，不依赖 A/B/C/D 顺序。
- **按作业匹配答案版本**：同一题干在个别作业中答案不同时，自动选择当前作业对应的答案版本。
- **抓取答案**：提交后进入详情页，自动抓取官方正确答案并合并进本地题库。
- **题库管理**：导入 / 导出 JSON，支持继续补充新作业。
- **清空附加**：清空浏览器里保存的附加题库；内置题库不受影响。

## 安装

在线安装页：**https://cjzwxl.me/icve-bank-helper/**

1. 在 Edge 扩展商店安装 **ScriptCat**（脚本猫）。
2. 打开用户脚本地址：

   https://raw.githubusercontent.com/Wangxiaolu0716/icve-bank-helper/main/icve_userscript.user.js

   ScriptCat 会自动弹出安装页，点右上角 **安装**。
3. 打开智慧职教学习空间（`https://zjy2.icve.com.cn/study/`），页面右上角会出现「智慧职教题库助手」面板。

已安装旧版的用户，请在 ScriptCat 里检查更新，或重新打开安装页安装一次。

## 使用

- **作答页**：面板显示匹配情况，点 **一键作答** 自动填涂；需要提交时点 **提交** 并确认。
- **详情页**：自动抓取官方答案；也可手动点 **抓取答案**。
- **诊断**：复制当前页面诊断 JSON。
- **导出 / 导入题库**：JSON 格式。

脚本已写入 `@updateURL` / `@downloadURL`，后续版本更新后由 ScriptCat 自动检测。

## 文件

| 文件 | 说明 |
|---|---|
| `icve_userscript.user.js` | 用户脚本 v1.2.0（内置 444 题题库与答案版本） |
| `icve_bank.xlsx` | Excel：全部去重 444 题、新增作业题 44 题、复习题原卷、来源统计、答案版本 |
| `icve_bank.json` | 去重题库 JSON（含 `variants` 按作业答案版本） |
| `icve_bank.csv` | 去重题库 CSV（444 题） |

## 重建 / 校验（维护）

`icve_bank.json` 是题库数据源；修改后可以直接重建发布文件：

```bash
# 1. 重建用户脚本
node src/build_userscript.js

# 2. 重建 Excel / CSV（需要 xlsxwriter）
python -m pip install -r requirements-dev.txt
python src/build_release_files.py

# 3. 校验题库、CSV、xlsx 与内置题库
python src/validate_bank.py
node --check icve_userscript.user.js
```

- `src/icve_userscript.template.js`：用户脚本模板（`__BANK_JSON__` 占位符）
- `src/build_userscript.js`：把 `icve_bank.json` 嵌入模板，生成 `icve_userscript.user.js`
- `src/build_release_files.py`：生成 `icve_bank.xlsx` 与 `icve_bank.csv`
- `src/validate_bank.py`：检查题库结构、答案版本、CSV、xlsx 和内置题库是否同步
- `src/data/official_review_408.json`：官方复习题1/2 原始 408 题，用于 Excel 中的复习题原卷工作表
- `.github/workflows/validate.yml`：每次 push / PR 自动检查脚本语法、重建同步和题库完整性

## 数据说明

- 复习题1/2 以官方 Word 为准，408/408 答案一致；作业题答案取自平台详情页的实际作答记录。
- 部分“共用”作业的判断题平台答案与复习题/TR 题集相反（例如整组标为“错误”）；这类差异保留在答案版本中，不会覆盖主答案。
- 浏览器本地附加题库里与内置题答案相同的重复条目会在合并时自动忽略；答案不同的用户条目会保留。
- 脚本不包含账号密码或 Cookie，只匹配 `https://zjy2.icve.com.cn/study/*`；每个人使用自己的智慧职教登录状态。
