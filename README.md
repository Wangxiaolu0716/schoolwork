# 宇宙超级无敌答题助手

[![Validate](https://github.com/Wangxiaolu0716/schoolwork/actions/workflows/validate.yml/badge.svg)](https://github.com/Wangxiaolu0716/schoolwork/actions/workflows/validate.yml)

作者：[@超级宅王小路](https://github.com/Wangxiaolu0716)

本仓库提供两个用户脚本：

- **宇宙超级无敌答题助手（推荐）**：`ocs_enhanced.user.js`，以 [OCS 网课助手](https://github.com/ocsjs/ocsjs) 5.11.0（MIT）为底包，加入《工业互联网导论》444 题题库助手和超星学习通 DS4.1 满分助手。
- **轻量版**：`icve_userscript.user.js`，只负责智慧职教 `zjy2.icve.com.cn` 的 444 题题库助手。

两个版本里的智慧职教题库相同，均内置《工业互联网导论》复习题与作业题，去重后共 **444 题**。

## 宇宙超级无敌答题助手（v5.13.0）

`ocs_enhanced.user.js` 以 OCS 5.11.0 为底包，特点：

- **完整保留 OCS 5.11.0 主体功能**：支持超星学习通、智慧树、职教云、智慧职教、中国大学 MOOC 等 OCS 支持的平台。
- **加入智慧职教 SPOC 题库助手（v1.2.1）**：444 题、自适应题目与选项乱序、按作业答案版本匹配、抓详情页答案、导入导出题库。
- **加入超星作业满分助手（DS4.1，v0.3.0）**：调用答题服务作答 → 自动提交 → 读取分数 → 未满分抓错题/正确答案并重做，循环直到满分；考试默认只填不交。
- **⚡ 极速批量覆盖**：答案全部检索完成后并行覆盖所有题目，通常 1 秒左右完成（实际取决于题量和页面响应）；失败自动回退逐题安全重试。默认开启，可在设置里切换为逐题安全模式。
- **自动连续下一份**：满分自动返回作业列表后，自动点进下一份未完成作业并继续作答；需要同时开启「打开页面自动运行」与「满分后返回作业列表」。默认开启，可在设置里关闭。
- **可选 Token 配额网关**：仓库附带零依赖 Node.js 网关，可给不同人发放带使用次数/有效期的 Token；插件可作为网关客户端使用，并显示剩余额度。
- **冲突保护**：只让对应模块在各自站点运行；未填写答题服务时不会自动作答或提交；超星模块的学习通域名保护避免污染其他 OCS 支持站点。

### 安装宇宙超级无敌答题助手

在 Edge 中安装 ScriptCat 后，打开：

https://raw.githubusercontent.com/Wangxiaolu0716/schoolwork/main/ocs_enhanced.user.js

ScriptCat 自动弹出安装页，点右上角 **安装** 即可。安装页也提供按钮：**https://cjzwxl.me/schoolwork/**。

### 使用注意

1. **先禁用旧脚本**：如果 ScriptCat 里还装着旧 OCS、旧的「超星作业满分助手」或旧的 `icve` 题库助手，安装新脚本后请禁用/删除它们，避免两个面板、重复作答或重复提交。
2. **超星满分助手需要配置答题服务**：打开超星页面后，在「超星满分助手」面板点 **⚙ 设置**，填写你自己的 **答题服务** 地址和 **Token**，再保存。原 4.1 脚本里硬编码的服务地址与 Token 没有写入公开仓库；未填写时自动作答和自动提交会被阻止。
3. **不要同时开两个自动答题**：OCS 自身的「自动答题」和超星满分助手都可能自动填答/提交，建议只启用其中一个。
4. **来源说明**：本脚本包含 OCS 5.11.0（MIT，Copyright (c) 2022 enncy）。原始许可证与来源见 [`vendor/ocs/LICENSE`](vendor/ocs/LICENSE) 和 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。
5. **极速模式**：默认开启；在设置里取消「⚡ 极速批量覆盖」即可切回逐题安全填充。极速模式下某题填涂未生效会自动回退安全重试。
6. **自动连续**：默认开启；需同时开启「打开页面自动运行」和「满分后返回作业列表」。在设置里取消「满分后自动下一份未完成作业」即可停止连续做下一份。

### Token 次数限制（可选网关）

答题服务的 Token 本来就有；次数上限只能在服务端或网关执行，客户端检查可以被改脚本绕过。

仓库提供 [`server/token-gateway/`](server/token-gateway/README.md)：

- 部署后把超星面板的 **答题服务** 改成网关地址，**Token** 换成网关发行的 `ocg_...`；
- 原有答题服务的 Token 只放在网关环境变量 `UPSTREAM_TOKEN` 中，不写入客户端；
- 支持每 Token 的总次数限制、有效期、停用/启用，管理员用 `ADMIN_TOKEN` 管理；
- 网关响应会带上 `X-Token-Limit` / `X-Token-Used` / `X-Token-Remaining`，插件右上角显示「额度剩 N 次（共 M）」；
- 不部署网关时，插件继续直接使用原有答题服务，不受影响。

部署步骤、发行 Token、接口与安全注意事项见 [`server/token-gateway/README.md`](server/token-gateway/README.md)。

## 更新记录

- **5.13.0**：超星满分助手升级到 v0.3.0，新增 ⚡ 极速批量覆盖（默认开启、失败自动回退安全重试）和满分后自动进入下一份未完成作业；新增设置开关与诊断字段；新增可选 Token 网关（按 Token 限制次数/有效期/停用）及面板额度显示。
- **5.12.1**：仓库更名为 `schoolwork`，安装页缩短为 **https://cjzwxl.me/schoolwork/**；同步更新所有脚本的更新/下载/仓库链接，轻量版升至 v1.2.1。
- **5.12.0**：将版本号改为合法的三段式 semver（修复 5.11.0.2 的四段式版本提示）；正式更名为「宇宙超级无敌答题助手」，同步更新脚本名、OCS 面板标题、README 与安装页。首版包含 OCS 5.11.0、444 题智慧职教题库、超星 DS4.1 满分助手及配置保护。
- **v1.2.0**：仓库加入用户脚本模板、用户脚本/Excel/CSV 构建脚本、校验脚本与 GitHub Actions；面板新增「清空附加」按钮。
- **v1.1.2**：浏览器本地附加题库里与内置题库题干相同、答案相同的重复条目，在合并时自动忽略，不再重复计数；同时修正 TR_ 系列作业的名称识别。
- 题库由 400 道复习题（去重）+ 本次新增 **44 道作业题**组成，共 **444 题**。
- 作业列表 **20 份作业已全部覆盖**：复习题1/2、模块二～模块七作业1（客观题）、TR_1～TR_6、第1～第6次作业（共用）；其中第1次作业通过已有作答记录补入了 16 道客观题（1 道问答题未收）。
- 第1次作业的 16 道客观题均已包含在题库已有题目中，因此题库总数仍为 444。
- 简答题/问答题等主观题未收录，本次共跳过 5 道问答题。
- 同一题干在不同作业中平台答案不一致时，题库会保留一个主答案，并记录 **按作业区分的答案版本**（当前 27 道题、45 个版本）。脚本作答时会按当前作业 ID 优先匹配对应版本。
- 题库按题干文字精确去重；平台题干有错别字或改写时保留独立条目，保证作答时能匹配到。

## 智慧职教题库功能

- **诊断页面**：识别作答页 / 详情页，显示题目数与题库匹配数。
- **一键作答**：按题库自动填涂，只填不交。
- **乱序自适应**：优先按平台题目 ID、其次按题干文字匹配；答案按**正确选项文字**匹配当前选项，不依赖 A/B/C/D 顺序。
- **按作业匹配答案版本**：同一题干在个别作业中答案不同时，自动选择当前作业对应的答案版本。
- **抓取答案**：提交后进入详情页，自动抓取官方正确答案并合并进本地题库。
- **题库管理**：导入 / 导出 JSON，支持继续补充新作业。
- **清空附加**：清空浏览器里保存的附加题库；内置题库不受影响。

## 安装轻量版

在线安装页：**https://cjzwxl.me/schoolwork/**

1. 在 Edge 扩展商店安装 **ScriptCat**（脚本猫）。
2. 打开用户脚本地址：

   https://raw.githubusercontent.com/Wangxiaolu0716/schoolwork/main/icve_userscript.user.js

   ScriptCat 会自动弹出安装页，点右上角 **安装**。
3. 打开智慧职教学习空间（`https://zjy2.icve.com.cn/study/`），页面右上角会出现「智慧职教题库助手」面板。

已安装旧版的用户，请在 ScriptCat 里检查更新，或重新打开安装页安装一次。

## 轻量版使用

- **作答页**：面板显示匹配情况，点 **一键作答** 自动填涂；需要提交时点 **提交** 并确认。
- **详情页**：自动抓取官方答案；也可手动点 **抓取答案**。
- **诊断**：复制当前页面诊断 JSON。
- **导出 / 导入题库**：JSON 格式。

脚本已写入 `@updateURL` / `@downloadURL`，后续版本更新后由 ScriptCat 自动检测。

## 文件

| 文件 | 说明 |
|---|---|
| `ocs_enhanced.user.js` | 宇宙超级无敌答题助手（OCS 5.11.0 融合版；444 题题库 + 超星 DS4.1 满分助手），推荐 |
| `icve_userscript.user.js` | 轻量版 v1.2.1（仅智慧职教 444 题题库助手） |
| `icve_bank.xlsx` | Excel：全部去重 444 题、新增作业题 44 题、复习题原卷、来源统计、答案版本 |
| `icve_bank.json` | 去重题库 JSON（含 `variants` 按作业答案版本） |
| `icve_bank.csv` | 去重题库 CSV（444 题） |
| `vendor/ocs/ocs.user.js` | OCS 5.11.0 官方发布脚本快照（MIT，保留原许可证） |
| `plugins/cx_fullmark.user.js` | 适配后的超星满分助手模块（已去敏、加保护） |
| `server/token-gateway/` | 可选 Token 网关（Node.js，无第三方依赖；带次数/有效期限制与自检脚本） |

## 重建 / 校验（维护）

`icve_bank.json` 是题库数据源；修改后可以直接重建发布文件：

```bash
# 1. 重建轻量版与宇宙超级无敌答题助手
node src/build_userscript.js
node src/build_combined.js

# 2. 重建 Excel / CSV（需要 xlsxwriter）
python -m pip install -r requirements-dev.txt
python src/build_release_files.py

# 3. 校验题库、CSV、xlsx 与两个用户脚本
python src/validate_bank.py
node src/validate_combined.js
node --check icve_userscript.user.js
node --check ocs_enhanced.user.js
node --check server/token-gateway/server.js
node server/token-gateway/smoke-test.js
```

- `src/icve_userscript.template.js`：轻量版用户脚本模板（`__BANK_JSON__` 占位符）
- `src/build_userscript.js`：把 `icve_bank.json` 嵌入模板，生成 `icve_userscript.user.js`
- `src/build_combined.js`：读取 OCS 发布脚本、轻量版与超星模块，生成 `ocs_enhanced.user.js`
- `src/build_release_files.py`：生成 `icve_bank.xlsx` 与 `icve_bank.csv`
- `src/validate_bank.py`：检查题库结构、答案版本、CSV、xlsx 和轻量版内置题库
- `src/validate_combined.js`：检查融合版元数据、模块来源、域名保护与配置安全
- `src/data/official_review_408.json`：官方复习题1/2 原始 408 题，用于 Excel 中的复习题原卷工作表
- `vendor/ocs/ocs.user.js`、`vendor/ocs/LICENSE`：OCS 5.11.0 快照与原始 MIT 许可证
- `plugins/cx_fullmark.user.js`：已去敏的超星 DS4.1 满分助手模块
- `server/token-gateway/`：可选 Token 网关与冒烟测试；使用说明见其 README
- `.github/workflows/validate.yml`：每次 push / PR 自动检查脚本语法、重建同步和题库完整性

## 数据说明

- 复习题1/2 以官方 Word 为准，408/408 答案一致；作业题答案取自平台详情页的实际作答记录。
- 部分“共用”作业的判断题平台答案与复习题/TR 题集相反（例如整组标为“错误”）；这类差异保留在答案版本中，不会覆盖主答案。
- 浏览器本地附加题库里与内置题答案相同的重复条目会在合并时自动忽略；答案不同的用户条目会保留。
- 轻量版只匹配 `https://zjy2.icve.com.cn/study/*`；融合版另匹配 OCS 支持的所有站点，但内部模块仍按站点启用。
- 脚本不包含账号密码或 Cookie；智慧职教使用每个人自己的登录状态。融合版包含的 OCS、超星满分助手凭据由用户在自己的面板中配置。
