## 守护进程与运行时

两个词经常一起出现，职责不同：

- **守护进程（Daemon）**：运行在你电脑上的 Multica 后台程序。它连接服务器、发现本机工具、领取运行、启动工具并回传结果。
- **运行时（Runtime）**：工作区可以使用的一个具体执行环境，对应“一台电脑 + 一款 AI 编程工具”或“一套自定义运行时配置”。

例如一台电脑装了 Claude Code 和 Codex，并连接了两个工作区，守护进程会为每个工作区各注册一条 Claude Code 运行时和一条 Codex 运行时。重启守护进程会更新原有记录，不会反复创建新运行时。

## 执行位置与数据边界

本地运行时调用的 AI 编程工具、工具自己的登录凭据、本地代码目录都留在连接的电脑上。Multica 服务器不替本地工具执行命令，也不会自动上传整个工作目录。

为了让团队协作，服务器会保存：

- 任务、评论、智能体配置与项目资源
- 运行上下文与执行记录
- 工具输入和输出预览，记入执行日志
- 智能体写回的结果与产物

即使智能体没有在回复里引用代码，读取文件或运行 `git diff` 也可能让代码出现在日志里。

**“本地执行”不等于所有密钥都只存在本机。** 智能体的自定义环境变量与 MCP 配置保存在服务器侧，执行时再下发给运行时；展示时受敏感信息规则限制。详见 [智能体](agents.md)。

## 启动守护进程

### 桌面端

Multica Desktop 会自动启动守护进程，不需要额外命令。如果本地守护进程在启动完成前退出，桌面端会在确认进程已退出后重试启动。

### 命令行

安装 CLI 后，连接 Cloud 用 `multica setup`，连接自托管用 `multica setup self-host`；两条命令都会登录并启动守护进程。电脑上没有浏览器时加 `--remote`。

如果已登录但守护进程已停止：

```bash
multica daemon start
```

守护进程默认在后台运行。常用命令：

| 命令 | 作用 |
| --- | --- |
| `multica daemon status` | 查看守护进程与连接状态，以及跳过已检测到的智能体的原因 |
| `multica daemon logs -f` | 持续查看日志 |
| `multica daemon restart` | 重启并重新检测本机工具 |
| `multica daemon stop` | 停止守护进程 |
| `multica daemon start --foreground` | 在当前终端运行，便于调试 |
| `multica daemon disk-usage` | 按工作区或按运行查看工作目录占用 |
| `multica daemon gc` | 按需预览或执行清理，支持 `--dry-run`、`--artifacts-only`、`--max-bytes` |

如果本地进程仍持有 profile 锁但健康检查不可用，`daemon status` 会报告这一状态，JSON 输出会带 `profile_lock_held: true`；此时 `daemon stop` 会报错退出。强制停止前先查看状态。`multica daemon stop --force` 会先等正常退出，超时后再强制终止，并尝试停止该守护进程记录的智能体进程组。

想把执行工作目录放到其他磁盘：

```bash
multica config set workspaces_root <path>
```

也可以在 `daemon start` 或 `daemon restart` 时传入 `--workspaces-root <path>`。优先级为：命令行参数高于 `MULTICA_WORKSPACES_ROOT`，后者高于 profile 配置。修改根目录不会迁移已有执行目录。请使用守护进程专用目录，不要指向存放自己文件的目录：守护进程启动后，你在该根目录下任何位置运行的 `multica` 命令都会被拒绝。

### 工具发现

- 启动时检测 `PATH` 中受支持的工具，为你有权连接的工作区注册运行时。
- 运行期间每 2 分钟检查一次新工具；Windows 上每次检查也会识别守护进程启动后新加入用户 `PATH` 的目录。
- 至少检测到一款内置支持的工具，守护进程才会启动。
- 需要立即重新检测时重启守护进程。

### 在 Linux 容器中运行

镜像里安装 Multica CLI 与至少一种受支持的编程工具，以非 root 用户运行；把个人访问令牌作为密钥挂载并通过 stdin 传入：

```bash
multica --profile container login --token < /run/secrets/multica-pat
multica --profile container workspace switch my-workspace
exec multica --profile container daemon start --foreground --no-auto-update
```

容器被替换后要继续使用同一个运行时，必须把 `~/.multica` 挂载到可写的持久存储，它保存访问令牌与守护进程 ID；丢失后需要重新登录，守护进程会注册新运行时，原本分配到旧运行时的智能体无法在新容器中领取任务。把工作目录根路径也挂到持久存储，可保留运行目录与 `.repos` 缓存。使用 `--profile container` 时默认根路径是 `~/multica_workspaces_container`。工具自身的登录认证需要单独配置。

