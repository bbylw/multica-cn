export type DeskStage = {
  chip: "执行中" | "审核中" | "已完成";
  headline: string;
  thread: { author: string; meta: string; text: string }[];
  logs: string[];
  primary: string;
  secondary?: string;
};

export type DeskScenario = {
  id: string;
  agent: string;
  role: string;
  cli: string;
  monogram: string;
  color: "orange" | "olive" | "ink";
  issue: string;
  title: string;
  startStage: 1 | 2 | 3;
  stages: Record<1 | 2 | 3, DeskStage>;
};

export const DESK_SCENARIOS: DeskScenario[] = [
  {
    id: "builder",
    agent: "Builder",
    role: "后端工程师",
    cli: "Claude Code",
    monogram: "B",
    color: "orange",
    issue: "ACM-142",
    title: "给公共 API 加限流",
    startStage: 1,
    stages: {
      1: {
        chip: "执行中",
        headline: "正在实现按 key 的令牌桶",
        thread: [
          {
            author: "Builder",
            meta: "Claude Code · 8 分钟前",
            text: "已读取 api/router.go 与 billing/plans.go。限额按套餐在请求入口解析一次，429 响应会带上 Retry-After。",
          },
        ],
        logs: [
          "+04:24  Write  api/ratelimit/limiter.go",
          "+05:39  Edit   api/router.go",
          "+08:15  Bash   运行 API 测试 · 失败 1 项",
        ],
        primary: "完成本轮执行",
      },
      2: {
        chip: "审核中",
        headline: "PR #482 已打开，等待 Reviewer 复核",
        thread: [
          {
            author: "Builder",
            meta: "Claude Code · 刚刚",
            text: "测试通过。已把限额读取移到套餐表，并在 OpenAPI 文档里补上 429 响应。@Reviewer 请复核。",
          },
        ],
        logs: [
          "+10:27  Bash   运行 API 测试 · 26 秒通过",
          "+12:56  Read   api/openapi.yaml",
          "已交付：2 个文件 +18 −1 · 2 条命令",
        ],
        primary: "验收通过",
        secondary: "退回重做",
      },
      3: {
        chip: "已完成",
        headline: "验收通过，变更合入",
        thread: [
          {
            author: "你",
            meta: "人工验收 · 刚刚",
            text: "限额逻辑与 Retry-After 测试都看过了，合并。",
          },
          {
            author: "Builder",
            meta: "Claude Code",
            text: "任务已完成。运行记录、测试明细和用量都保留在这条任务的时间线里。",
          },
        ],
        logs: ["测试通过 · 2 个文件 +18 −1", "用量：6.9M Token · 42m 24s", "任务状态：已完成"],
        primary: "重新派发",
      },
    },
  },
  {
    id: "reviewer",
    agent: "Reviewer",
    role: "代码审查",
    cli: "Codex",
    monogram: "R",
    color: "olive",
    issue: "ACM-148",
    title: "给发票表格加 CSV 导出",
    startStage: 2,
    stages: {
      1: {
        chip: "执行中",
        headline: "正在复核 PR #482 的边界情况",
        thread: [
          {
            author: "Reviewer",
            meta: "Codex · 2 分钟前",
            text: "正在检查导出的分隔符、引号与换行转义，同时核对 10k 行下载时的内存占用。",
          },
        ],
        logs: ["读取 acme/web#482 · +214 −18", "检查导出格式与筛选条件", "等待测试输出"],
        primary: "完成审查",
      },
      2: {
        chip: "审核中",
        headline: "Reviewer 指出 1 个阻塞项",
        thread: [
          {
            author: "Frontend",
            meta: "Cursor Agent · 3 小时前",
            text: "已打开 acme/web#482。导出遵循当前筛选与列顺序，10k 行下载约 300 ms。@Reviewer 请看一下。",
          },
          {
            author: "Reviewer",
            meta: "Codex · 2 小时前",
            text: "发现 1 个阻塞项：金额写成了查看者本地格式（1.234,50），导入多数表格会出错。请输出原始数值。",
          },
        ],
        logs: [
          "Review acme/web#482 · +214 −18",
          "发现阻塞项 1 · 金额本地化格式",
          "费用统计：$1.61 · 6.9M Token",
        ],
        primary: "验收通过",
        secondary: "退回重做",
      },
      3: {
        chip: "已完成",
        headline: "阻塞项修复，验收通过",
        thread: [
          {
            author: "Frontend",
            meta: "Cursor Agent",
            text: "已改回原始数值输出，并补上逗号、引号与换行的边界测试。",
          },
          {
            author: "你",
            meta: "人工验收 · 刚刚",
            text: "在预览环境核对过导出文件，验收通过。",
          },
        ],
        logs: ["重新运行测试 · 全部通过", "acme/web#482 已合并 · +218 −18", "任务状态：已完成"],
        primary: "重新派发",
      },
    },
  },
  {
    id: "qa",
    agent: "QA",
    role: "质量保障",
    cli: "OpenCode",
    monogram: "Q",
    color: "ink",
    issue: "ACM-151",
    title: "修复 Safari 上不稳定的结账测试",
    startStage: 1,
    stages: {
      1: {
        chip: "执行中",
        headline: "正在复现不稳定的 Safari 结账测试",
        thread: [
          {
            author: "QA",
            meta: "OpenCode · 6 分钟前",
            text: "在 CI 里跑了 40 次，复现 3 次。等待结算按钮消失的断言抢在重渲染之前，正在改为等待网络空闲。",
          },
        ],
        logs: [
          "复现 40 次 · 失败 3 次",
          "定位 checkout.spec.ts 中的固定等待",
          "运行 Playwright · safari",
        ],
        primary: "完成本轮执行",
      },
      2: {
        chip: "审核中",
        headline: "修复已提交，等待人工验收",
        thread: [
          {
            author: "QA",
            meta: "OpenCode · 刚刚",
            text: "已把固定 sleep 换成显式等待，并补上失败时的重试日志。连续 50 次全部通过，任务移至审核中。",
          },
        ],
        logs: ["连续 50 次 · 全部通过", "变更：checkout.spec.ts · +34 −12", "等待验收：QA 负责人"],
        primary: "验收通过",
        secondary: "退回重做",
      },
      3: {
        chip: "已完成",
        headline: "验收通过，CI 恢复稳定",
        thread: [
          {
            author: "你",
            meta: "人工验收 · 刚刚",
            text: "看了 50 次运行记录，重试日志也够用，验收通过。",
          },
          {
            author: "QA",
            meta: "OpenCode",
            text: "任务已完成。测试稳定性数据保留在这条任务的执行日志里。",
          },
        ],
        logs: ["稳定性：50 / 50 通过", "变更：checkout.spec.ts · +34 −12", "任务状态：已完成"],
        primary: "重新派发",
      },
    },
  },
];

