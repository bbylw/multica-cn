import { useEffect, useRef, useState } from "react";
import { CapabilityIndex } from "../components/CapabilityIndex";
import { DeploySection } from "../components/DeploySection";
import { DispatchDesk } from "../components/DispatchDesk";
import { DocsBand } from "../components/DocsBand";
import { LeadAgentStudio } from "../components/LeadAgentStudio";
import { Lifecycle } from "../components/Lifecycle";
import { ProviderDirectory } from "../components/ProviderDirectory";
import { RunReplay } from "../components/RunReplay";
import { SectionRail } from "../components/SectionRail";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { WorkspaceGallery } from "../components/WorkspaceGallery";
import { CheckIcon, CopyIcon, StarMark } from "../components/icons";
import { SITE } from "../data/site";
import { PROVIDERS } from "../data/providers";
import { copyText } from "../lib/clipboard";
import { useRevealOnScroll } from "../lib/hooks";
import { Link, usePageMeta } from "../lib/router";

const HERO_CMD =
  "curl -fsSL https://raw.githubusercontent.com/multica-ai/multica/main/scripts/install.sh | bash";

function HeroInstall() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <div className="hero-install">
      <span className="hero-install__label">QUICK INSTALL</span>
      <code className="hero-install__code">
        <span aria-hidden="true">$</span> {HERO_CMD}
      </code>
      <button
        type="button"
        className={`hero-install__copy${copied ? " is-copied" : ""}`}
        onClick={() => {
          void copyText(HERO_CMD).then((ok) => {
            if (ok) setCopied(true);
          });
        }}
        aria-label="复制安装命令"
      >
        {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
        {copied ? "已复制" : "复制"}
      </button>
    </div>
  );
}

function CliMarquee() {
  const names = PROVIDERS.map((provider) => provider.name);
  const loop = [...names, ...names];
  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const node = marqueeRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="marquee"
      ref={marqueeRef}
      role="group"
      aria-label={`受支持的 ${names.length} 款智能体 CLI`}
    >
      <div className="marquee__label">
        <span className="marquee__dot" aria-hidden="true" />
        SUPPORTED CLI
        <strong>{names.length}</strong>
      </div>
      <div className="marquee__viewport">
        <div className={`marquee__track${inView ? "" : " is-paused"}`} aria-hidden="true">
          {loop.map((name, index) => (
            <span key={`${name}-${index}`} className="marquee__item">
              {name}
              <StarMark size={9} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function LandingPage({ onOpenSearch }: { onOpenSearch: () => void }) {
  usePageMeta(SITE.title, SITE.description, "/");
  useRevealOnScroll("landing");

  return (
    <div className="landing">
      <a className="skip-link" href="#desk">
        跳到主要内容
      </a>
      <SiteHeader mode="landing" onOpenSearch={onOpenSearch} />
      <SectionRail />

      <main>
        <section id="desk" className="hero" tabIndex={-1}>
          <div className="hero__lanes" aria-hidden="true">
            <span>BACKLOG</span>
            <span>TODO</span>
            <span>IN PROGRESS</span>
            <span>IN REVIEW</span>
            <span>DONE</span>
          </div>
          <div className="hero__star" aria-hidden="true">
            <StarMark />
          </div>

          <div className="container hero__inner">
            <div className="hero__copy">
              <div className="hero__kicker">
                <span className="hero__kicker-chip">
                  <StarMark size={11} />
                  研发团队的 Agent 工作台
                </span>
                <span className="hero__kicker-ver">
                  v{SITE.version} · {SITE.released}
                </span>
              </div>

              <h1 className="hero__title">
                把编码智能体
                <br />
                <span className="hero__mark">编进</span>你的团队
                <span className="hero__title-star" aria-hidden="true">
                  <StarMark size={30} />
                </span>
              </h1>

              <p className="hero__lead">
                Multica 把 Antigravity、Claude Code、Codex、Cursor 等 31 种智能体 CLI
                接到同一张共享任务看板。像给同事派活一样分配任务，让它们在自有机器上执行、
                在评论里交付，由人来验收——不绑定模型厂商，整套都能自托管。
              </p>

              <div className="hero__actions">
                <Link to="/docs/quickstart/" className="btn btn--primary btn--lg">
                  五分钟跑通第一个智能体
                </Link>
                <Link to="/docs/" className="btn btn--outline btn--lg">
                  阅读完整手册
                </Link>
              </div>

              <HeroInstall />

              <dl className="hero__stats">
                <div>
                  <dt>31</dt>
                  <dd>种智能体 CLI</dd>
                </div>
                <div>
                  <dt>6</dt>
                  <dd>个消息渠道</dd>
                </div>
                <div>
                  <dt>4</dt>
                  <dd>类 Git 服务</dd>
                </div>
                <div>
                  <dt>3</dt>
                  <dd>种部署方式</dd>
                </div>
              </dl>
            </div>

            <div className="hero__desk">
              <div className="hero__desk-badge">
                <span className="hero__desk-badge-dot" aria-hidden="true" />
                实时演示 · 可操作
              </div>
              <DispatchDesk />
              <p className="hero__desk-note">
                <span>DEMO 01</span>
                点选左侧智能体，再推进或验收它手上的任务。
              </p>
            </div>
          </div>

          <CliMarquee />
        </section>

        <Lifecycle />
        <WorkspaceGallery />
        <CapabilityIndex />
        <ProviderDirectory />
        <LeadAgentStudio />
        <RunReplay />
        <DeploySection />
        <DocsBand onOpenSearch={onOpenSearch} />
      </main>

      <SiteFooter strip />
    </div>
  );
}
