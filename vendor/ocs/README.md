# 内置的 OCS 5.11.0

- 上游仓库：<https://github.com/ocsjs/ocsjs>
- 版本：5.11.0
- 许可：MIT（见同目录 `LICENSE`，Copyright (c) 2022 enncy）
- 获取地址：<https://cdn.ocsjs.com/ocs.user.js>（官方 CDN，2026-12-24 获取）
- 文件 SHA-256：`7896875262a78f3b502aed6b88ee109081acda32ee1b80e121afe02e9037807c`
- 大小：984956 字节
- 说明：快照文件保持官方 CDN 原始字节（原始换行为 CRLF）；构建组合脚本时会统一转换为 LF。

`ocs.user.js` 是 OCS 官方发布构建，保持原样。`src/build_combined.js` 会在构建 `ocs_enhanced.user.js` 时：

1. 读取本目录的 OCS 元数据和完整脚本主体；
2. 重新生成组合脚本的 UserScript 元数据（保留 OCS 的 @match、@grant、@connect 等，并补入本项目需要的权限）；
3. 在 OCS 主体后追加 `icve` 题库模块和超星 DS4.1 满分助手模块。

更新 OCS 时，用新的官方发布脚本替换 `ocs.user.js`，同时更新此文件的版本与 SHA-256，然后重新运行：

```bash
node src/build_userscript.js
node src/build_combined.js
node src/validate_combined.js
```