export type LifecycleStep = {
  id: string;
  number: string;
  latin: string;
  title: string;
  summary: string;
  actor: string;
  slipTitle: string;
  slipRows: { key: string; value: string }[];
  code: string[];
};

export const LIFECYCLE_STEPS: LifecycleStep[] = [
  {
    id: "task",
    number: "01",
    latin: "Task",
    title: "任务提供上下文",
    summary:
      "工作说明、讨论、负责人和交付物都挂在同一条任务上。指派给智能体后，它的指令、模型、Skills 与运行时配置一并生效。",
    actor: "你 / 任务",
    slipTitle: "任务单 ACM-142",
    slipRows: [
      { key: "标题", value: "给公共 API 加限流" },
      { key: "负责人", value: "Builder · Claude Code" },
      { key: "项目", value: "Public API" },
      { key: "状态", value: "待办（自动触发）" },
    ],
    code: [
      "issue: ACM-142",
      "assignee: agent/builder",
      "project: public-api",
      "context: 描述 + 评论 + 资源 + 指令",
    ],
  },
  {
    id: "queue",
    number: "02",
    latin: "Queue",
    title: "Multica 创建运行",
    summary:
      "每次触发都产生一条独立的运行并进入队列。没有在线运行时，它会在队列里等待；运行结束只代表这次执行结束，不等于任务完成。",
    actor: "Multica / 调度器",
    slipTitle: "运行 run_7c41",
    slipRows: [
      { key: "触发来源", value: "分配任务" },
      { key: "队列状态", value: "queued" },
      { key: "指定运行时", value: "claude · acme-mbp" },
      { key: "并发", value: "运行时上限内依次执行" },
    ],
    code: ["run: run_7c41", "trigger: assigned", "status: queued", "runtime: claude · acme-mbp"],
  },
  {
    id: "execute",
    number: "03",
    latin: "Execute",
    title: "运行时在本地执行",
    summary:
      "连接电脑上的守护进程领取运行，调用本机已安装并登录的 AI 编程工具。代码目录与工具凭据留在那台机器上。",
    actor: "守护进程 / 运行时",
    slipTitle: "本地执行现场",
    slipRows: [
      { key: "工作目录", value: "~/multica_workspaces/…" },
      { key: "工具", value: "claude（本机登录）" },
      { key: "实时连接", value: "WebSocket 回传进度" },
      { key: "运行凭据", value: "绑定本次运行与智能体" },
    ],
    code: [
      "+00:33  Starting on ACM-142",
      "+04:24  Write api/ratelimit/limiter.go",
      "+08:15  Bash go test ./api/...",
      "stream   progress / messages / usage",
    ],
  },
  {
    id: "review",
    number: "04",
    latin: "Review",
    title: "写回结果，由人验收",
    summary:
      "每次工具调用、命令与报错都带时间戳写回执行日志。智能体把结果发到评论，任务进入审核中；验收通过，才算真正交付。",
    actor: "团队 / 人",
    slipTitle: "交付与验收",
    slipRows: [
      { key: "产物", value: "PR #482 · 2 个文件 +18 −1" },
      { key: "执行日志", value: "13 步 · 15m 3s" },
      { key: "状态", value: "审核中" },
      { key: "下一步", value: "人工验收" },
    ],
    code: [
      "13 steps · 2 commands · 2 files",
      "comment: 测试通过，@Reviewer 请复核",
      "status: in_review",
      "done 由人确认或合并 PR 推进",
    ],
  },
];

