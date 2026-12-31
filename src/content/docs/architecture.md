Multica 由一个 Go 后端、多种客户端，以及运行在执行电脑上的守护进程组成。PostgreSQL 保存协作数据；守护进程领取运行任务，并调用本机的 AI 编程工具。

本页聚焦实现。正文中的 **task** 指产品里的 **Run（运行）** 背后的内部调度、接口与数据库实体；界面与产品文档统一称 Run，`TaskService`、`task_id` 等标识为兼容性保持不变。

```text
Web / Desktop / Mobile / CLI
          |
   HTTP + WebSocket
          |
       Go API ───────── PostgreSQL
          |
    daemon WebSocket
          |
  本机守护进程 ─── AI 编程工具
```

## 组成一览

| 组成部分 | 技术栈 | 职责 |
| --- | --- | --- |
| 后端 `server/` | Go、Chi、sqlc、gorilla/websocket | API、认证、调度、集成、CLI 与守护进程 |
| Web `apps/web/` | Next.js App Router | 浏览器客户端与产品首页 |
| 桌面端 `apps/desktop/` | Electron、electron-vite | 桌面客户端与本机进程管理 |
| 移动端 `apps/mobile/` | Expo、React Native | 独立的 iPhone / iPad 客户端（iOS 需源码编译，未上架） |
| 文档站 `apps/docs/` | Next.js、Fumadocs | 多语言文档 |
| 共享核心 `packages/core/` | TanStack Query、Zustand | API 客户端、类型、查询、mutation 与平台无关业务逻辑 |
| 基础组件 `packages/ui/` | shadcn、Base UI | 不含业务逻辑的基础 UI |
| 共享页面 `packages/views/` | React | Web 与 Desktop 共用的业务页面与组件 |
| 环境镜像 `deploy/` | Docker Compose、Helm | 自托管部署 |

共享包直接导出 `.ts` 与 `.tsx` 源文件，由使用它们的应用编译。依赖方向是 `views -> core + ui`；`core` 与 `ui` 互不依赖。

## Web 与 Desktop 的代码共享

Web 与 Desktop 共用三层：

1. `packages/core` 处理 API、缓存、权限与平台无关状态；
2. `packages/ui` 提供基础组件；
3. `packages/views` 组合业务页面。

路由、Cookie 与 Electron IPC 等平台能力留在应用层。共享页面通过 `NavigationAdapter` 导航，不直接导入 `next/*` 或 `react-router-dom`。

例如一项 Web 与 Desktop 都需要的任务功能通常涉及：

```text
packages/core/issues/     查询、mutation、缓存更新
packages/views/issues/    页面与业务组件
apps/web/platform/        Next.js 路由适配
apps/desktop/.../platform Electron 路由适配
```

移动端不复用这些 React 页面。它可以导入 `@multica/core` 的类型和纯函数，但拥有自己的 UI、查询键、状态、实时订阅与发布流程。

## 前端状态

服务端数据与客户端状态分开管理：

- **TanStack Query** 保存任务、智能体、成员、收件箱等服务端数据；
- **Zustand** 保存筛选条件、草稿、弹窗与布局等客户端状态；
- 当前工作区由路由决定，只在平台层为请求、持久化命名空间与重连做必要的镜像；
- React Context 只传递工作区 ID、导航适配器等平台连接信息。

WebSocket 事件应更新或失效 TanStack Query 缓存，不把服务端对象复制进 Zustand。创建、删除或离开工作区这类会导航的 mutation，需要等服务端确认后再清理本地状态。

接口返回值在 `packages/core/api/` 边界通过 zod schema 解析。已安装的 Desktop 可能连接更新的后端，因此不能直接把网络 JSON 强制转换成 TypeScript 类型。

## 后端分层

主要入口位于 `server/cmd/`：

| 入口 | 作用 |
| --- | --- |
| `server` | 启动 HTTP API、WebSocket、调度器与集成 worker |
| `multica` | CLI 与本机守护进程 |
| `migrate` | 执行数据库迁移 |
| `backfill_*` | 特定版本的数据回填工具 |

请求通常按以下方向流动：

```text
router -> middleware -> handler -> service -> sqlc query -> PostgreSQL
```

