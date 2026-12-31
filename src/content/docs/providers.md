## Multica 与工具的关系

Multica 支持 **31 款** AI 编程工具。它不替代你正在用的工具：运行时调用电脑上已经安装并登录的工具，再把执行进度与结果写回任务。

已经在用其中一款的，通常直接沿用。还没定的话，看四件事：

- 电脑上是否已经安装并登录；
- 账号可以使用哪些模型；
- 是否需要由 Multica 代为配置 MCP；
- 团队要复用哪些 skill，以及它们注入到哪里。

Multica 不自带模型。工具负责模型选择与调用，Multica 负责记录、调度与协作。**不支持 Gemini CLI**，它已从内置工具中移除。

## 31 款工具对照

| 工具 | 检测命令 | 可选模型 | Multica 管理 MCP | Skill 注入位置 | 插话最低版本 |
| --- | --- | --- | --- | --- | --- |
| Antigravity | `agy` | 可 | 支持 | `.agents/skills/` | 1.4.8 |
| Claude Code | `claude` | 可 | 支持 | `.claude/skills/` | 2.1.110 |
| CodeBuddy | `codebuddy` | 可 | 支持 | `.codebuddy/skills/` | — |
| CodeArts | `codearts` | 可 | 支持 | `.codeartsdoer/skills/` | — |
| Codex | `codex` | 可 | 支持 | `$CODEX_HOME/skills/` | 0.100.0 |
| GitHub Copilot CLI | `copilot` | 可 | 使用工具自身 | `.github/skills/` | — |
| Cursor Agent | `cursor-agent` | 可 | 支持 | `.cursor/skills/` | 2026.10.14 |
| DeepSeek Harness | `dsh` | 可 | 支持 | `.dsh/skills/` | — |
| DevEco Code | `deveco` | 可 | 使用工具自身 | `.deveco/skills/` | — |
| Grok | `grok` | 可 | 支持 | `.grok/skills/` | 1.0.14 |
| Hermes | `hermes` | 可 | 支持 | 单次执行的 `HERMES_HOME/skills/` | 0.22.3 |
| Kimi CLI | `kimi` | 可 | 支持 | `.kimi/skills/` | — |
| Kiro CLI | `kiro-cli` | 可 | 支持 | `.kiro/skills/` | 2.33.0 |
| MiniMax Code | `mcode` | 可 | 支持 | `.minimax/skills/` | 0.7.4 |
| Muse Code | `muse` | 可 | 使用工具自身 | `.agents/skills/` | — |
| Devin CLI | `devin` | 可 | 支持 | `.devin/skills/` | — |
| OpenClaw | `openclaw` | 可 | 支持 | `skills/` | — |
| OpenCode | `opencode` | 可 | 支持 | `.opencode/skills/` | 2.2.7 |
| Pi | `pi` | 可 | 支持 | `.pi/skills/` | 1.4.0 |
| Oh-My-Pi | `omp` | 可 | 支持 | `.omp/skills/` | — |
| Qoder CLI | `qodercli` | 可 | 支持 | `.qoder/skills/` | — |
| Qoder CN CLI | `qoderclicn` | 可 | 支持 | `.qoder/skills/` | — |
| Qwen Code | `qwen` | 可 | 支持 | `.qwen/skills/` | — |
| QwenPaw | `qwenpaw` | 由工具管理 | 支持 | 单次执行的工作区 `skills/` | — |
| Amp | `amp` | 仅模式 | 使用工具自身 | `.agents/skills/` | — |
| Factory Droid | `droid` | 可 | 使用工具自身 | `.factory/skills/` | — |
| Reasonix | `reasonix` | 可 | 支持 | `.reasonix/skills/` | — |
| Trae CLI | `traecli` | 可 | 支持 | `.traecli/skills/` | — |
| Dim | `dim` | 可 | 支持 | — | — |
| ZeroClaw | `zeroclaw` | 由工具管理 | 使用工具自身 | — | — |
| ZCode | `zcode` / ZCode Desktop | 可 | 支持 | `.zcode/skills/` | — |

列说明：

- **会话恢复**：表中全部 31 款工具都支持在后续执行中继续已有会话，前提是原会话仍在，且运行由能访问它的运行时执行。
- **Multica 管理 MCP**：指可以在智能体配置里填写 MCP server，由 Multica 在执行前传给工具。标记“使用工具自身”的工具不会因为保存了配置就自动获得 MCP 能力。
- **可选模型**：创建智能体时，模型列表来自对应运行时。留空则使用工具或本机配置的默认模型。
- **插话最低版本**：只有达到最低版本的 10 款工具支持在运行中追加指令；其余工具只能排队或停止后重来。

## 接入一款工具