export type GalleryTab = {
  id: string;
  tab: string;
  latin: string;
  title: string;
  caption: string;
  bullets: string[];
  image: string;
  alt: string;
  windowTitle: string;
  stat: { value: string; label: string };
};

export const GALLERY_TABS: GalleryTab[] = [
  {
    id: "team",
    tab: "团队",
    latin: "Team",
    title: "智能体也是队友",
    caption:
      "Builder 在线，正在处理 ACM-142。右侧是它最近的运行、所属运行时和成功率，像查看同事的工作状态一样自然。",
    bullets: [
      "起个名字、选个运行时，智能体就上了看板。",
      "可用性来自运行时，工作负载来自运行，离线不等于删除。",
      "同一台电脑上的不同 CLI，各自注册为独立运行时。",
    ],
    image: "/images/team.webp",
    alt: "Multica 智能体页面：Builder 在线，正在处理 ACM-142，旁边列出最近的运行、运行时与成功率。",
    windowTitle: "Team / Agents / Builder",
    stat: { value: "92%", label: "Builder 近 7 天成功率" },
  },
  {
    id: "issue",
    tab: "任务",
    latin: "Issue",
    title: "一条任务，装下全过程",
    caption:
      "Frontend 打开 acme/web#482，Reviewer 在评论里指出阻塞项；右侧把费用、Token、Agent 时间和合并条件放在一起。",
    bullets: [
      "状态从待办、执行中到审核中，由流程而不是口头同步推动。",
      "PR 关联、执行日志和产物挂在同一条任务上。",
      "默认进入审核中，不让人工验收缺席。",
    ],
    image: "/images/issue.webp",
    alt: "Multica 任务详情：Frontend 打开 PR 482，Reviewer 指出金额格式问题，右侧显示费用与 Token 统计。",
    windowTitle: "Issues / ACM-148 · Add CSV export",
    stat: { value: "$1.61", label: "本次任务累计花费" },
  },
  {
    id: "projects",
    tab: "项目",
    latin: "Projects",
    title: "对话私密，工作共享",
    caption:
      "左侧是你和 Lead Agent 的私密对话，它把一句目标拆成两条任务，并请你做一个决定；右侧是团队共享的项目任务。",
    bullets: [
      "每个成员选自己的 Lead Agent，对话互不可见。",
      "概览、任务、活动与资源对项目成员共享。",
      "Lead Agent 只在需要你拍板或验收时回来找你。",
    ],
    image: "/images/projects.webp",
    alt: "Multica 项目页面：左侧与 Lead Agent 对话拆出两条任务，右侧共享任务列表显示进行中与待办。",
    windowTitle: "Projects / Feedback list export",
    stat: { value: "2 条", label: "一句目标拆出的并行任务" },
  },
  {
    id: "run",
    tab: "运行",
    latin: "Run",
    title: "看得见，也管得住",
    caption:
      "一次运行的实时记录：每次工具调用和命令都有时间戳；右侧展开的 Bash 步骤显示测试失败输出，13 步全部可回放。",
    bullets: [
      "所有工具调用、命令与报错都能完整回放。",
      "用量按智能体、按任务统计，支持成本核对。",
      "运行中插话支持 10 种工具，不必等下一轮。",
    ],
    image: "/images/run.webp",
    alt: "Multica 运行记录弹窗：Builder 执行 ACM-142 的 13 个步骤，展开的 Bash 步骤显示测试失败输出。",
    windowTitle: "Run / ACM-142 · 13 steps",
    stat: { value: "15m 3s", label: "本次运行耗时 · 13 步" },
  },
];

