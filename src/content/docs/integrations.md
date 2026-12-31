Multica 的集成分为三类：**代码托管**把 pull request 与任务联动；**聊天渠道**让你在团队常用的 IM 里直接使用智能体；**Webhook 与 API** 让外部系统触发自动化。三者互相独立，按需开启。

## 代码托管：Git 与任务联动

### GitHub

连接 GitHub 后，Multica 会根据任务编号自动关联 pull request，并在任务详情中展示 PR 状态、改动规模、CI 结果与合并冲突。

工作区 `owner` 或 `admin` 可以完成连接：

1. 打开 **设置 > 代码**。
2. 在 **GitHub** 一行点击 **连接 GitHub**。
3. 在 GitHub 中选择账号或组织，授权全部或指定代码库。
4. 回到 Multica 核对账号与工作区，点击 **连接** 后生效。

新连接要求 GitHub 侧的安装管理权限：个人安装必须属于授权用户本人，组织安装要求用户对安装覆盖的每个代码库都有 `admin` 权限，且至少选中一个代码库。

在 GitHub 一行或“添加代码库”菜单中选择“添加账号或组织”，可以再连接一个安装，无需断开已有连接。若 GitHub App 此前已安装但页面未自动回调，可用 **⋯** 菜单里的“绑定已有安装”，通过 GitHub OAuth 校验管理权后选择安装。存量安装缺少推荐权限（例如 **Workflows**）时会显示“需要更新权限”提示与一键入口。

**GitHub 连接**决定 Multica 从哪些代码库接收 PR 事件；项目的**代码库**资源决定智能体运行时可以检出哪些代码库。两者用途不同，需要分别配置，见 [项目与 Lead Agent](projects.md)。

### 自托管 Git

仅自部署的 Multica 支持连接自托管的 **Forgejo、Gitea 或 GitLab**，入口同样在 **设置 > 代码**。它们与 GitHub 并行工作，一个工作区可以同时连接多个实例。

这些平台没有 App 模型：每个工作区保存自己的实例地址与访问令牌，并在代码库或组织上注册 Webhook；令牌与 Webhook 密钥加密存储。与 GitHub 一样，分支名或标题里带有任务编号、或正文在关闭关键字后写出编号的 PR 会自动关联，全部合并后把任务改为工作区选定的状态。Multica Cloud 不提供此入口。

服务端需要开启：

```bash
MULTICA_VCS_INTEGRATION_ENABLED=true
MULTICA_VCS_SECRET_KEY=<Base64 编码的 32 字节密钥>
```

官方自托管 `docker-compose.selfhost.yml` 已设置这两项；`make selfhost` 生成 `.env` 时会自动创建密钥。设置 `MULTICA_PUBLIC_URL` 后，界面会直接给出可粘贴的 Webhook 地址。

### PR 联动与功能开关

在 **设置 > 代码** 的“PR 与任务联动”中可以控制：

| 设置 | 作用 |
| --- | --- |
| PR 侧栏 | 在任务详情中显示关联的 pull request |
| 智能体 Git 身份 | 选择“托管 Bot 身份（`multica[bot]`）”或“沿用运行节点本机身份” |
| Co-authored-by | 在非托管代码库的提交中自动追加共同署名 |
| 自动关联 PR | 分支名、标题或关闭语句中带任务编号时自动关联 |
| PR 合并后任务状态 | 全部关联 PR 合并后把任务改为指定状态（默认 Done），或者不改 |
| PR 卡片 CI 与可合并性 | 以 App 身份拉取快照，显示检查状态与是否冲突 |

**托管 Bot 身份**下，GitHub App 通过 Multica 的 `gh` 代理按代码库按需签发短效凭据，以 Multica Bot 身份推送分支、创建 PR；安装授予 **Workflows: Read and write** 时可修改 `.github/workflows/` 文件，授予 **Issues: Read and write** 时可评论或关闭 issue。账号或代码库管理类操作，以及未安装 App 的外部代码库，仅在确认是本人直接触发的个人本机运行节点上回退本机 `gh` 凭据；云端节点、跨成员任务与无人值守自动化不会借用本机凭据。

