# 第三方组件与代码来源

`ocs_enhanced.user.js` 是一个组合脚本，包含以下来源的代码。

## OCS 网课助手

- 版本：5.11.0
- 作者：enncy
- 仓库：<https://github.com/ocsjs/ocsjs>
- 许可：MIT，原始许可证见 [`vendor/ocs/LICENSE`](vendor/ocs/LICENSE)
- 仓库内快照：[`vendor/ocs/ocs.user.js`](vendor/ocs/ocs.user.js)
- 说明：这是 OCS 官方 CDN 的 5.11.0 构建。组合脚本保留其主体代码，仅替换 UserScript 元数据并在末尾追加本仓库的两个模块。

## 智慧职教 SPOC 题库助手

- 作者：Wangxiaolu0716（[@超级宅王小路](https://github.com/Wangxiaolu0716)）
- 来源：本仓库 [`icve_userscript.user.js`](icve_userscript.user.js)（v1.2.1）
- 说明：包含《工业互联网导论》444 题题库、按作业答案版本匹配、页面自动填答、抓答案和题库导入导出。

## 超星作业满分助手（DS4.1 自动答·交·查分·重做）

- 原始来源：用户本地 ScriptCat 脚本 v0.2.4，作者署名 `local`
- 适配版本：[`plugins/cx_fullmark.user.js`](plugins/cx_fullmark.user.js)（v0.3.0）
- 说明：保留原脚本的 DS4.1 答题服务调用、自动提交、读分、错题/正确答案抓取和循环重做逻辑；集成时增加了学习通域名保护、去除硬编码的答题服务地址与 Token，并在未配置服务时禁止自动作答和自动提交。

## 许可

本仓库新增与组合部分按根目录 [`LICENSE`](LICENSE) 的 MIT 许可提供；OCS 部分按上方 OCS 原始 MIT 许可提供。
