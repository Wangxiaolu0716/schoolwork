# 超星满分助手可选 Token 网关

这是一个**可选**的轻量 Node.js 网关，用来给超星满分助手发放带使用次数/有效期限制的 Token。

它做三件事：

1. 校验客户端提交的 `x-token`；
2. 校验通过后，把请求转发到原有答题服务，并用服务器环境变量里的 `UPSTREAM_TOKEN` 鉴权；
3. 统计每个 Token 的使用次数，次数用完/过期/停用后拒绝请求。

> 速率限制和配额必须在服务端执行，客户端脚本里的“次数限制”可以被改脚本绕过。未部署本网关时，现有脚本仍可直接连接原来的答题服务。

## 环境要求

- Node.js 18+（建议 Node 20 LTS 以上，实测 Node 24）
- 对外提供服务时建议放在 HTTPS 反向代理（如 Nginx、Caddy）后面
- 无第三方依赖，不需要 `npm install`

## 环境变量

| 变量 | 必填 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `UPSTREAM_URL` | 是 | - | 原有答题服务的基础地址，例如 `http://127.0.0.1:8787`；网关会请求 `${UPSTREAM_URL}/search` |
| `UPSTREAM_TOKEN` | 是 | - | 原有答题服务的 Token，只保存在服务器环境变量里 |
| `ADMIN_TOKEN` | 是 | - | 管理端凭据，用于创建/停用 Token；不要与用户 Token 混用 |
| `HOST` | 否 | `127.0.0.1` | 监听地址；放在反向代理后时保持本机地址 |
| `PORT` | 否 | `8790` | 监听端口 |
| `DATA_FILE` | 否 | `server/token-gateway/data.json` | Token 数据文件路径；里面只保存 Token 的 SHA-256 哈希 |
| `MAX_BODY_BYTES` | 否 | `1048576` | 请求体大小上限 |
| `UPSTREAM_TIMEOUT_MS` | 否 | `70000` | 转发到原有服务的超时时间 |

## 快速开始

在仓库根目录执行（PowerShell 示例）：

```powershell
$env:HOST = '127.0.0.1'
$env:PORT = '8790'
$env:UPSTREAM_URL = 'http://你的原答题服务:8787'
$env:UPSTREAM_TOKEN = '你的原答题服务 Token'
$env:ADMIN_TOKEN = '自己生成的一个很长随机串'
node .\server\token-gateway\server.js
```

Linux/macOS：

```bash
HOST=127.0.0.1 PORT=8790 \
UPSTREAM_URL='http://你的原答题服务:8787' \
UPSTREAM_TOKEN='你的原答题服务 Token' \
ADMIN_TOKEN='自己生成的一个很长随机串' \
node server/token-gateway/server.js
```

启动成功后日志会显示监听地址和上游地址，不会打印任何 Token。

## 发行一个限额 Token

以下操作需要服务器能访问管理接口，并带上 `x-admin-token`。

```bash
curl -X POST http://127.0.0.1:8790/admin/tokens \
  -H "Content-Type: application/json" \
  -H "x-admin-token: $ADMIN_TOKEN" \
  -d '{"label":"friend-a","limit":100,"expiresAt":null}'
```

Windows PowerShell 可用：

```powershell
$admin = '自己生成的一个很长随机串'
$body = @{ label = 'friend-a'; limit = 100; expiresAt = $null } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8790/admin/tokens' `
  -Headers @{ 'x-admin-token' = $admin } `
  -ContentType 'application/json' -Body $body
```

响应里的 `token` 只返回这一次，请立即保存。之后把插件设置里的：

- **答题服务** 改成网关地址，例如 `https://gateway.example.com`（注意：不是再填 `/search`）
- **Token** 改成刚发行的 `ocg_...` 字符串

插件仍会请求 `${网关地址}/search`，所以接口形状不需要改。

### 参数

- `label`：备注名，最长 60 字符
- `limit`：可调用 `/search` 的次数；省略、`null` 或 `0` 表示不限次数
- `expiresAt`：毫秒时间戳或可解析的日期字符串；省略表示永不过期

## 其他管理接口

所有管理接口都需要 `x-admin-token`：

```bash
# 查看所有 Token 的用量/剩余次数（不返回明文 Token）
curl http://127.0.0.1:8790/admin/tokens \
  -H "x-admin-token: $ADMIN_TOKEN"

# 停用某个 Token
curl -X POST http://127.0.0.1:8790/admin/tokens/<id>/disable \
  -H "x-admin-token: $ADMIN_TOKEN"

# 重新启用
curl -X POST http://127.0.0.1:8790/admin/tokens/<id>/enable \
  -H "x-admin-token: $ADMIN_TOKEN"
```

用户 Token 查询接口：

```bash
curl http://127.0.0.1:8790/quota -H "x-token: $USER_TOKEN"
```

## 扣次规则

- 每个被接受的 `/search` 请求先预占一次，避免并发请求越过上限；
- 只有上游返回 HTTP 2xx、JSON 中 `code === 1` 且 `answers` 非空时才算成功；
- 网络失败、上游非 2xx 或 `code !== 1` 时会退回预占次数；
- 管理员创建和停用 Token 也会立即落盘；
- `limit` 按“成功检索次数”计算，和插件里每个题目发起一次 `/search` 的行为对应。

## 安全提示

- 外网使用请配置 HTTPS 反向代理，并只把网关端口暴露在反向代理后面；
- `ADMIN_TOKEN` 和 `UPSTREAM_TOKEN` 不要提交到 Git；仓库已忽略 `data.json`；
- 建议将 `ADMIN_TOKEN` 设成至少 32 字节的随机字符串，管理接口可额外限制来源 IP；
- 数据文件里保存的是 Token 哈希，不是明文；请定期备份；
- 如果 Token 泄露，管理员接口可以立刻停用，再发行新的。

## 自检

```powershell
node .\server\token-gateway\smoke-test.js
```

冒烟测试会启动一个临时 mock 上游和网关进程，验证限额、退款、停用、管理员鉴权，不会读写正式数据文件。