### 开机自启

命令行启动的守护进程默认不会随电脑重启恢复。需要时为当前 profile 登记：

```bash
multica daemon autostart enable
multica daemon autostart status
multica daemon autostart disable
```

登记的命令是该 profile 的 `multica daemon start --foreground`，由系统在登录时拉起：Windows 写入当前用户 Run 注册表项，macOS 写入 `~/Library/LaunchAgents` 的 LaunchAgent，Linux 写入 systemd 用户单元，没有 systemd 用户会话时改用 XDG autostart。使用命名 profile 时加 `--profile <name>`。

- 只有 `enable` 会创建登记；`multica daemon start` 不会自行登记。
- Windows 上，守护进程继承登录用户的环境，请把工具目录加入用户 `PATH`。
- macOS 与 Linux 的登录会话只带 `enable` 时的 `PATH`，shell 里导出的其他变量不会带过去；持久配置用 `multica config set` 或放进用户级环境。
- Linux systemd 用户单元在登录时启动；开机且不登录也启动，请按提示运行 `loginctl enable-linger <用户名>`。
- `daemon stop` 只停止当前进程，不删除登记。
- 已有非 Multica 创建的登记文件时，`enable` 与 `disable` 会拒绝修改。

### 重启与更新 CLI

在“运行时”页面打开自己的机器，选择“重启 CLI”，只有所有者可以重启支持该功能且能唯一定位的在线实例。共享该进程的工作区会短暂断线；等待运行结束期间可以取消，排队 30 分钟后请求过期。若只在新终端修改了环境变量，请在该终端执行 `multica daemon restart`，保留原 `--profile` 与启动参数。

独立运行的 CLI 守护进程有新版本时，运行时所有者与工作区管理员可以在“运行时”页面点“更新”。机器忙碌且守护进程支持排队更新时，更新会被暂存，不中断当前工作；页面显示“空闲后更新”与当前运行数。最后一个运行结束后自动开始安装。每台机器同一时间只允许一个未完成的更新；持续 24 小时未空闲会自动失效。桌面端拉起的守护进程随桌面端一起升级。

## 派发与在线状态

运行时注册后保持连接。新运行入队时服务器通知对应守护进程，守护进程也会定期轮询，防止连接中断时漏掉通知。因此在线且有空闲容量的运行通常立即开始。

守护进程默认每 15 秒通过 WebSocket 发送心跳；收不到确认时改用 HTTP 批量发送。服务端综合心跳与连接状态判断在线；守护进程意外退出后最迟约 3 分钟判为离线。“运行时”页面在失联的头 5 分钟显示“最近失联”，之后显示“离线”。

离线时：

- 已排队的运行等待原运行时恢复，不会转到其他电脑。只有运行时心跳缺席超过重连宽限期，并且运行自己也已排队满这么久，才会失败。
- 正在执行的运行不会马上失败；心跳缺席超过 `MULTICA_RUNTIME_RECONNECT_GRACE`（默认 3 小时）后，以 `runtime_offline` 失败；符合条件的任务或对话运行可以自动重试。
- 守护进程重启后会重新注册运行时，并回收上次没有正常结束的运行。
- 离线超过 7 天且没有活跃用户智能体或未完成任务的运行时会被自动清理，已归档智能体与任务历史保留。

## 并发限制

三层上限共同约束，实际并发取其中最严格的一层：

| 层级 | 默认值 | 调整位置 |
| --- | --- | --- |
| 智能体 | 6 | 智能体设置 |
| 运行时 | 不单独限制，可设为 1 到 50 | 运行时详情页的“并发”，或 `multica runtime concurrency <runtime-id> <limit\|none>` |
| 守护进程 | 20 | 环境变量 `MULTICA_DAEMON_MAX_CONCURRENT_TASKS` |

达到上限后新运行继续排队。优先级高的运行先开始；每等待一小时，运行的优先级相当于提高一档，所以后来的紧急工作不会让较早的运行无限等待。

并行执行会同时占用机器性能、工具账号额度和同一工作目录，设置并发时需要把这些成本考虑进去。

运行消耗的 Token、费用与失败情况在统计页按工作区汇总；单个运行时的用量可以用 `multica runtime usage <runtime-id>` 查看。Claude Code、Codex、Antigravity 和 Grok CLI 运行时还会以剩余额度百分比展示套餐窗口与重置时间。

## 工作目录与清理

每次运行在工作目录根目录（默认 `~/multica_workspaces`）下有一个目录，放检出的代码、输出与日志；同一任务的后续运行会续用它。守护进程启动约 30 秒后清理一次，之后每 2 小时一次；正在执行运行用到的目录不会被清理。