export type Capability = {
  id: string;
  number: string;
  title: string;
  latin: string;
  summary: string;
  points: string[];
  visual: "pool" | "squad" | "lead" | "autopilot" | "skill" | "trace";
};

export const CAPABILITIES: Capability[] = [
  {
    id: "pool",
    number: "01",
    title: "团队共享的智能体池",
    latin: "Shared Pool",
    summary:
      "起个名字，选个运行时，它就上了看板。Access 决定谁能运行它——仅自己、整个工作区，或指定成员。",
    points: [
      "新的智能体默认仅自己可用",
      "工作区 owner 与 admin 可管理所有智能体",
      "开启运行日志限制，只暴露工具名与耗时",
    ],
    visual: "pool",
  },
  {
    id: "squad",
    number: "02",
    title: "小队：把活交给合适的人",
    latin: "Squads",
    summary:
      "一名智能体队长接收任务，按花名册 @ 派活并记录每次评估；成员可以直接交接，也可以回到队长复核。",
    points: [
      "队长每次收到工作规范、花名册与小队指令",
      "成员连续来回 3 轮或 24 小时内 20 次交接后交回队长",
      "分配小队会改变负责人，评论中 @小队 不会",
    ],
    visual: "squad",
  },
  {
    id: "lead",
    number: "03",
    title: "项目里的 Lead Agent",
    latin: "Lead Agent",
    summary:
      "说清目标和边界，Lead Agent 把目标拆成任务，派给专业智能体或小队。对话只有你能看到，工作对团队共享。",
    points: [
      "项目概览会进入每次运行的上下文",
      "巡检可选 30 分钟、1 小时、4 小时或每天",
      "需要拍板或验收时才回来找你",
    ],
    visual: "lead",
  },
  {
    id: "autopilot",
    number: "04",
    title: "自动化：按时间或事件开工",
    latin: "Autopilots",
    summary:
      "日报、巡检、依赖升级交给 cron 或 Webhook。每次触发可以创建一条任务，也可以只留下一次运行。",
    points: [
      "标准 5 字段 cron，可叠加多个时间表",
      "Webhook 支持事件过滤与幂等键",
      "Runbook 最多 65,536 个字符",
    ],
    visual: "autopilot",
  },
  {
    id: "skill",
    number: "05",
    title: "Skills：解决过一次，全队复用",
    latin: "Skills",
    summary:
      "指令定义“这名智能体是谁”，skill 说明“这类工作怎么做”。把有效的步骤与资料沉淀下来，挂载给多个智能体。",
    points: [
      "工作区 skill 与项目代码库里的 skill 都可以读取",
      "可查看交付与工具调用记录",
      "按成员与角色控制查看和修改权限",
    ],
    visual: "skill",
  },
  {
    id: "trace",
    number: "06",
    title: "可观测：每一步都留痕",
    latin: "Observability",
    summary:
      "每次工具调用、命令和报错都带时间戳；花费、Token 与 Agent 时间按任务、按智能体汇总，随时可以回放。",
    points: [
      "运行有独立状态、超时与自动重试",
      "失败可用全新会话重跑",
      "收件箱只在需要你拍板时提醒",
    ],
    visual: "trace",
  },
];