**沿用本机身份**（兼容模式）下，GitHub App 只读取安装时授权的代码库，智能体直接使用本机 Git 与 `gh` 凭据。

使用 **⋯** 菜单的“暂停 GitHub 功能”会暂停 PR 同步与自动共同署名，但不会断开 GitHub App。

关联规则：

- 分支名或 PR 标题包含任务编号（例如 `MUL-123`），按任务前缀区分工作区。
- PR 正文在关闭语句（如 `Closes MUL-123`）后写出编号，也会关联。
- 多个 PR 关联同一任务时，状态变更以全部合并为准。
- 任务详情侧栏显示 PR 状态、CI 检查条与合并冲突提示。

## 聊天渠道

接入聊天工具后，团队不用打开 Multica，就能在私聊里向智能体提问、在群聊中 @ 它，或直接在聊天窗口创建任务。所有渠道共用同一套会话、身份与执行机制，但安装方式不同。

| 能力 | 飞书 / Lark | Slack | 钉钉 | 企业微信 | Telegram | 微信 |
| --- | --- | --- | --- | --- | --- | --- |
| 安装方式 | 生成二维码，飞书扫码授权 | 创建 Slack app，填入两个 Token | 企业内部应用与 Stream 模式机器人，填入 AppKey 与 AppSecret | 创建智能机器人并开启长连接，填入 Bot ID 与 Secret | 通过 @BotFather 创建 Bot，填入 Token | 用微信账号扫码连接 |
| 私聊智能体 | 支持 | 支持 | 支持 | 支持 | 支持 | 仅限扫码连接的账号 |
| 群聊或频道 | @ Bot 触发 | @ Bot 触发 | @ Bot 触发 | @ Bot 触发 | @ Bot 或回复 Bot | 不支持 |
| 创建任务 | `/issue` | `/issue` | `/issue` | `/issue` | `/issue` | `/issue` |
| 新建 Chat | `/new [消息]` | 私聊 `/new [消息]`；频道用 `@Multica /new [消息]` | `/new [消息]` | `/new [消息]` | `/new [消息]` | `/new [消息]` |
| 清空上下文 | `/clear [消息]` | 私聊 `/clear [消息]`；频道用 `@Multica /clear [消息]` | `/clear [消息]` | `/clear [消息]` | `/clear [消息]` | `/clear [消息]` |
| 连接方式 | 平台长连接 | Socket Mode | Stream 模式 | 平台长连接 | `getUpdates` 长轮询 | iLink 长轮询 |

补充说明：

- 新连接目前只开放中国大陆版飞书；已有的国际版 Lark 连接仍可继续使用和管理。
- Multica Cloud 暂未开放企业微信；自托管部署启用后才会显示入口。企业微信目前只处理文字消息，语音、图片与文件会收到说明，不会转交智能体。
- 钉钉、企业微信、Telegram 与微信由社区维护：随版本发布，但没有官方支持 SLA。
- Telegram 会把图片、文件、视频与音频作为附件转交智能体，并把生成的文件发回聊天；媒体双向传输需要服务端配置对象存储，未配置时媒体消息会收到不支持提示。
- 每个 Bot 绑定一个 Multica 智能体。同一平台要用多个智能体时，需要分别连接多个 Bot。

### 消息的执行流程

1. Multica 根据 Bot 找到对应的工作区与智能体。
2. 在群聊或频道中 @ Bot 触发；Telegram 也可以直接回复 Bot 的消息；私聊不需要 @。
3. Multica 检查发送者是否已绑定账号、是否属于该工作区，以及是否有权运行这个智能体。
4. 消息进入一段智能体对话，并创建一次运行。
5. 智能体的回复回到原来的私聊或讨论串。