代码只会以两种方式删除：

- **到期清理**：超过保留时间后整个目录被删除，**包括未提交的改动与从未推送的提交**。请及时推送提交，并把需要保留的文件复制到目录之外。
- **提前清理**：到期之前或需要腾空间时，只删除没有未提交改动、且每个提交都已推送的检出。只要有一项无法确认，代码就保留到到期。

默认保留时间：

| 运行来源 | 到期清理 | 提前清理 |
| --- | --- | --- |
| 任务 | `done` 或 `closed` 任务最后更新 24 小时后；未关闭任务上次运行结束 14 天后 | 未关闭任务上次运行结束 24 小时后：删除没有改动的检出；若检出已合入且工作目录无其他文件，可删除整个目录 |
| 聊天 | 已归档会话最后更新 24 小时后；会话删除后的下一轮清理；活跃会话不会到期 | 活跃会话闲置 7 天后，只删除已推送的检出 |
| 文档讨论 | 上次运行结束 24 小时后 | 仅在需要腾出磁盘空间时 |
| 自动化（仅运行）、快速创建 | 运行结束后的下一轮清理 | — |
| 找不到归属 | 目录 72 小时没有改动 | — |

其他规则：

- 任务未关闭时，运行完成 12 小时后只删可重新生成的构建与依赖缓存，例如 `node_modules`、`.next`、`.turbo`、`target`、`.venv`、`dist`、`build`、`.gradle` 等；被 Git 跟踪的文件、嵌套代码库与符号链接始终保护。
- 工作目录根目录总占用超过 `MULTICA_GC_MAX_BYTES`（默认 50 GiB，设 0 关闭）时，按安全优先级从最久未活跃开始驱逐，永远不会删除运行中任务、活跃本地环境与含未提交或未推送改动的检出。
- 守护进程每分钟检查卷剩余空间；低于低水位时立即清理，低于临界水位时暂停领取新任务，恢复后继续。
- 运行结束时，守护进程会停止这次运行启动的所有进程，包括用 `&`、`nohup`、`setsid` 脱离的进程。要让开发服务器等在运行结束后继续运行，请在 `.multica/environments.toml` 声明并用 `multica env start` 启动。

### 共享代码库缓存

守护进程为每个工作区的代码库保留一份裸缓存，位于工作目录根目录的 `.repos/<工作区 ID>/`。同一工作区的运行共用缓存：每次检出从缓存创建 git worktree，只拉取新提交。Linux 和 Windows 上的 Codex 运行例外，会得到独立克隆，因为其沙箱下工作目录外的 Git 元数据是只读的。

缓存在三个条件同时满足时删除：没有工作区或项目再引用这个代码库、没有剩余 worktree、30 天内没有运行从它检出。之后需要时会重新克隆。新建缓存默认使用部分克隆（`--filter=blob:none`），远端不支持时自动回退完整克隆。

### 会话与记忆保留

| 数据 | 位置 | 保留 |
| --- | --- | --- |
| Codex 会话记录 | Codex 目录下的 `multica-sessions/` | 14 天未使用后删除 |
| Claude Code 孤立项目记录 | `$CLAUDE_CONFIG_DIR` 或 `~/.claude` 下的 `projects/` | 仅匹配当前工作区根目录且对应任务目录已不存在的记录，14 天未使用后删除 |
| Hermes 会话与记忆 | `~/.multica` 下的 `hermes-sessions/`、`hermes-state/` | 会话 14 天、记忆 90 天未使用后删除 |
| Cursor 与 Codex 的 MCP 登录 | `~/.multica/cursor-mcp-auth/`、工作区根目录 `.codex-mcp-auth/` | 保留 |
| 每次运行的临时目录 | 系统临时目录下 `multica-task-*` | 运行结束后删除 |

Codex 原生记忆与子智能体默认关闭。需要保留时，在守护进程环境中分别设置 `MULTICA_CODEX_MEMORY=1` 与 `MULTICA_CODEX_MULTI_AGENT=1`。

## 本机 MCP 配置

运行时所在电脑上工具自己的 MCP server 会与智能体配置合并：

- 智能体自己的 MCP 配置优先于工作区共享库，后者优先于运行时继承的同名 server。
- Antigravity 例外：它自己的 server 优先级最高；与 Multica 同名时标记为“名称冲突”，本次运行使用它自己的。
- 智能体详情页的“从运行时继承”分组只读，且只有本地运行时在线时才能读取。
- Cursor 与 Codex 支持按智能体单独的 MCP 登录，登录凭据分别保存在 `~/.multica/cursor-mcp-auth/` 与工作区根目录的 `.codex-mcp-auth/`。

