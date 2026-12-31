`multica` 命令行把工作区、任务、智能体、自动化、运行时与守护进程都开放给终端。它适合脚本、CI 与智能体自身调用；网页端能做的事，多数都能用命令完成。

## 安装

macOS 与 Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.sh | bash
```

安装了 Homebrew 时也可以：

```bash
brew install multica-ai/tap/multica
```

Windows PowerShell：

```powershell
irm https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.ps1 | iex
```

确认安装：

```bash
multica version
```

不使用 Homebrew 时，如果当前用户可以写入 `/usr/local/bin`，CLI 会装在那里，否则放在 `~/.local/bin`，以便自行更新而无需 `sudo`。终端找不到 `multica` 时，执行安装脚本提示的 `export PATH` 命令或打开新终端。要装到其他目录，设置 `MULTICA_BIN_DIR`，例如：

```bash
curl -fsSL https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.sh | MULTICA_BIN_DIR=/usr/local/bin bash
```

重新运行安装脚本会在原位置升级 CLI。

## 第一次连接

连接 Multica Cloud：

```bash
multica setup
```

连接自托管实例：

```bash
multica setup self-host \
  --server-url https://api.example.com \
  --app-url https://app.example.com
```

`setup` 会保存服务地址、打开浏览器完成登录并启动守护进程。完成后检查：

```bash
multica auth status
multica daemon status
```

只想重新登录、不覆盖其他配置时用 `multica login`。在没有浏览器的机器上（SSH、容器、云主机）加 `--remote`：

```bash
multica login --remote
```

CLI 会打印一个网址；在任意设备浏览器中打开，登录授权后页面显示一次性登录码，粘贴回终端即可。登录码只能使用一次，5 分钟后失效，且只能完成打印该网址的那个 CLI 的登录。

也可以先在 Web 设置中创建个人访问令牌，再执行：

```bash
multica login --token
```

命令会在终端中提示粘贴令牌，避免完整值留在 shell 历史中。

## 选择工作区

```bash
multica workspace list
multica workspace switch <slug>
```

之后的命令使用这个工作区。单次命令可用 `--workspace-id` 临时覆盖，也可以设置环境变量 `MULTICA_WORKSPACE_ID`。

创建与邀请：

```bash
multica workspace create --name "运营部" --slug ops --issue-prefix OPS
multica workspace member invite teammate@example.com
multica workspace member invite admin@example.com --role admin
multica workspace update --context-stdin < team-context.md
```

- `--slug` 创建后不能修改。
- `--issue-prefix` 会转为大写；修改它会给所有现有任务重新编号，外部引用里的旧编号随之失效。
- `--context` 提供给工作区里的每个智能体。

## 任务

```bash
# 查看与搜索
multica issue list
multica issue get MUL-123
multica issue get MUL-123 --fields id,title,status,due_date --compact
multica issue search "登录失败"

# 创建与修改
multica issue create --title "修复登录失败"
multica issue status MUL-123 in_progress
multica issue assign MUL-123 --to "Backend Agent"

