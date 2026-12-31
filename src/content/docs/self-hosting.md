自托管 Multica 分成两部分：

| 部分 | 运行内容 | 放在哪里 |
| --- | --- | --- |
| **Multica 服务** | Web、API 与 PostgreSQL | 一台安装了 Docker 的机器 |
| **执行电脑** | Multica 守护进程与 AI 编程工具 | 开发者实际工作的电脑 |

两者可以是同一台机器，也可以分开。自托管替换的只是 Multica Cloud 部分，守护进程与工具的协作方式不变。

组织内部自托管无需商业许可，详见 [许可与引用](license.md)。

## 开始前

运行 Multica 服务的机器需要：

- Docker Engine 或 Docker Desktop，并且 `docker compose` 可用（Compose v2，旧版 `docker-compose` v1 不受支持）
- Git、Make、curl 与 OpenSSL
- 本机 `3000` 与 `8080` 端口未被占用

先确认：

```bash
docker info
docker compose version
```

执行电脑还需要至少一款已安装并登录的 AI 编程工具，例如 Claude Code、Codex 或 Cursor。

## 第一步：启动服务

在准备运行服务的机器上执行：

```bash
git clone --depth 1 https://github.com/multica-ai/multica.git
cd multica
make selfhost
```

首次运行 `make selfhost` 会：

1. 从 `.env.example` 创建 `.env`；
2. 随机生成 `JWT_SECRET`、PostgreSQL 密码与 `MULTICA_VCS_SECRET_KEY`；
3. 拉取 PostgreSQL、backend 与 frontend 镜像；
4. 创建持久化数据卷并启动三个容器；
5. 轮询 `/health` 约一分钟。

再次运行会继续使用现有 `.env` 与数据卷，不会重新生成密钥。

说明：

- `make selfhost` 拉取已发布镜像，不编译当前检出的代码；要测试本地源码用 `make selfhost-build`。
- 已发布镜像跟随最新 release tag，而直接克隆得到的是 `main`，通常领先于发版。如果要在这个检出上构建 CLI 或镜像，先切到与镜像对应的 tag：

```bash
git fetch --tags --depth 1
git checkout $(git tag -l 'v*' --sort=-v:refname | head -1)
```

- 构建时网络访问 Go、npm 或 Alpine 软件源缓慢，可在首次构建时通过环境变量指定镜像，例如 `MULTICA_BUILD_GOPROXY=<url> make selfhost-build`。不要在只有这些设置的 `.env` 上首次运行 `make`，否则会跳过必需密钥的生成。

## 第二步：确认服务就绪

查看容器状态：

```bash
docker compose -f docker-compose.selfhost.yml ps --all
```

`postgres` 应为 `healthy`，`backend` 与 `frontend` 正在运行。再检查后端、数据库与迁移：

```bash
curl -fsS http://localhost:8080/readyz
```

正常响应：

```json
{"status":"ok","checks":{"db":"ok","migrations":"ok"}}
```

backend 容器每次启动时都会先运行数据库迁移再启动服务，不需要手动执行迁移命令。

## 第三步：选择访问方式

### 本机访问

打开 `http://localhost:3000`。如果没有保存过地址，也没有指定其他 URL，`multica setup self-host` 会连接本机服务。

### 远程访问

Docker Compose 默认只把 `3000` 与 `8080` 绑定到 `127.0.0.1`。**不要直接改成 `0.0.0.0` 暴露到公网**，请使用带 HTTPS 的反向代理。

以两个域名为例：

- `app.example.com`：Multica Web
- `api.example.com`：API、健康检查与守护进程连接

在 `.env` 中设置公开地址：

```bash
FRONTEND_ORIGIN=https://app.example.com
MULTICA_APP_URL=https://app.example.com
MULTICA_PUBLIC_URL=https://api.example.com
```

这样浏览器流量全部走 app 域，Cookie 不跨域，不需要配置 `COOKIE_DOMAIN`。若改为让浏览器直接访问 api 域，则必须配置它。

然后配置 DNS，并用反向代理指向本机端口。反向代理需要转发 WebSocket，并应把 `MULTICA_TRUSTED_PROXIES` 设为后端实际看到的可信代理地址（单个 IPv4 用 `/32`，单个 IPv6 用 `/128`），否则代理后的用户会共用登录限流额度。一个 Caddy 示例：