## 运行时共享：私有、指定成员与公开

本地运行时默认是**私有**的：只有所有者可以在它上面创建智能体，工作区 owner、admin 也不例外。运行时是别人的电脑，在上面跑智能体，用的是对方的机器与工具凭据。

- 只有所有者可以把它改为**公开**或**指定成员**。管理员可以重命名或删除运行时，但要不要共享由所有者决定。
- 公开后，工作区其他成员可以选择这条运行时，把智能体的执行路由到这台电脑；底层工具的登录凭据不会因此共享。
- 在运行时列表每一行可以直接切换私有、公开和指定成员；指定成员在详情页勾选并保存。只有所有者能修改名单；在名单上不代表可以重命名、删除或管理这条运行时。
- Multica Cloud 上，共享给指定成员需要 Business 或 Scale 套餐；没有套餐时已有名单照常生效，可以移除成员或改回私有、公开，但不能加人。
- 收缩共享范围前，Multica 会展示受影响的智能体与活动运行。确认后会解绑其他成员的智能体，以 `runtime_access_revoked` 取消其排队、已调度、执行中、等待目录与延迟中的运行，并暂停分配给这些智能体的已启用自动化。恢复时先把智能体绑定到可用运行时，再手动恢复自动化。

## 自定义运行时配置

除了自动发现的内置工具，还可以创建自定义运行时配置，用于包装内部 CLI 或固定启动参数：

```bash
multica runtime profile create --display-name "内部 Claude 封装" \
  --command-name ccms --fixed-args '["start","q36"]' --runtime-type claude
```

- `--command-name` 只填可执行文件，固定参数用 `--fixed-args` 传递 JSON 字符串数组。
- 更新时两个参数各改各的：只改命令会保留固定参数，`--fixed-args '[]'` 会清空固定参数。
- 默认绑定当前机器；可用 `--daemon-id <id>` 选择另一台已登记的本地机器；旧配置可用 `runtime profile update <profile-id> --daemon-id <id>` 重新绑定。
- 默认不能删除仍绑定活跃智能体的运行时；`multica runtime delete <id> --cascade` 会解绑这些智能体、保留配置与历史，并取消它们的活动运行。
- 要移除自定义配置的单个实例：先停止那台机器的守护进程，迁移或归档活跃智能体，等实例离线且所有运行结束后，由工作区所有者或管理员本人执行 `multica runtime delete <id>`（不加 `--cascade`）。

## 运行时离线怎么排查

1. 在目标电脑运行 `multica daemon status`，查看守护进程是否运行、连接是否正常。
2. 未运行时执行 `multica daemon start`；反复退出时运行 `multica daemon logs -f` 查看原因。
3. 确认至少一款受支持的 AI 编程工具已安装并登录，且能被守护进程找到。
4. 修改了 `PATH` 或环境变量后，重启守护进程：`multica daemon restart`。
5. 检查网络与代理，确认能访问服务地址；自托管时检查 `multica setup self-host` 的地址配置。
6. 若页面显示“最近失联”，先等待恢复；超过 5 分钟仍失联再按离线处理。

## 常见问题

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 守护进程启动后马上退出 | 没有检测到任何受支持的工具 | 安装并登录至少一款工具，确认 `PATH` |
| 新建智能体时看不到某台机器 | 运行时对你是私有的，或未连接 | 请所有者共享运行时，或在那台机器上运行 `multica setup` |
| 运行时一直离线 | 电脑休眠、守护进程停止或网络断开 | 唤醒电脑，检查 `daemon status` 并启动守护进程 |
| 任务长时间排队 | 运行时离线或达到三层并发上限 | 检查运行时与并发设置；必要时切换智能体 |
| 磁盘占用增长 | 历史运行目录与依赖缓存 | 用 `multica daemon disk-usage` 查看，`multica daemon gc --dry-run` 预览清理 |
| 重启电脑后 daemon 没启动 | 未登记开机自启 | 运行 `multica daemon autostart enable` |
| 换了容器后旧运行没人领取 | 新容器丢了 `~/.multica`，注册了新运行时 | 持久化 `~/.multica` 与工作目录，或把智能体改绑新运行时 |
| 同事无法用我的运行时 | 运行时默认私有 | 由所有者改为公开或指定成员 |

## 接下来

- 了解运行生命周期与失败重试：[任务与运行](issues.md)。
- 配置各工具的注入位置与能力差异：[智能体 CLI](providers.md)。
- 在生产环境部署服务端：[自托管](self-hosting.md)。
