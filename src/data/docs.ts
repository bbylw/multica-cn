export type DocSectionId = "start" | "work" | "platform" | "reference";

export type DocSection = {
  id: DocSectionId;
  label: string;
  latin: string;
  note: string;
};

export type DocEntry = {
  slug: string;
  title: string;
  nav: string;
  description: string;
  section: DocSectionId;
  eyebrow: string;
};

export const DOC_SECTIONS: DocSection[] = [
  { id: "start", label: "开始", latin: "Start", note: "认识工作台，跑通第一次执行" },
  { id: "work", label: "协作", latin: "Work", note: "智能体、小队、项目、任务与自动化" },
  {
    id: "platform",
    label: "接入与部署",
    latin: "Platform",
    note: "工具、运行时、集成、自托管与架构",
  },
  { id: "reference", label: "参考", latin: "Reference", note: "命令行、API 与许可" },
];

export const DOCS: DocEntry[] = [
  {
    slug: "overview",
    title: "Multica 概览",
    nav: "概览",
    description:
      "研发团队的 Agent 工作台：把 31 种编码智能体接到同一张共享看板，支持项目、小队、自动化、运行日志与自托管。",
    section: "start",
    eyebrow: "01 / Overview",
  },
  {
    slug: "quickstart",
    title: "快速开始",
    nav: "快速开始",
    description: "连接一台电脑、创建一个智能体，再把第一个任务交给它——五分钟跑通一次完整执行。",
    section: "start",
    eyebrow: "02 / Quickstart",
  },
  {
    slug: "concepts",
    title: "核心概念",
    nav: "核心概念",
    description:
      "工作区、任务、项目、智能体、Skill、运行时、运行、小队与自动化——一页认清全部对象。",
    section: "start",
    eyebrow: "03 / Concepts",
  },
  {
    slug: "projects",
    title: "项目与 Lead Agent",
    nav: "项目与 Lead Agent",
    description: "说清目标和边界，让 Lead Agent 拆解任务、分派成员，只在需要你拍板时回来找你。",
    section: "work",
    eyebrow: "04 / Projects",
  },
  {
    slug: "agents",
    title: "智能体",
    nav: "智能体",
    description: "智能体是可复用的身份、能力与执行配置：指令、Skills、运行时、模型与 Access。",
    section: "work",
    eyebrow: "05 / Agents",
  },
  {
    slug: "squads",
    title: "小队与共享池",
    nav: "小队",
    description:
      "由队长智能体按花名册派活，成员之间可以直接交接；以及团队共享智能体池的权限与审查。",
    section: "work",
    eyebrow: "06 / Squads",
  },
  {
    slug: "issues",
    title: "任务与运行",
    nav: "任务与运行",
    description:
      "任务保存工作的上下文与交付物，运行记录智能体的一次具体执行：排队、日志、失败与重试。",
    section: "work",
    eyebrow: "07 / Issues & Runs",
  },
  {
    slug: "autopilots",
    title: "自动化与聊天",
    nav: "自动化与聊天",
    description: "用 cron 时间表或 Webhook 自动启动重复工作；也可以直接和智能体一对一对话。",
    section: "work",
    eyebrow: "08 / Autopilots & Chat",
  },
  {
    slug: "skills",
    title: "Skills 与上下文",
    nav: "Skills",
    description:
      "把有效的做法沉淀为可复用的 skill，挂载给多个智能体；理解指令、skill 与代码库内 skill 的关系。",
    section: "work",
    eyebrow: "09 / Skills",
  },
  {
    slug: "providers",
    title: "支持的智能体 CLI",
    nav: "智能体 CLI",
    description:
      "31 款 AI 编程工具的检测命令、模型来源、MCP 管理、Skill 注入位置、会话恢复与插话支持。",
    section: "platform",
    eyebrow: "10 / Providers",
  },
  {
    slug: "runtimes",
    title: "守护进程与运行时",
    nav: "守护进程与运行时",
    description: "Multica 如何连接一台电脑、发现本机工具、领取运行，以及执行位置与数据边界。",
    section: "platform",
    eyebrow: "11 / Runtimes",
  },
  {
    slug: "integrations",
    title: "Git 与消息渠道",
    nav: "Git 与消息渠道",
    description:
      "接入 GitHub、GitLab、Gitea、Forgejo，以及飞书/Lark、Slack、钉钉、企业微信、Telegram 与微信。",
    section: "platform",
    eyebrow: "12 / Integrations",
  },
  {
    slug: "self-hosting",
    title: "自托管",
    nav: "自托管",
    description: "用 Docker Compose 或 Helm 把服务端、网页端和 PostgreSQL 装到自己的基础设施上。",
    section: "platform",
    eyebrow: "13 / Self-hosting",
  },
  {
    slug: "security",
    title: "安全与权限",
    nav: "安全与权限",
    description: "运行边界、隔离措施、访问权限与角色模型——以及哪些事情不应该交给默认配置。",
    section: "platform",
    eyebrow: "14 / Security",
  },
  {
    slug: "architecture",
    title: "架构",
    nav: "架构",
    description: "从 Web、桌面端、移动端到 Go API、PostgreSQL 17 与本地守护进程的完整链路。",
    section: "platform",
    eyebrow: "15 / Architecture",
  },
  {
    slug: "cli",
    title: "CLI 与 API",
    nav: "CLI 与 API",
    description:
      "在终端里管理工作区、任务、智能体、项目与运行时；界面能点的，CLI 和 API 里都能调。",
    section: "reference",
    eyebrow: "16 / CLI",
  },
  {
    slug: "license",
    title: "许可与引用",
    nav: "许可与引用",
    description:
      "Multica License：Apache License 2.0 全文并入，附加托管服务、商业嵌入与品牌标识条件。",
    section: "reference",
    eyebrow: "17 / License",
  },
];

export const DOC_BY_SLUG = new Map(DOCS.map((doc) => [doc.slug, doc]));

export function docNumber(slug: string) {
  const index = DOCS.findIndex((doc) => doc.slug === slug);
  return String(index + 1).padStart(2, "0");
}

export function docsForSection(section: DocSectionId) {
  return DOCS.filter((doc) => doc.section === section);
}