```text
app.example.com {
    @ws path /ws /ws/* /collab
    handle @ws {
        reverse_proxy 127.0.0.1:8080 {
            flush_interval -1
        }
    }
    handle {
        reverse_proxy 127.0.0.1:3000
    }
}

api.example.com {
    reverse_proxy 127.0.0.1:8080 {
        flush_interval -1
    }
}
```

使用单一 origin（一个域名）时，需要把 `/health`、`/ws`、`/ws/*`、`/collab` 与守护进程长连接路径 `/api/daemon/ws` 显式转发给 backend，并让 `MULTICA_APP_URL`、`FRONTEND_ORIGIN`、`MULTICA_PUBLIC_URL` 都指向同一个地址。缺少 `/api/daemon/ws` 时，守护进程握手失败后会静默回退到轮询。

修改 `.env` 后重新创建容器使配置生效：

```bash
docker compose -f docker-compose.selfhost.yml up -d
curl -fsS https://api.example.com/readyz
curl -fsS https://app.example.com/api/config | grep -o '"daemon_server_url":"[^"]*"'
```

如果 `daemon_server_url` 指向错误主机，检查 `MULTICA_DAEMON_SERVER_URL`，它优先于 `MULTICA_PUBLIC_URL`。

## 第四步：登录并创建工作区

打开 Web 地址，输入邮箱获取验证码。默认没有配置邮件服务，验证码在 backend 日志中：

```bash
docker compose -f docker-compose.selfhost.yml logs backend | grep "Verification code"
```

日志中会出现类似：

```text
[DEV] Verification code for you@example.com: 123456
```

输入验证码并创建第一个工作区。配置 Resend 或 SMTP 后，验证码会通过邮件发送，成员无需读取容器日志。

**安全提醒**：自托管部署默认使用 `APP_ENV=production`，不会启用固定验证码；不要在公网实例上设置 `MULTICA_DEV_VERIFICATION_CODE`。

## 第五步：连接执行电脑

下面的命令在运行 AI 编程工具的电脑上执行，不一定是运行 Docker 的服务器。先安装 CLI：

```bash
curl -fsSL https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.sh | bash
```

Windows：

```powershell
irm https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.ps1 | iex
```

然后让 CLI 连接服务。服务就在这台电脑上：

```bash
multica setup self-host
```

服务在另一台机器上：

```bash
multica setup self-host \
  --server-url https://api.example.com \
  --app-url https://app.example.com
```

CLI 会先检查 `<server-url>/health`，通过后才保存地址；失败时保留原配置。默认会打开浏览器，通过 SSH 连接时加 `--remote`：在能访问 Web 应用的设备上打开终端显示的网址，确认登录并把代码粘贴回原终端。登录后 CLI 会启动守护进程。

确认连接状态：

```bash
multica daemon status
```

正常情况下会看到 `Daemon: running`，`Agents` 中包含本机已安装的 AI 编程工具，`Workspaces` 大于 0。

**重要安全边界**：每次运行都拥有守护进程所属用户的全部权限，该用户能读写的一切，运行都能读写。请使用专用 Unix 用户、容器或虚拟机来运行守护进程，而不是你的个人账号。详见 [安全与权限](security.md)。

## 第六步：完成第一次执行

回到 Multica。运行时列表出现在线运行时后，创建一个智能体并分配第一个任务。执行日志变为“已完成”、时间线中出现智能体回复，说明服务、执行电脑与工具已经连通。详细步骤见 [快速开始](quickstart.md)。

## 常用管理命令

以下命令都在包含 `docker-compose.selfhost.yml` 的目录中运行：

```bash
# 查看状态
docker compose -f docker-compose.selfhost.yml ps

# 查看 backend 日志
docker compose -f docker-compose.selfhost.yml logs -f backend

# 应用 .env 变化
docker compose -f docker-compose.selfhost.yml up -d

# 停止服务，保留数据卷
docker compose -f docker-compose.selfhost.yml down
```

**警告**：`docker compose down` 会保留 `pgdata` 与 `backend_uploads` 数据卷；加上 `-v` 会删除这些卷，包括数据库。除非确定要清空实例，否则不要运行 `docker compose down -v`。

## 升级

### 1. 确认没有钉死镜像 tag

```bash
grep MULTICA_IMAGE_TAG .env
```

