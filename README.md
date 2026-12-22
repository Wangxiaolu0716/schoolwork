# 智慧职教 SPOC 题库助手

作者：[@超级宅王小路](https://github.com/Wangxiaolu0716)

用于智慧职教 `zjy2.icve.com.cn` 学习空间的 Edge / ScriptCat 用户脚本，内置《工业互联网导论》复习题题库。

## 功能

- **诊断页面**：识别作答页 / 详情页，显示题目数与题库匹配数。
- **一键作答**：按题库自动填涂，只填不交。
- **乱序自适应**：优先按平台题目 ID、其次按题干文字匹配；答案按**正确选项文字**匹配当前选项，不依赖 A/B/C/D 顺序。
- **抓取答案**：提交后进入详情页，自动抓取官方正确答案并合并进本地题库。
- **题库管理**：导入 / 导出 JSON，支持继续补充新作业。
- **内置题库**：408 题（去重后 400 题），以官方《复习题1》《复习题2》Word 文档校对，408/408 答案一致。

## 安装

在线安装页：**https://cjzwxl.me/icve-bank-helper/**

1. 在 Edge 扩展商店安装 **ScriptCat**（脚本猫）。
2. 打开用户脚本地址：

   https://raw.githubusercontent.com/Wangxiaolu0716/icve-bank-helper/main/icve_userscript.user.js

   ScriptCat 会自动弹出安装页，点右上角 **安装**。
3. 打开智慧职教学习空间（`https://zjy2.icve.com.cn/study/`），页面右上角会出现「智慧职教题库助手」面板。

也可以在 ScriptCat 管理面板中导入本仓库的 `icve_userscript.user.js`。

## 使用

- **作答页**：面板显示匹配情况，点 **一键作答** 自动填涂；需要提交时点 **提交** 并确认。
- **详情页**：自动抓取官方答案；也可手动点 **抓取答案**。
- **诊断**：复制当前页面诊断 JSON。
- **导出 / 导入题库**：JSON 格式。

脚本已写入 `@updateURL` / `@downloadURL`，后续版本更新后由 ScriptCat 自动检测。

## 文件

| 文件 | 说明 |
|---|---|
| `icve_userscript.user.js` | 用户脚本（内置 408 题题库） |
| `icve_bank.xlsx` | Excel 题库（全量 408 / 去重 400 / 分题集 / 统计） |
| `icve_bank_400.json` | 去重题库 JSON |
| `icve_bank_408.json` | 全量题库 JSON（含平台题目 ID） |
| `icve_bank_400.csv` | 去重题库 CSV |
| `icve_bank_408.csv` | 全量题库 CSV |

## 说明

- 脚本不包含账号密码或 Cookie，只匹配 `https://zjy2.icve.com.cn/study/*`。
- 每个人使用自己的智慧职教登录状态。
- 题目乱序、选项乱序均不影响文字匹配作答。