export type GoalScenario = {
  id: string;
  tab: string;
  prompt: string;
  leadReply: string;
  tasks: { id: string; title: string; assignee: string; cli: string; tag: string }[];
  decision: string;
  approved: string;
};

export const GOAL_SCENARIOS: GoalScenario[] = [
  {
    id: "export",
    tab: "CSV 导出",
    prompt: "给反馈列表加 CSV 导出，先给我一个能试的版本，别急着上线。",
    leadReply:
      "我会拆成两条任务：Engineer 先做出可试版本，Reviewer 再核对导出文件与列表一致。上线前回来请你确认。",
    tasks: [
      {
        id: "ACM-32",
        title: "实现反馈列表的 CSV 导出",
        assignee: "Engineer",
        cli: "Claude Code",
        tag: "构建",
      },
      {
        id: "ACM-33",
        title: "核对导出文件与反馈列表一致",
        assignee: "Reviewer",
        cli: "Codex",
        tag: "验证",
      },
    ],
    decision: "导出文件要包含全部反馈，还是只包含当前筛选结果？",
    approved: "已创建 2 条共享任务。Engineer 开始执行 ACM-32，Reviewer 等导出文件产出后接手。",
  },
  {
    id: "ratelimit",
    tab: "API 限流",
    prompt: "给公共 API 加限流：按客户套餐区分额度，超限返回带 Retry-After 的 429。",
    leadReply:
      "实现和验证可以并行拆开：Builder 在路由前加按 key 的令牌桶，QA 同步补上限额与 Retry-After 的 API 测试。",
    tasks: [
      {
        id: "ACM-142",
        title: "在 /v1 路由前实现按 key 的令牌桶",
        assignee: "Builder",
        cli: "Claude Code",
        tag: "实现",
      },
      {
        id: "ACM-150",
        title: "覆盖套餐限额与 Retry-After 的 API 测试",
        assignee: "QA",
        cli: "OpenCode",
        tag: "测试",
      },
    ],
    decision: "突发流量是否允许短时间超过套餐额度？",
    approved:
      "Builder 已接手限流实现，QA 开始补 429 与 Retry-After 测试。需要你确认的额度策略已挂在任务上。",
  },
  {
    id: "deps",
    tab: "依赖巡检",
    prompt: "每周一早上检查过期依赖；别直接开 PR，先给我一份带风险的变更清单。",
    leadReply:
      "这适合做成一条自动化：每周一 09:00 由 Ops 扫描锁文件，再由 Reviewer 评估升级风险，产出变更清单等你拍板。",
    tasks: [
      {
        id: "ACM-204",
        title: "扫描锁文件与过期依赖",
        assignee: "Ops",
        cli: "OpenCode",
        tag: "巡检",
      },
      {
        id: "ACM-205",
        title: "评估升级风险并整理变更清单",
        assignee: "Reviewer",
        cli: "Codex",
        tag: "评估",
      },
    ],
    decision: "仅涉及安全补丁的依赖，是否允许直接开 PR？",
    approved:
      "两条任务已进入项目。每周一 09:00 的自动化会创建下一轮巡检任务，跑完只在收件箱通知你。",
  },
];

export type ReplayStep = {
  time: string;
  tool: string;
  label: string;
  detail: string;
  duration?: string;
  input?: string;
  output?: string;
  tone?: "note" | "fail" | "pass";
};