群里没有发给 Bot 的消息不会单独触发对话。有人向 Bot 发出指令时，飞书与 Telegram 会把最近的群消息作为只读上下文传给智能体。

`/issue` 是命令，不算对话的一轮：Multica 按消息创建任务，负责人是该 Bot 绑定的智能体，结果回到原来的聊天，命令本身不会出现在 Multica Chat 中。Slack 原生 slash 命令另走异步流程，由智能体根据描述整理并创建任务。

### 控制对话上下文

- `/help`：查看可用命令（Slack 使用 `@Multica /help`），不会创建 Chat 或运行。
- `/new [消息]`：创建新的 Multica Chat，并把后续消息路由到新 Chat；旧 Chat 仍保存在 Multica 中。带消息时同时作为第一轮。
- `/clear [消息]`：不新建 Chat，只在当前 Chat 中开启一段新的智能体可见上下文；完整历史仍保存在 Multica，但智能体无法读取边界之前的消息。

Slack 私聊中的 `/new` 与 `/clear` 是原生 slash 命令；原生命令无法定位频道里的目标 thread，因此需要在目标 thread 中发送 `@Multica /new [消息]`。

### 会话隔离与账号绑定

- 每段外部会话映射到一个 Chat，不会与其他频道或他人串线。
- 成员需要在 Multica 中绑定对应的平台账号，才能以本人身份触发智能体。
- 在渠道中触发运行时，权限检查与在网页上一致；无权运行该智能体的成员会被拒绝。
- 自托管实例可以在服务端配置对应平台的 Bot 凭据，配置入口在部署的环境变量中，具体变量见 [自托管](self-hosting.md)。

## Webhook 与外部触发

自动化支持 Cron 与 Webhook 两种触发器。Webhook 触发器创建后会得到独立地址；外部系统 POST 事件即可按事件过滤条件匹配并触发运行。适合把 CI 失败、告警、表单提交等事件直接变成智能体任务。

- Webhook 带幂等键与 URL 保护，重复投递不会重复触发。
- 事件过滤条件通过 JSON 文件维护，可以在命令行更新：

```bash
multica autopilot trigger-add <autopilot-id> --kind webhook --event-filters-file filters.json
multica autopilot trigger-update <autopilot-id> <trigger-id> --event-filters-file filters.json
```

更多自动化模式与模板变量见 [自动化与聊天](autopilots.md)，完整子命令见 [CLI 与 API](cli.md)。

## 常见问题

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 连接 GitHub 时无法完成 | 不是 owner/admin，或缺少安装管理权限 | 由工作区管理员操作，并确认对代码库有 admin 权限 |
| PR 没有关联到任务 | 分支名、标题与正文都没有写任务编号，或自动关联已关闭 | 在设置里检查开关；按 `MUL-123` 格式写出编号 |
| PR 合并后任务状态没变 | 仍有其他关联 PR 未合并，或状态规则设为“不改” | 检查全部关联 PR 与工作区状态规则 |
| 设置了代码库但智能体找不到 | GitHub 连接与项目代码库资源是两件事 | 在项目里添加代码库资源，见项目文档 |
| 群里 @ Bot 没有反应 | Bot 未绑定智能体、成员未绑定平台账号或没有运行权限 | 检查 Bot 绑定与成员绑定；确认智能体可被该成员运行 |
| 发 `/issue` 生成了对话而非任务 | 输入了全角斜杠或被平台当成普通消息 | 使用半角 `/issue`；Slack 频道内注意命令格式 |
| 企业微信看不到入口 | Cloud 暂未开放，或自托管未启用 | 在自托管部署中开启对应配置 |
| Telegram 图片不被识别 | 服务端未配置文件存储 | 配置对象存储后重试 |

## 接下来

- 了解代码库资源与项目协作：[项目与 Lead Agent](projects.md)。
- 配置 Webhook 自动化：[自动化与聊天](autopilots.md)。
- 自托管环境变量：[自托管](self-hosting.md)。