# 评论与执行记录
multica issue comment list MUL-123
multica issue comment add MUL-123 --content "请先检查回归测试"
multica issue comment update <comment-id> --expected-revision 2 --content "请检查回归测试和发布说明"
multica issue comment pin <comment-id>
multica issue runs MUL-123
```

长描述或评论从 stdin 读取，避免换行与引号问题：

```bash
multica issue create --title "升级说明" --description-stdin < notes.md
multica issue comment add MUL-123 --content-stdin < review.md
multica issue comment update <comment-id> --expected-revision 2 --content-file revised-review.md
```

- 一条评论最多 65,536 个字符，各种语言同样计数；更长的日志或导出内容请存成文件并用 `--attachment` 附上。
- `issue search` 搜索标题、描述与评论；评论太多时可能只返回标题和描述匹配的任务，JSON 输出会带 `"comments_incomplete": true`。
- 同一项目、同一父任务下已有标题相同（不区分大小写、忽略多余空格）且未关闭的任务时，`issue create` 会拒绝并给出已有任务；确需再建时加 `--allow-duplicate`。

### 运行控制

```bash
multica issue run-messages <task-id> --issue MUL-123
multica issue cancel-task <task-id> --issue MUL-123
multica issue rerun-task <run-id> --issue MUL-123
multica issue rerun-task <run-id> --issue MUL-123 --fresh
```

向仍在进行的运行插话（仅限支持插话的运行）：

```bash
multica issue comment add MUL-123 --content-file note.md --steer <task-id>
multica issue comment add MUL-123 --content-file note.md --steer-active
```

评论正文里单独的 `@名称` 只是纯文本，CLI 会在 stderr 给出警告。要真正提及其他对象，请使用规范链接：

```text
[@名称](mention://agent/<id>)
```

只有运行中的智能体能给评论添加操作按钮，一条评论最多 3 个 `--action`：

```bash
multica issue comment add MUL-123 --content-file result.md --action status=done --action resolve
```

可用格式：`status=<key>`、`duplicate=<issue-id>`、`assign=<name|id|none>`、`priority=<urgent|high|medium|low|none>`、`resolve`。

如果 `issue comment add` 超时或连接中断，评论可能已经保存。在智能体运行中直接重试同一条命令是安全的：CLI 会依据运行、任务、父评论、内容、插话参数、操作、附件路径与文件内容生成幂等键，服务端返回已保存的评论而不会重复发送。其他场景可自行传入 `--idempotency-key <key>`。

### 批量更新与删除

```bash
multica issue batch update MUL-123 MUL-124 --priority high --add-label QA --dry-run
multica issue batch update MUL-123 MUL-124 --priority high --add-label QA
multica issue delete MUL-123
```

- `batch update` 支持状态、优先级、负责人、项目、日期、父任务、阶段、标签与属性；`--dry-run` 只预览不写入。每条任务分别返回 `updated`、`unchanged` 或带原因的 `skipped`；有任务被跳过时命令以非零状态退出，已成功的修改保留。
- `issue delete` 无法撤销：评论与附件被移除，进行中的运行被取消，自动化运行会标记为失败，子任务解除关联但不删除。`--yes` 跳过确认，`--dry-run` 只检查权限与范围。

### 时间线

```bash
multica issue timeline MUL-123 --action status_changed
multica issue timeline MUL-123 --activity-only --output json
multica issue timeline MUL-123 --since 2026-08-19T00:00:00Z
```

`issue get` 给出任务当前状态；`issue timeline` 按时间顺序列出状态、优先级、负责人、日期与关联关系的改动、唤醒事件与人工干预，并混排评论，适合回答“什么时候进入 in_review”“卡在当前状态多久了”。查看运行历史与结果请用 `issue runs`。

## 项目、自动化与环境

```bash
multica project create --title "618 活动" --lead "李雷" \
  --repo https://github.com/acme/campaign-site
multica project resource add <project-id> --type github_repo \
  --url https://github.com/acme/brand-assets --default-branch-hint main
multica project update <project-id> --clear-lead-agent

multica autopilot create --title "每周销售周报" --agent "运营助手" \
  --mode create_issue --issue-title-template "销售周报 {{date}}"
multica autopilot trigger-add <autopilot-id> --cron "0 9 * * 1" --timezone Asia/Shanghai
multica autopilot trigger-list <autopilot-id> --full-id
multica autopilot trigger-update <autopilot-id> <trigger-id> --enabled=false
multica autopilot get <autopilot-id> --output json
```

- `project create --workflow <id|name|default>` 在创建时选择工作流；省略或传 `default` 使用默认工作流。
- `--issue-title-template` 只替换 `{{date}}`（UTC，`YYYY-MM-DD`），其他 `{{...}}` 会被拒绝。
- 定时触发器的 `--timezone` 默认 UTC；`trigger-update` 未指定的字段保持原值。
- 用 `--kind webhook --event-filters-file filters.json` 给 Webhook 触发器设置事件过滤，用 `--clear-event-filters` 恢复接收全部事件，两者不能同时使用，详见 [自动化与聊天](autopilots.md)。

环境命令在智能体运行中使用，启动 `.multica/environments.toml` 中声明的环境：

```bash
multica env start web
multica env start web --wait=false
multica env list
multica env stop web
```

`env` 的完整写法是 `environment`。环境由守护进程托管，运行结束后继续运行，显示在任务侧栏，TTL 到期停止；`start` 会等环境能响应后打印网址。在开发者自己的电脑上请使用任务侧栏，而不是在终端运行这些命令。

## 智能体、Skill 与小队

```bash
multica agent create --name "运营助手" --runtime-id <runtime-id> \
  --description "负责周报与数据整理" --instructions "先核对数据口径，再写结论" \
  --conversation-starters '["本周数据怎么样？","帮我整理周报"]'
multica agent copy <agent-id>
multica agent tasks <agent-id>
```

- `agent create` 的 `--runtime-id` 必填；`--custom-env` 系列只在创建时可用，之后用 `agent env set` 整体替换，值为 `****` 的键保留原值；读取或写入都需要智能体所有者或工作区 owner/admin，每次读取都会记录。
- `agent copy` 默认名称为原名加 ` (copy)`；复制到其他运行时时必须同时指定 `--model`。`custom_env`、`mcp_config`、`runtime_config` 等机密配置不会复制；`--no-skills` 不复制 skill 绑定。
- `multica agent skills list|set|add|remove <agent-id>` 管理绑定的 skill：`--skill-ids`，`set` 全量替换，`add` 增量添加，`remove` 只移除指定项。
- `multica agent mcp list|add|enable|disable|remove <agent-id>` 分配工作区 MCP 服务；server id 从 `workspace mcp list` 获取，库中条目添加前不会生效，`disable` 只停止下发并保留分配。

```bash
multica skill import --file ./review-helper.skill
multica skill import --url <skill-url>
multica skill refresh <skill-id>
multica skill update <skill-id> --visibility members --visible-to <user-id>
```

- `skill import --url` 同名冲突时默认停止；可用 `--on-conflict stop|overwrite|rename|skip` 指定行为，`overwrite` 仅创建者本人可用。
- `skill refresh` 从托管来源就地更新，保留身份、分配、标签与创建者；本地修改会被覆盖。手动创建或压缩包导入的 skill 没有托管来源。

小队命令的完整参数可用 `multica squad --help` 查看，概览见 [小队与共享池](squads.md)。

## 守护进程、运行时与配置

```bash
multica daemon status
multica daemon status --output json
multica daemon logs -f
multica daemon restart
multica daemon autostart enable

multica runtime list
multica runtime rename <runtime-id> "设计部 Mac"
multica runtime concurrency <runtime-id> 4
multica runtime usage <runtime-id>
multica runtime update <runtime-id> --target-version <version> --wait
multica runtime profile create --display-name "内部 Claude 封装" \
  --command-name ccms --fixed-args '["start","q36"]' --runtime-type claude
```

- `runtime update --wait` 不会排队：运行时忙碌时直接失败；页面上的“更新”会等空闲，见 [守护进程与运行时](runtimes.md)。
- `daemon status --output json` 若带有 `profile_lock_held: true`，说明本地进程仍持有 profile 锁但健康端点不可用，此时 `daemon stop` 会报错退出。

### Profile 与配置

默认配置保存在 `~/.multica/config.json`。使用 `--profile <name>` 隔离另一套服务地址、令牌、默认工作区与守护进程状态：

```bash
multica setup self-host --profile staging \
  --server-url https://api.staging.example.com \
  --app-url https://app.staging.example.com
multica issue list --profile staging
```

命名 profile 保存在 `~/.multica/profiles/<name>/config.json`。查看当前值：

```bash
multica config show
multica config show --profile staging
```

## ID 与输出格式

- 任务使用 `MUL-123` 这样的键或完整 UUID，不接受 UUID 短前缀。
- 其他资源的 `list` 命令通常显示可复制的短 ID，并支持 `--full-id` 输出完整 UUID；短 ID 不唯一时，CLI 会要求增加字符或改用完整 UUID。运行的短 ID 还需要用 `--issue` 指明所属任务。
- 需要结构化结果时使用 `--output json`，脚本不要解析面向终端的表格：

```bash
multica issue list --output json
multica agent list --output json
```

## 命令总览

| 命令 | 用途 |
| --- | --- |
| `issue` | 创建、更新、分配与搜索任务；管理评论、订阅、标签、属性、时间线与执行记录 |
| `project` | 管理项目、项目资源、成员与项目工作流 |
| `inbox` | 列出、标为已读、归档或稍后提醒自己的通知 |
| `workflow`、`issue-status` | 管理工作流、状态目录与每个状态的处理人 |
| `label`、`property` | 管理标签与自定义属性 |
| `quick-action` | 管理并运行快捷操作 |
| `view` | 读取保存的视图，列出视图里的任务 |
| `doc` | 搜索、读取与编辑知识库文档、文件夹，查看历史与讨论 |
| `agent`、`skill`、`squad` | 管理智能体、skill 与小队 |
| `chat` | 搜索当前对话 |
| `autopilot` | 管理自动化、触发器与运行历史 |
| `workspace` | 创建、切换工作区与邀请成员 |
| `repo` | 管理工作区代码库，并检出到本机 |
| `daemon`、`runtime` | 启停守护进程，查看与管理运行时 |
| `env` | 启动、停止、列出环境（仅智能体运行中） |
| `mcp` | 运行指向工作区的本地 stdio MCP 桥接服务 |
| `attachment` | 上传或下载附件 |
| `user profile` | 查看或更新个人资料 |
| `auth`、`login`、`setup` | 登录、认证状态与初始化连接 |
| `config` | 查看或修改当前 profile 的本地配置 |
| `update`、`version` | 更新 CLI 或查看版本 |

所有命令都接受全局参数 `--server-url`、`--workspace-id`、`--profile` 与 `--debug`。`--output` 由各命令单独注册，默认格式因命令而异：`list` 类默认表格，`get`、`create` 类多默认 JSON。完整参数以 `multica <command> --help` 为准。

## 智能体调用与安全提醒

- 智能体运行时环境里有 `MULTICA_TOKEN`，绑定该智能体与该次运行；智能体可在运行中用 `multica` 查询并更新任务、评论、文档、自动化等。
- 遇到 HTTP 401、403 或 5xx 时，如果错误提示末尾带有 `(HTTP 401, request_id=...)` 这样的诊断信息，求助时只需分享这一段。代理可能改写 CLI 生成的请求 ID。**不要公开 `--debug` 输出**，其中可能包含网址路径与响应正文。
- **CLI 配置文件包含可代表你访问 Multica 的令牌**，不要提交到代码库、上传到日志或与他人共享。
- 附件上传：`issue create`、`issue update`、`issue comment add`、`issue question ask` 的每个 `--attachment` 只接受一个完整文件路径；多个文件重复写参数，不要用逗号拼接。
- 下载附件：`multica attachment download <attachment-id> -o ./attachments`，省略 `-o` 保存到当前目录，同名文件会被覆盖；下载超过 100 MiB 或字节数不符会在写入前报错。

## 常见问题

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 终端找不到 `multica` | 安装目录不在 `PATH` | 按安装脚本提示执行 `export PATH`，或打开新终端 |
| `setup` 提示服务不可达 | 地址错误或 `/health` 被拦截 | 确认 `<server-url>/health` 返回 200 |
| 命令提示未选择工作区 | 没有默认工作区 | `multica workspace switch <slug>` 或传 `--workspace-id` |
| 短 ID 报歧义 | 短 ID 不唯一 | 多写几位或使用 `--full-id` 得到完整 UUID |
| `issue create` 被拒绝 | 已有同名未关闭任务 | 更新已有任务，或加 `--allow-duplicate` |
| 评论发送超时但可能已保存 | 连接中断 | 在智能体运行中重试同一命令，或使用 `--idempotency-key` |
| `runtime update` 立即失败 | 加了 `--wait` 时运行时忙碌 | 等运行结束，或改用页面上的排队更新 |

## 接下来

- 了解任务与运行状态：[任务与运行](issues.md)。
- 了解自动化的触发与模板：[自动化与聊天](autopilots.md)。
- 了解守护进程与运行时参数：[守护进程与运行时](runtimes.md)。