两个镜像默认是 `${MULTICA_IMAGE_TAG:-latest}`。若 `.env` 中写着 `MULTICA_IMAGE_TAG=v0.4.5` 之类的固定值，升级前先改为 `latest` 或想升到的版本；否则 `pull` 只是重拉同一个 tag，版本原地不动，不报错也没有警告。

### 2. 备份 PostgreSQL

迁移只向前、不回滚，正式环境升级前先导出：

```bash
docker compose -f docker-compose.selfhost.yml exec -T postgres \
  pg_dump -U multica multica > multica-backup.sql && gzip multica-backup.sql
```

改过 `POSTGRES_USER` 或 `POSTGRES_DB` 时替换成 `.env` 中的实际值。**不要把 `pg_dump` 直接管道给 `gzip`**：Shell 只取管道最后一条命令的退出码，导出失败时也会返回 0，留下一个格式合法但内容为空的压缩包。先重定向到文件，再在成功后压缩。

### 3. 拉取新镜像并重建

```bash
git pull --ff-only
make selfhost
```

或者等价地：

```bash
docker compose -f docker-compose.selfhost.yml pull
docker compose -f docker-compose.selfhost.yml up -d
```

backend 启动时会自动执行迁移，没有单独的升级命令。需要观察过程可以持续查看 `backend` 日志。

### 4. 用 `/readyz` 验证

```bash
curl -sS -w '\nHTTP %{http_code}\n' http://localhost:8080/readyz
```

等待 HTTP 200 且 `db`、`migrations` 都是 `ok` 后再接入流量。返回 503 时：`checks.db` 为 `error` 表示数据库检查失败，`checks.migrations` 为 `unknown` 表示无法检查迁移，`out_of_date` 表示缺少必要迁移，需要查看后端与 PostgreSQL 日志。

## 部署形态与规模

- **单机 Docker Compose**：默认方式，三个容器，适合团队内部使用。
- **Kubernetes / Helm**：官方提供 `deploy/helm` 与 `SELF_HOSTING.md` 中的部署说明，适合已有集群的团队。
- **对象存储**：Telegram 等渠道需要双向媒体传输时，需在服务端配置对象存储。
- **自托管 Git 集成**：需要设置 `MULTICA_VCS_INTEGRATION_ENABLED=true` 与 `MULTICA_VCS_SECRET_KEY`，见 [Git 与消息渠道](integrations.md)。

## 数据与遥测

- 自托管实例默认每天发送一次匿名部署级快照，只包含版本与分桶计数；设置 `DO_NOT_TRACK=1` 可以关闭。
- 智能体的自定义环境变量与 MCP 配置保存在服务端，默认以环境变量形式明文提供，生产环境建议接入 KMS 等密钥管理方式。
- 请按组织要求备份 PostgreSQL 数据卷与上传文件卷，并限制数据库与内部端口的访问来源。

## 常见问题

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| `make selfhost` 报错退出 | 端口占用、Docker 未运行或镜像拉取失败 | 检查 `docker info`、端口占用与网络代理 |
| 页面能打开但守护进程连不上 | 反向代理未转发 `/api/daemon/ws` 或 `/health` | 按上面的代理配置补齐路径并重启容器 |
| `/readyz` 返回 503 | 数据库未就绪或迁移未完成 | 查看 `backend` 与 `postgres` 日志，等待迁移完成 |
| 请求验证码后收不到邮件 | 未配置邮件服务 | 从 backend 日志读取验证码，或配置 SMTP、Resend |
| 升级后版本没变 | `.env` 钉死了 `MULTICA_IMAGE_TAG` | 改为 `latest` 或目标版本后重新拉取 |
| 登录后频繁被限流 | 未设置 `MULTICA_TRUSTED_PROXIES` | 设为反代实际地址，IPv4 用 `/32`，IPv6 用 `/128` |
| `multica setup self-host` 提示服务不可达 | URL 写错或 `/health` 被代理拦截 | 在浏览器或 curl 中确认 `<server-url>/health` 返回 200 |
| 想彻底重置实例 | 需要清空数据库 | `docker compose down -v` 会删除数据卷，操作前务必备份 |

## 接下来

- 了解自托管实例的权限与隔离：[安全与权限](security.md)。
- 连接自建 Git 与消息渠道：[Git 与消息渠道](integrations.md)。
- 服务端与客户端架构：[架构](architecture.md)。