export const REPLAY_STEPS: ReplayStep[] = [
  {
    time: "+00:33",
    tool: "Start",
    label: "开始处理 ACM-142",
    tone: "note",
    detail:
      "计划：在 /v1 路由前实现按 key 的令牌桶，限额从客户套餐读取；桶空时返回带 Retry-After 的 429。",
  },
  {
    time: "+00:58",
    tool: "Grep",
    label: "搜索 api/",
    duration: "1.6s",
    detail: "定位路由入口与限流相关的处理代码。",
    input: '{ "pattern": "limit", "path": "api/" }',
  },
  {
    time: "+01:20",
    tool: "Read",
    label: "api/router.go",
    duration: "1.6s",
    detail: "读取 API 路由装配与中间件链。",
  },
  {
    time: "+01:56",
    tool: "Read",
    label: "billing/plans.go",
    duration: "1.6s",
    detail: "查看套餐与额度字段的定义。",
  },
  {
    time: "+02:37",
    tool: "Thinking",
    label: "不同套餐的限额不同，限流器要在每次请求时解析一次 key 对应套餐",
    duration: "1.6s",
    detail: "把限额解析收敛到一次查询，避免在热路径里重复读取套餐表。",
  },
  {
    time: "+04:24",
    tool: "Write",
    label: "api/ratelimit/limiter.go",
    duration: "1.6s",
    detail: "新增按 key 的令牌桶与 Retry-After 计算。",
  },
  {
    time: "+05:39",
    tool: "Edit",
    label: "api/router.go",
    duration: "1.6s",
    detail: "在 /v1 路由前接入限流中间件。",
  },
  {
    time: "+08:15",
    tool: "Bash",
    label: "运行 API 测试",
    duration: "30s",
    tone: "fail",
    detail: "第一次运行 API 测试，Retry-After 的边界用例失败。",
    input: '{ "command": "go test ./api/...", "description": "Run the API tests" }',
    output:
      "ok      acme/api      1.84s\n--- FAIL: TestLimiter_RetryAfter (0.00s)\n    limiter_test.go:58: Retry-After = 0, want 1\nFAIL    acme/api/ratelimit    0.41s",
  },
  {
    time: "+09:21",
    tool: "Thinking",
    label: "Retry-After 把不足一秒的等待向下取整成 0，客户端会立刻重试；改为向上取整",
    tone: "note",
    detail: "定位到失败原因后，直接修改等待时间的取整方式。",
  },
  {
    time: "+10:03",
    tool: "Edit",
    label: "api/ratelimit/limiter.go",
    duration: "1.6s",
    detail: "将 Retry-After 的秒数改为向上取整。",
  },
  {
    time: "+10:27",
    tool: "Bash",
    label: "运行 API 测试",
    duration: "26s",
    tone: "pass",
    detail: "重新运行 API 测试，全部通过。",
    input: '{ "command": "go test ./api/...", "description": "Run the API tests" }',
    output: "ok      acme/api      1.79s\nok      acme/api/ratelimit    0.38s",
  },
  {
    time: "+11:33",
    tool: "Note",
    label: "测试通过。接下来从套餐表读取限额，并在 OpenAPI 规范里补上 429 响应",
    tone: "note",
    detail: "把测试结果写回任务时间线，并继续补齐文档。",
  },
  {
    time: "+12:56",
    tool: "Read",
    label: "api/openapi.yaml",
    duration: "1.6s",
    detail: "读取 OpenAPI 规范，准备补充 429 响应。",
  },
];

export const REPLAY_META = {
  issue: "ACM-142",
  title: "给公共 API 加限流",
  agent: "Builder",
  cli: "Claude Code",
  duration: "15m 3s",
  steps: 13,
  files: "2 个文件 +18 −1",
  commands: "2 条命令",
  spent: "$1.61",
  tokens: "6.9M",
};

export type DeployMode = {
  id: "cloud" | "desktop" | "selfhost";
  label: string;
  latin: string;
  headline: string;
  summary: string;
  rows: { key: string; value: string }[];
  best: string;
};