- `internal/middleware/` 处理认证、工作区与请求边界；
- `internal/handler/` 解析 HTTP 输入并生成响应；
- `internal/service/` 负责跨查询的业务流程与事务；
- `pkg/db/queries/` 保存手写 SQL；
- `pkg/db/generated/` 由 sqlc 生成，不直接编辑；
- `internal/integrations/` 处理 GitHub、Slack、飞书等外部事件；
- `internal/storage/` 处理本地或 S3 附件。

PostgreSQL 17 是业务数据的权威来源，使用 `pgcrypto` 与 `pg_trgm` 扩展。Redis 是可选组件，用于跨实例实时事件、缓存或临时协调；没有配置时，单实例环境使用进程内实现。

## 实时连接

Multica 有两条不同的 WebSocket 路径：

- `internal/realtime/`：把任务、评论、收件箱等变化推送给用户客户端；
- `internal/daemonws/`：连接守护进程，用于唤醒运行时与执行 daemon RPC。

WebSocket 用于降低延迟，数据库仍然是最终状态。客户端重连后通过查询重新校准；守护进程保留轮询路径，避免一次断线让排队任务永久停住。守护进程默认每 15 秒发送心跳，心跳与连接状态共同决定在线判断。

## 一次执行经过哪些环节

```text
触发（分配任务 / 提及智能体 / 自动化 / 聊天）
        |
TaskService 创建 queued task，通知对应运行时
        |
守护进程通过 daemon API 领取 task
        |
服务端签发绑定 task 与智能体的临时凭据
        |
守护进程准备本地目录，调用对应工具适配层
        |
工具在本地运行，上传进度、消息与最终状态
        |
服务端更新 task 与任务，通过实时事件刷新客户端
```

工具适配层统一了不同 AI 编程工具的启动、流式事件、取消与用量数据，但本地目录与会话仍由守护进程管理。常见工具体现在“智能体 CLI”的 31 款对照表中，见 [智能体 CLI](providers.md)。

## 多工作区边界

- 业务查询必须限定 `workspace_id`；请求进入工作区路由前会检查成员身份。
- `X-Workspace-ID` 选择当前工作区，但不能替代权限检查。
- 任务的负责人是多态关系，可以指向成员、智能体或小队。
- 新增查询、缓存键或实时事件时，都需要保留工作区与负责人类型，不能只按资源 ID 假设全局唯一上下文。
- 运行时、Skill、私有项目等资源同样按工作区隔离；跨工作区共享只通过显式邀请与访问规则发生。

## 数据存储

| 数据 | 存放位置 |
| --- | --- |
| 任务、评论、智能体配置、运行上下文、执行记录 | PostgreSQL |
| 附件与上传文件 | 本地存储或 S3 兼容对象存储 |
| 跨实例实时事件、缓存与临时协调 | Redis（可选） |
| 本地代码目录、工具凭据、工具登录状态 | 执行电脑本地 |
| 自定义环境变量与 MCP 配置 | 服务端（执行时下发给运行时） |

## 参与者与开发环境

如果要在本地运行或修改 Multica，官方开发文档列出的前置条件是：

- Node.js 22
- pnpm 10.28.2
- Go 1.26.9
- Docker

从任意检出或工作树执行一条命令即可：

```bash
make dev
```

它会检测当前环境、生成所需环境文件、检查前置条件、安装 JavaScript 依赖、确保共享 PostgreSQL 容器运行，并在前台启动后端与前端。其他常用目标包括 `make stop`、`make db-down` 等，详见代码库中的开发说明。

## 设计上的取舍

- **服务端不替本机执行命令。** 工具与会话留在执行电脑，便于复用本机登录、网络与宿主 CLI。
- **数据库是最终状态。** 实时连接只负责降低延迟，断线重连能够恢复一致视图。
- **适配层与守护进程分工。** 适配层屏蔽工具差异，守护进程负责目录、进程、会话与清理。
- **无沙箱默认值。** 隔离依赖外层用户、容器或虚拟机，详见 [安全与权限](security.md)。

## 接下来

- 了解本机守护进程的调度细节：[守护进程与运行时](runtimes.md)。
- 查看接口与命令行：[CLI 与 API](cli.md)。
- 生产部署方式：[自托管](self-hosting.md)。