1. 在那台电脑上安装并登录工具，确认在终端里直接运行它的检测命令可以工作。
2. 确认守护进程正在运行：

```bash
curl -fsSL https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.sh | bash
multica setup
```

Windows 上第一条换成：

```powershell
irm https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.ps1 | iex
multica setup
```

3. 在“运行时”页面确认这台电脑下出现该工具，或运行 `multica runtime list`。守护进程运行期间每两分钟检查一次新工具。
4. 在这个运行时上创建智能体，再分配任务。

如果工具安装在守护进程 `PATH` 找不到的位置，可以用 `MULTICA_<PREFIX>_PATH` 指向可执行文件。一台电脑可以挂多款工具，一个工作区也可以接入多台电脑：一台机器跑 Claude Code，另一台跑 Codex 或 Kimi，都能出现在同一张看板上。

## 插话支持

给正在工作的运行插话，不必等下一轮。这需要工具支持，且版本不低于表中要求。使用上有几点差异：

- **OpenCode** 需要使用支持插话的内置 ACP 通信方式；自定义命令、自定义运行参数与强制使用 `run` 的方式不支持插话。
- **Antigravity 与 Cursor Agent** 的插话依赖 Multica 放在运行工作目录中的钩子文件（`.agents/hooks.json` 或 `.cursor/hooks.json`），运行结束时删除。它们还要求运行时不在 Windows 上，且工作目录是守护进程管理的目录，或 `worktree` 模式的本地目录。`in_place` 模式的本地目录、指向代码库子目录的本地目录，以及已有自己钩子文件的工作目录都无法插话。
- 其他工具或更低版本不会出现“插话到当前运行”：回复会在当前运行结束后作为新一轮处理，或者你停止当前运行后重来。

## 模型来源与覆盖

- 创建智能体时，模型列表来自对应运行时的当前发现结果。有的工具给出固定名称，有的按本机配置、登录账号与订阅权益返回可用模型。
- 在智能体里选择模型会覆盖工具的默认值；留空使用工具或本地 CLI 的默认配置。
- 各工具的模型名称不通用。更换工具后，原来的模型值在新工具中无效，需要重新选择。
- **Antigravity**：`agy models` 中的推理变体显示为独立模型；Multica 不提供单独的思考设置，如果在自定义参数里传入 `--effort`，Antigravity 会检查它与模型是否兼容。
- **Amp**：模型字段用于选择 Amp 模式（例如 `high`），不是底层模型 ID；留空使用默认模式。还需要在守护进程或智能体环境中设置 `AMP_API_KEY`，只有交互式登录记录不够。
- **QwenPaw 与 ZeroClaw**：不接受在 Multica 侧选择模型，选择框显示“由运行时管理”，模型在工具自身配置里选；模型列表为空是正常现象。
- **Kiro CLI**：创建与设置页面中的“思考”来自所选模型支持的 effort 档位，不选择则沿用 Kiro 自身设置。
- **DeepSeek Harness**：模型目录由运行时提供，模型 ID 采用 `provider/model` 形式，例如 `deepseek-official/deepseek-chat`，请从列表中选择完整 ID。
- **Devin**：通过本机 ACP 运行，模型列表可能包含账号无权使用的模型；可选择完整模型 ID、无歧义的会话模型名称或系列别名。Multica 会拒绝回退到其他系列。Devin 优先读取 `WINDSURF_API_KEY`，否则使用 `devin auth login` 保存的凭据；如果默认会话模式是 `plan`，需要先在 Devin 中切到可编辑模式再派发修改文件的任务。

## 会话恢复

所有内置工具都声明支持会话恢复，但实现上有差异：

- Multica 保存工具返回的会话标识；下一次在同一任务中继续工作时，运行时先尝试恢复会话，恢复不了就新建。
- **MiniMax Code** 自 0.1.3 起通过 ACP 声明会话加载能力；旧版 CLI 后续执行会新建会话。
- **Pi** 保存本地会话文件路径，更依赖原来的电脑与文件。内置 Pi 运行时在本地目录资源创建新工作树后，会保留 Multica 管理的会话历史，并在恢复前更新其中记录的工作目录。自定义命令与管理目录之外的会话不会被迁移。
- **Claude Code 与内置 Qoder CLI** 在本地目录新工作树上继续同一分支时，会在恢复前把先前的非空会话记录复制到新目录对应的项目存储中。Qoder 的 `--config-dir` 优先于 `QODER_CONFIG_DIR`，都没有时使用 `~/.qoder`。Qoder CN CLI、自定义 Qoder 命令与空会话记录不会迁移，而是开启新会话。

## MCP 配置差异

