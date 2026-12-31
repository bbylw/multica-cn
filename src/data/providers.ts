export type Provider = {
  name: string;
  cmd: string;
  skill: string;
  mcp: boolean;
  model: "full" | "mode" | "none";
  interrupt?: string;
};

/** 31 个受支持的 AI 编程工具，来自官方《支持的 AI 编程工具》文档（v0.19.2）。 */
export const PROVIDERS: Provider[] = [
  {
    name: "Antigravity",
    cmd: "agy",
    skill: ".agents/skills/",
    mcp: true,
    model: "full",
    interrupt: "1.4.8",
  },
  {
    name: "Claude Code",
    cmd: "claude",
    skill: ".claude/skills/",
    mcp: true,
    model: "full",
    interrupt: "2.1.110",
  },
  { name: "CodeBuddy", cmd: "codebuddy", skill: ".codebuddy/skills/", mcp: true, model: "full" },
  { name: "CodeArts", cmd: "codearts", skill: ".codeartsdoer/skills/", mcp: true, model: "full" },
  {
    name: "Codex",
    cmd: "codex",
    skill: "$CODEX_HOME/skills/",
    mcp: true,
    model: "full",
    interrupt: "0.100.0",
  },
  {
    name: "GitHub Copilot CLI",
    cmd: "copilot",
    skill: ".github/skills/",
    mcp: false,
    model: "full",
  },
  {
    name: "Cursor Agent",
    cmd: "cursor-agent",
    skill: ".cursor/skills/",
    mcp: true,
    model: "full",
    interrupt: "2026.10.14",
  },
  { name: "DeepSeek Harness", cmd: "dsh", skill: ".dsh/skills/", mcp: true, model: "full" },
  { name: "DevEco Code", cmd: "deveco", skill: ".deveco/skills/", mcp: false, model: "full" },
  {
    name: "Grok",
    cmd: "grok",
    skill: ".grok/skills/",
    mcp: true,
    model: "full",
    interrupt: "1.0.14",
  },
  {
    name: "Hermes",
    cmd: "hermes",
    skill: "HERMES_HOME/skills/（单次执行）",
    mcp: true,
    model: "full",
    interrupt: "0.22.3",
  },
  { name: "Kimi CLI", cmd: "kimi", skill: ".kimi/skills/", mcp: true, model: "full" },
  {
    name: "Kiro CLI",
    cmd: "kiro-cli",
    skill: ".kiro/skills/",
    mcp: true,
    model: "full",
    interrupt: "2.33.0",
  },
  {
    name: "MiniMax Code",
    cmd: "mcode",
    skill: ".minimax/skills/",
    mcp: true,
    model: "full",
    interrupt: "0.7.4",
  },
  { name: "Muse Code", cmd: "muse", skill: ".agents/skills/", mcp: false, model: "full" },
  { name: "Devin CLI", cmd: "devin", skill: ".devin/skills/", mcp: true, model: "full" },
  { name: "OpenClaw", cmd: "openclaw", skill: "skills/", mcp: true, model: "full" },
  {
    name: "OpenCode",
    cmd: "opencode",
    skill: ".opencode/skills/",
    mcp: true,
    model: "full",
    interrupt: "2.2.7",
  },
  { name: "Pi", cmd: "pi", skill: ".pi/skills/", mcp: true, model: "full", interrupt: "1.4.0" },
  { name: "Oh-My-Pi", cmd: "omp", skill: ".omp/skills/", mcp: true, model: "full" },
  { name: "Qoder CLI", cmd: "qodercli", skill: ".qoder/skills/", mcp: true, model: "full" },
  { name: "Qoder CN CLI", cmd: "qoderclicn", skill: ".qoder/skills/", mcp: true, model: "full" },
  { name: "Qwen Code", cmd: "qwen", skill: ".qwen/skills/", mcp: true, model: "full" },
  {
    name: "QwenPaw",
    cmd: "qwenpaw",
    skill: "工作区 skills/（单次执行）",
    mcp: true,
    model: "none",
  },
  { name: "Amp", cmd: "amp", skill: ".agents/skills/", mcp: false, model: "mode" },
  { name: "Factory Droid", cmd: "droid", skill: ".factory/skills/", mcp: false, model: "full" },
  { name: "Reasonix", cmd: "reasonix", skill: ".reasonix/skills/", mcp: true, model: "full" },
  { name: "Trae CLI", cmd: "traecli", skill: ".traecli/skills/", mcp: true, model: "full" },
  { name: "Dim", cmd: "dim", skill: "—", mcp: true, model: "full" },
  { name: "ZeroClaw", cmd: "zeroclaw", skill: "—", mcp: false, model: "none" },
  {
    name: "ZCode",
    cmd: "zcode / ZCode Desktop",
    skill: ".zcode/skills/",
    mcp: true,
    model: "full",
  },
];

export const PROVIDER_COUNT = PROVIDERS.length;
export const INTERRUPT_COUNT = PROVIDERS.filter((item) => item.interrupt).length;
