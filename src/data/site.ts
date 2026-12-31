export const SITE = {
  name: "Multica",
  title: "Multica — 研发团队的 Agent 工作台",
  description:
    "Multica 把 Antigravity、Claude Code、Codex、Cursor 等 31 种编码智能体接入同一张共享任务看板：像给同事派活一样分配任务，在自有机器上执行，由人验收。",
  url: "https://multica.ndjp.net",
  version: "0.19.2",
  released: "2026-12-31",
  github: "https://github.com/multica-ai/multica",
  official: "https://multica.ai",
  docsOfficial: "https://multica.ai/docs/zh",
};

export const NAV_LINKS = [
  { href: "/#desk", label: "调度台", latin: "Desk" },
  { href: "/#workspace", label: "工作台实景", latin: "Workspace" },
  { href: "/#capabilities", label: "能力", latin: "Capabilities" },
  { href: "/#providers", label: "工具", latin: "CLI" },
  { href: "/docs/", label: "手册", latin: "Handbook" },
];

export const SECTION_INDEX = [
  { id: "desk", number: "01", label: "调度台" },
  { id: "lifecycle", number: "02", label: "一次运行" },
  { id: "workspace", number: "03", label: "工作台实景" },
  { id: "capabilities", number: "04", label: "能力索引" },
  { id: "providers", number: "05", label: "智能体 CLI" },
  { id: "lead-agent", number: "06", label: "项目与派活" },
  { id: "run-replay", number: "07", label: "运行回放" },
  { id: "deploy", number: "08", label: "部署方式" },
];

export const FOOTER_LINKS = {
  handbook: [
    { href: "/docs/overview/", label: "概览" },
    { href: "/docs/quickstart/", label: "快速开始" },
    { href: "/docs/concepts/", label: "核心概念" },
    { href: "/docs/projects/", label: "项目与 Lead Agent" },
    { href: "/docs/providers/", label: "支持的工具" },
    { href: "/docs/self-hosting/", label: "自托管" },
  ],
  more: [
    { href: "/docs/issues/", label: "任务与运行" },
    { href: "/docs/squads/", label: "小队" },
    { href: "/docs/autopilots/", label: "自动化" },
    { href: "/docs/integrations/", label: "Git 与消息渠道" },
    { href: "/docs/architecture/", label: "架构" },
    { href: "/docs/license/", label: "许可与引用" },
  ],
};