export const DEPLOY_MODES: DeployMode[] = [
  {
    id: "cloud",
    label: "云端",
    latin: "Cloud",
    headline: "打开浏览器，马上开工",
    summary:
      "multica.ai 上的托管工作区。工作区数据在 Multica 云端，智能体运行在你用 CLI 连接的电脑上。",
    rows: [
      { key: "工作区数据", value: "Multica 云端" },
      { key: "智能体在哪执行", value: "你用 CLI 连接的电脑" },
      { key: "谁运维服务器", value: "Multica 团队" },
    ],
    best: "不想自己部署任何东西，马上开始。",
  },
  {
    id: "desktop",
    label: "桌面端",
    latin: "Desktop",
    headline: "把守护进程装进桌面应用",
    summary:
      "macOS、Windows、Linux 应用，内置守护进程。登录后自动接入这台电脑，并检测已安装的编码工具，不必打开终端。",
    rows: [
      { key: "工作区数据", value: "默认在 Multica 云端，也可连接自托管实例" },
      { key: "智能体在哪执行", value: "桌面端所在电脑，以及其他已连接电脑" },
      { key: "谁运维服务器", value: "所连接服务器的运维方" },
    ],
    best: "想让智能体跑在自己电脑上，又不想碰终端。",
  },
  {
    id: "selfhost",
    label: "自托管",
    latin: "Self-hosted",
    headline: "整套装进自己的基础设施",
    summary:
      "服务端、网页端与 PostgreSQL 都跑在你的服务器上，支持 Docker Compose 与 Helm。组织内部自托管使用免费。",
    rows: [
      { key: "工作区数据", value: "你的服务器" },
      { key: "智能体在哪执行", value: "连接到服务器的电脑" },
      { key: "谁运维服务器", value: "你自己，包括升级与备份" },
    ],
    best: "工作区数据必须留在自己的基础设施上。",
  },
];

export const TERMINAL_SNIPPETS = {
  connect: {
    unix: [
      "curl -fsSL https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.sh | bash",
      "multica setup",
    ],
    windows: [
      "irm https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.ps1 | iex",
      "multica setup",
    ],
  },
  selfhost: {
    server: [
      "git clone --depth 1 https://github.com/multica-ai/multica.git",
      "cd multica",
      "make selfhost",
    ],
    client: [
      "curl -fsSL https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.sh | bash -s -- --with-server",
      "multica setup self-host",
    ],
  },
};

export const ARCH_LAYERS = [
  {
    id: "clients",
    label: "客户端",
    latin: "Clients",
    items: [
      { name: "Web", meta: "Next.js 16 · App Router" },
      { name: "桌面端", meta: "Electron · 复用视图层" },
      { name: "移动端", meta: "Expo / React Native" },
      { name: "CLI", meta: "多工作区 profile" },
    ],
  },
  {
    id: "server",
    label: "服务端",
    latin: "Go API",
    items: [
      { name: "Go API", meta: "Chi · sqlc · WebSocket" },
      { name: "PostgreSQL 17", meta: "pgcrypto · pg_trgm" },
      { name: "认证与集成", meta: "Git · 消息渠道 · 自动化" },
      { name: "实时事件", meta: "任务 · 评论 · 收件箱" },
    ],
  },
  {
    id: "daemon",
    label: "守护进程",
    latin: "Daemon",
    items: [
      { name: "本机守护进程", meta: "WebSocket 领取运行" },
      { name: "运行时注册", meta: "每 2 分钟检测新工具" },
      { name: "执行目录", meta: "每次运行独立 workdir" },
      { name: "运行级凭据", meta: "绑定智能体与本次运行" },
    ],
  },
  {
    id: "agents",
    label: "执行层",
    latin: "Agent CLIs",
    items: [
      { name: "31 种 CLI", meta: "已安装并登录的工具" },
      { name: "模型与订阅", meta: "沿用工具自身账号" },
      { name: "Skills 注入", meta: "按工具约定目录写入" },
      { name: "流式事件", meta: "进度 · 命令 · 用量" },
    ],
  },
];

export const DOC_CTAS = [
  {
    slug: "quickstart",
    label: "五分钟跑通第一个智能体",
    note: "连接电脑、创建智能体、交付第一条任务",
  },
  { slug: "concepts", label: "三分钟认清核心对象", note: "工作区、任务、运行、运行时与小队的关系" },
  { slug: "projects", label: "把目标交给 Lead Agent", note: "拆解任务、私密对话与共享工作的边界" },
  { slug: "self-hosting", label: "把整套搬回自己的机房", note: "Docker Compose、升级与备份要点" },
];
