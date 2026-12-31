import { useEffect, useMemo, useState } from "react";
import { ARCH_LAYERS, DEPLOY_MODES, TERMINAL_SNIPPETS, type DeployMode } from "../data/landing";
import { copyText } from "../lib/clipboard";
import { Link } from "../lib/router";
import { CheckIcon, CopyIcon, ShieldIcon, StarMark, TerminalIcon } from "./icons";

type TermTab = "connect" | "selfhost";
type OsTab = "unix" | "windows";

const MODE_CTA: Record<DeployMode["id"], { label: string; href?: string; action?: "selfhost" }> = {
  cloud: { label: "在 multica.ai 注册", href: "https://multica.ai" },
  desktop: { label: "下载桌面端", href: "https://multica.ai/download" },
  selfhost: { label: "查看自托管命令", action: "selfhost" },
};

export function DeploySection() {
  const [modeId, setModeId] = useState<DeployMode["id"]>("selfhost");
  const [termTab, setTermTab] = useState<TermTab>("selfhost");
  const [os, setOs] = useState<OsTab>("unix");
  const [copied, setCopied] = useState(false);
  const mode = DEPLOY_MODES.find((item) => item.id === modeId) ?? DEPLOY_MODES[0]!;

  useEffect(() => {
    setTermTab(modeId === "selfhost" ? "selfhost" : "connect");
  }, [modeId]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const code = useMemo(() => {
    if (termTab === "selfhost") {
      return {
        lang: "bash",
        blocks: [
          { title: "在服务器上启动服务端", lines: TERMINAL_SNIPPETS.selfhost.server },
          { title: "在执行电脑上接入自托管实例", lines: TERMINAL_SNIPPETS.selfhost.client },
        ],
      };
    }
    return {
      lang: os === "windows" ? "powershell" : "bash",
      blocks: [
        {
          title: os === "windows" ? "在 Windows 上接入这台电脑" : "在 macOS / Linux 上接入这台电脑",
          lines: TERMINAL_SNIPPETS.connect[os],
        },
      ],
    };
  }, [termTab, os]);

  const copyAll = () => {
    const text = code.blocks.map((block) => block.lines.join("\n")).join("\n");
    void copyText(text).then((ok) => {
      if (ok) setCopied(true);
    });
  };

  const onModeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const order = DEPLOY_MODES.map((item) => item.id);
    let next = order.indexOf(modeId);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (next + 1) % order.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (next - 1 + order.length) % order.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else return;
    event.preventDefault();
    const root = event.currentTarget;
    const id = order[next]!;
    setModeId(id);
    requestAnimationFrame(() => {
      root.querySelector<HTMLButtonElement>(`[data-mode="${id}"]`)?.focus();
    });
  };

  const onTermKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const order: TermTab[] = ["connect", "selfhost"];
    let next = order.indexOf(termTab);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (next + 1) % order.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
      next = (next - 1 + order.length) % order.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else return;
    event.preventDefault();
    const root = event.currentTarget;
    const id = order[next]!;
    setTermTab(id);
    requestAnimationFrame(() => {
      root.querySelector<HTMLButtonElement>(`[data-term="${id}"]`)?.focus();
    });
  };

  const onModeCta = () => {
    const cta = MODE_CTA[mode.id];
    if (cta.action === "selfhost") {
      setTermTab("selfhost");
      document
        .getElementById("deploy-terminal")
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  };

  return (
    <section id="deploy" className="section deploy" data-reveal>
      <div className="container">
        <div className="section-head">
          <div className="section-head__label">
            <span className="eyebrow">
              <StarMark size={11} /> 08 / Your desk, your rules
            </span>
            <span className="section-head__count">云端 · 桌面端 · 自托管</span>
          </div>
          <div className="section-head__row">
            <h2 className="section-title">
              整套都归你，
              <br />
              从模型到 Git 服务
            </h2>
            <div className="section-head__aside">
              <p>
                你的机器、你的 Git 服务、你的规矩，还有一份把智能体也算进去的审计记录。
                三种方式跑的是同一个工作台，选最适合团队边界的那一种。
              </p>
            </div>
          </div>
        </div>

        <div className="deploy__chooser">
          <div
            className="deploy__modes"
            role="tablist"
            aria-label="选择部署方式"
            aria-orientation="vertical"
            onKeyDown={onModeKeyDown}
          >
            {DEPLOY_MODES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`deploy-tab-${item.id}`}
                data-mode={item.id}
                aria-selected={mode.id === item.id}
                aria-controls="deploy-panel"
                tabIndex={mode.id === item.id ? 0 : -1}
                className={`deploy-mode${mode.id === item.id ? " is-active" : ""}`}
                onClick={() => setModeId(item.id)}
              >
                <span className="deploy-mode__num">{String(index + 1).padStart(2, "0")}</span>
                <span className="deploy-mode__main">
                  <strong>{item.label}</strong>
                  <small>{item.latin}</small>
                </span>
                <span className="deploy-mode__dot" aria-hidden="true" />
              </button>
            ))}
            <div className="deploy__modes-note">
              <TerminalIcon size={15} />
              <p>唯一前提：跑智能体的电脑上，装好并登录至少一款受支持的 CLI。</p>
            </div>
          </div>

          <div
            className="deploy-detail"
            id="deploy-panel"
            role="tabpanel"
            aria-labelledby={`deploy-tab-${mode.id}`}
            key={mode.id}
          >
            <span className="deploy-detail__eyebrow">{mode.latin} / DEPLOYMENT</span>
            <h3>{mode.headline}</h3>
            <p className="deploy-detail__summary">{mode.summary}</p>
            <dl>
              {mode.rows.map((row) => (
                <div key={row.key}>
                  <dt>{row.key}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="deploy-detail__foot">
              <p>
                <strong>适合：</strong>
                {mode.best}
              </p>
              {MODE_CTA[mode.id].href ? (
                <a
                  className="btn btn--primary btn--sm"
                  href={MODE_CTA[mode.id].href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {MODE_CTA[mode.id].label}
                </a>
              ) : (
                <button type="button" className="btn btn--primary btn--sm" onClick={onModeCta}>
                  {MODE_CTA[mode.id].label}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="deploy-terminal" id="deploy-terminal">
          <div className="deploy-terminal__bar">
            <div
              className="deploy-terminal__tabs"
              role="tablist"
              aria-label="安装命令"
              onKeyDown={onTermKeyDown}
            >
              <button
                type="button"
                role="tab"
                id="deploy-term-connect"
                data-term="connect"
                aria-selected={termTab === "connect"}
                aria-controls="deploy-terminal-panel"
                tabIndex={termTab === "connect" ? 0 : -1}
                className={termTab === "connect" ? "is-active" : ""}
                onClick={() => setTermTab("connect")}
              >
                接入一台电脑
              </button>
              <button
                type="button"
                role="tab"
                id="deploy-term-selfhost"
                data-term="selfhost"
                aria-selected={termTab === "selfhost"}
                aria-controls="deploy-terminal-panel"
                tabIndex={termTab === "selfhost" ? 0 : -1}
                className={termTab === "selfhost" ? "is-active" : ""}
                onClick={() => setTermTab("selfhost")}
              >
                整套自托管
              </button>
            </div>
            <div className="deploy-terminal__tools">
              {termTab === "connect" ? (
                <div className="deploy-terminal__os" role="group" aria-label="操作系统">
                  <button
                    type="button"
                    className={os === "unix" ? "is-active" : ""}
                    aria-pressed={os === "unix"}
                    onClick={() => setOs("unix")}
                  >
                    macOS / Linux
                  </button>
                  <button
                    type="button"
                    className={os === "windows" ? "is-active" : ""}
                    aria-pressed={os === "windows"}
                    onClick={() => setOs("windows")}
                  >
                    Windows
                  </button>
                </div>
              ) : (
                <span className="deploy-terminal__req">需要 Docker · Compose v2</span>
              )}
              <button
                type="button"
                className={`deploy-terminal__copy${copied ? " is-copied" : ""}`}
                onClick={copyAll}
                aria-label="复制安装命令"
              >
                {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                {copied ? "已复制" : "复制命令"}
              </button>
            </div>
          </div>

          <div
            className="deploy-terminal__body"
            id="deploy-terminal-panel"
            role="tabpanel"
            aria-labelledby={`deploy-term-${termTab}`}
          >
            <div className="deploy-terminal__code" aria-live="polite">
              {code.blocks.map((block) => (
                <div className="terminal-block" key={block.title}>
                  <p className="terminal-block__title">
                    <span aria-hidden="true">#</span> {block.title}
                  </p>
                  <pre tabIndex={0} aria-label={`${block.title} 命令`}>
                    <code>
                      {block.lines.map((line, index) => (
                        <span key={line} className="terminal-line">
                          <i aria-hidden="true">{index === 0 ? "$" : "›"}</i>
                          {line}
                        </span>
                      ))}
                    </code>
                  </pre>
                </div>
              ))}
            </div>

            <div className="deploy-terminal__steps">
              <span className="deploy-terminal__steps-label">接入之后</span>
              <ol>
                <li>
                  <span>01</span>
                  <div>
                    <strong>运行时上线</strong>
                    <p>守护进程为检测到的每款 CLI 注册一个运行时，状态显示在线。</p>
                  </div>
                </li>
                <li>
                  <span>02</span>
                  <div>
                    <strong>创建智能体</strong>
                    <p>在刚接入的电脑下选一款工具，填好名字即可；可以让 AI 帮你写配置。</p>
                  </div>
                </li>
                <li>
                  <span>03</span>
                  <div>
                    <strong>派给它第一条任务</strong>
                    <p>在任务执行日志里看进度，智能体把结果发到评论，任务进入审核中。</p>
                  </div>
                </li>
              </ol>
              <Link to="/docs/quickstart/" className="text-link">
                打开快速开始手册
              </Link>
            </div>
          </div>
        </div>

        <div className="arch">
          <div className="arch__head">
            <div>
              <span className="eyebrow">
                <StarMark size={11} /> System map
              </span>
              <h3>从浏览器到本机命令行，四层链路各自负责一件事</h3>
            </div>
            <p>
              Web 与桌面端共用视图层；Go 后端持久化协作数据；守护进程在执行电脑上拉起 CLI，
              再把进度、消息与最终状态写回服务端。
            </p>
          </div>
          <div className="arch__layers">
            {ARCH_LAYERS.map((layer, index) => (
              <div className="arch-layer" key={layer.id}>
                <div className="arch-layer__head">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{layer.label}</strong>
                  <small>{layer.latin}</small>
                </div>
                <ul>
                  {layer.items.map((item) => (
                    <li key={item.name}>
                      <strong>{item.name}</strong>
                      <span>{item.meta}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="arch__foot">
            <p>
              <ShieldIcon size={15} />
              安全提醒：守护进程默认以所属操作系统用户的权限运行，不提供文件系统沙箱；推荐使用专用
              Unix 用户、容器或虚拟机隔离。 每次运行有独立工作目录与绑定本次运行的 API 凭据。
            </p>
            <div className="arch__links">
              <Link to="/docs/architecture/" className="text-link">
                架构手册
              </Link>
              <Link to="/docs/security/" className="text-link">
                安全模型
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