- **Amp、Factory Droid、GitHub Copilot CLI、DevEco Code、Muse Code、ZeroClaw** 暂不读取智能体中的 MCP 配置，创建智能体时不显示这一项。
- **Pi** 需要 0.99.0 或更高版本才会收到受管 MCP 配置；旧版仍可运行未配置 MCP 的智能体。
- **Antigravity** 需要 `agy` 1.5.31 或更高版本；它只连接本地 stdio 与 Streamable HTTP 的 MCP server，旧版 SSE 不会加入本次运行，智能体会收到 server 不可用的提示。
- **Claude Code**：只写了 `url` 没有写 `type` 的 server 会按 Streamable HTTP 处理；旧版 SSE 请写明 `"type": "sse"`。因配置问题跳过某个 server 时，运行记录会写明是哪个 server 及原因。
- **Devin** 通过本机 ACP 运行，支持 stdio MCP；只有 CLI 声明支持时才传入 HTTP/SSE 配置。

**安全提醒**：MCP server 的命令、参数和环境变量会随智能体配置保存在服务器端。不要把不需要共享的本地凭据直接写入配置。

## Skill 注入方式

执行开始前，Multica 把智能体绑定的 skill 写入对应目录，工具用自己的原生机制发现它们。

- 代码库里原有的 skill 不会被覆盖；名称冲突时，Multica 会给注入的副本换一个目录名，执行结束后只清理自己创建的文件。
- **Codex** 使用单次执行的 `CODEX_HOME`，不会写入系统级 Codex 目录。
- **Hermes** 使用单次执行的 `HERMES_HOME`。已有本地配置仍可读取，但绑定的 skill 与会话数据按运行隔离；这套隔离只在智能体绑定了 skill 时启用，没有绑定 skill 的运行使用本机原有主目录。
- **OpenClaw** 使用当前执行工作目录下的 `skills/`，并由单次执行配置把该目录设为工作区。
- **Devin** 的全局 skill 按顺序从 `$XDG_CONFIG_HOME/devin/skills`（默认 `~/.config/devin/skills`，Windows 为 `%APPDATA%\devin\skills`）、旧版 `cognition/skills`、`~/.codeium/<channel>/skills`（依次为 `windsurf`、`windsurf-next`、`windsurf-insiders`）与 `~/.agents/skills` 导入，同名时以前面的目录为准。
- **Oh-My-Pi** 的继承列表与从运行时复制遵循启动命令选定的 profile 及其 skill 筛选配置。
- **Claude Code** 在守护进程环境中 `CLAUDE_CONFIG_DIR` 为绝对路径时，会从该目录列出与导入用户及插件技能；扫描器读不到只在启动包装脚本里设置的路径。

## 如何选择

| 你的情况 | 建议 |
| --- | --- |
| 已在使用 Claude Code、Codex、Cursor 或 Antigravity | 直接沿用，它们对模型、MCP、会话与插话的支持最完整 |
| 团队需要统一管理 MCP | 选择“Multica 管理 MCP”为“支持”的工具 |
| 希望在运行中追加指令 | 确认工具版本达到表中的插话最低版本 |
| 使用多台机器或多款工具 | 每台机器安装守护进程，每款工具单独成为运行时，在智能体里按需绑定 |
| 只有 Amp 账号 | 设置 `AMP_API_KEY`，理解模型字段选择的是模式 |
| 需要原生沙箱 | 查看 [安全与权限](security.md) 中关于 Codex 与 Claude Code 的说明 |

## 常见问题

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| 运行时列表里没有某款工具 | 未安装、未登录，或不在守护进程的 `PATH` 中 | 在终端直接运行检测命令；必要时设置 `MULTICA_<PREFIX>_PATH` |
| 新建智能体时模型列表为空 | 运行时离线、工具未登录，或工具由自身管理模型 | 确认运行时在线；QwenPaw 与 ZeroClaw 列表为空是正常的 |
| 无法选择思考强度 | 工具或模型未返回 effort 档位 | 保持默认，或换用支持的工具与模型 |
| 看不到 MCP 配置项 | 该工具暂不读取智能体 MCP 配置 | 在工具自身配置里维护，或换用支持的工具 |
| 无法插话 | 版本低于最低要求，或工作目录不符合限制 | 升级工具，或停止当前运行后重新发送 |
| 更换工具后模型无效 | 模型名称不通用 | 重新选择新工具支持的模型 |
| 会话没有恢复 | 原会话不存在、换了机器，或工具版本过旧 | 新会话会继续执行，必要时在任务里补充上下文 |

## 接下来

- 理解守护进程如何发现与调度工具：[守护进程与运行时](runtimes.md)。
- 配置 Skill 注入内容：[Skills 与上下文](skills.md)。
- 查看运行日志与重试规则：[任务与运行](issues.md)。
