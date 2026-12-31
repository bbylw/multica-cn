import { useEffect, useMemo, useRef, useState } from "react";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import {
  CheckIcon,
  CloseIcon,
  ClockIcon,
  MenuIcon,
  SearchIcon,
  StarMark,
} from "../components/icons";
import {
  DOC_BY_SLUG,
  DOC_SECTIONS,
  DOCS,
  docNumber,
  docsForSection,
  type DocEntry,
} from "../data/docs";
import { getMarkdown, renderMarkdown, type TocItem } from "../data/docsContent";
import { SITE } from "../data/site";
import { copyText } from "../lib/clipboard";
import { scrollBehavior, useEscape } from "../lib/hooks";
import { Link, navigate, usePageMeta } from "../lib/router";
import { SEARCH_SUGGESTIONS } from "../lib/search";

function readingMinutes(raw: string) {
  const clean = raw.replace(/```[\s\S]*?```/g, " ").replace(/\s+/g, "");
  return Math.max(1, Math.round(clean.length / 320));
}

function DocsSidebar({
  currentSlug,
  onNavigate,
  onOpenSearch,
}: {
  currentSlug?: string;
  onNavigate?: () => void;
  onOpenSearch: () => void;
}) {
  return (
    <div className="docs-side">
      <div className="docs-side__head">
        <div className="docs-side__brand">
          <span className="docs-side__brand-mark">
            <StarMark size={13} />
          </span>
          <div>
            <strong>Multica 手册</strong>
            <small>
              v{SITE.version} · {DOCS.length} 篇
            </small>
          </div>
        </div>
        <button type="button" className="docs-side__search" onClick={onOpenSearch}>
          <SearchIcon size={15} />
          <span>搜索手册</span>
          <kbd>⌘K</kbd>
        </button>
      </div>

      <nav className="docs-side__nav" aria-label="手册目录">
        {DOC_SECTIONS.map((section, sectionIndex) => (
          <div className="docs-side__group" key={section.id}>
            <div className="docs-side__group-head">
              <span>{String(sectionIndex + 1).padStart(2, "0")}</span>
              <strong>{section.label}</strong>
              <small>{section.latin}</small>
            </div>
            <ul>
              {docsForSection(section.id).map((doc) => {
                const active = doc.slug === currentSlug;
                return (
                  <li key={doc.slug}>
                    <Link
                      to={`/docs/${doc.slug}/`}
                      className={`docs-side__link${active ? " is-active" : ""}`}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavigate}
                    >
                      <span>{docNumber(doc.slug)}</span>
                      {doc.nav}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="docs-side__foot">
        <p>从第一次执行，到整套自托管。</p>
        <Link to="/docs/quickstart/" onClick={onNavigate}>
          没读过？从快速开始
        </Link>
      </div>
    </div>
  );
}

function DocsHome({ onOpenSearch }: { onOpenSearch: () => void }) {
  usePageMeta(
    "Multica 手册 — 从第一次执行到整套自托管",
    "17 篇手册覆盖快速开始、核心概念、智能体、小队、项目、自动化、CLI、自托管、安全模型与架构。",
    "/docs",
  );
  const totalMinutes = useMemo(
    () => DOCS.reduce((sum, doc) => sum + readingMinutes(getMarkdown(doc.slug) ?? ""), 0),
    [],
  );

  return (
    <div className="docs-home">
      <SiteHeader mode="docs" onOpenSearch={onOpenSearch} />
      <main>
        <section className="docs-home-hero">
          <div className="docs-home-hero__grid-bg" aria-hidden="true" />
          <div className="container">
            <div className="docs-home-hero__top">
              <span className="eyebrow">
                <StarMark size={11} /> MANUAL / v{SITE.version}
              </span>
              <span className="docs-home-hero__top-meta">
                {DOCS.length} 篇 · 约 {totalMinutes} 分钟 · 可全文检索
              </span>
            </div>
            <div className="docs-home-hero__main">
              <h1>
                把 Multica
                <br />
                用在工作里。
              </h1>
              <div className="docs-home-hero__aside">
                <p>
                  这一册手册按“开始、协作、接入与部署、参考”四组整理。
                  不讲空话：每一篇都对应工作台里的一个真实对象、一条执行链路或一组可以照着敲的命令。
                </p>
                <button type="button" className="docs-home-search" onClick={onOpenSearch}>
                  <SearchIcon size={18} />
                  <span>搜索“Lead Agent”“自托管”“小队”…</span>
                  <kbd>⌘K</kbd>
                </button>
                <div className="docs-home-hero__quick">
                  {SEARCH_SUGGESTIONS.slice(0, 5).map((item) => (
                    <button key={item} type="button" onClick={onOpenSearch}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="docs-home-path">
              {[
                {
                  step: "01",
                  title: "先跑通一次",
                  text: "连接电脑、创建智能体、交付第一条任务",
                  to: "/docs/quickstart/",
                },
                {
                  step: "02",
                  title: "再理解系统",
                  text: "搞清工作区、任务、运行与运行时",
                  to: "/docs/concepts/",
                },
                {
                  step: "03",
                  title: "放到团队里",
                  text: "项目、Lead Agent、小队、自动化与 Skills",
                  to: "/docs/projects/",
                },
                {
                  step: "04",
                  title: "最后自己掌控",
                  text: "自托管、安全边界与权限模型",
                  to: "/docs/self-hosting/",
                },
              ].map((item) => (
                <Link key={item.step} to={item.to} className="docs-home-path__item">
                  <span>{item.step}</span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="docs-home-index">
          <div className="container">
            {DOC_SECTIONS.map((section, sectionIndex) => (
              <div className="docs-index-section" key={section.id}>
                <div className="docs-index-section__head">
                  <span className="docs-index-section__num">
                    {String(sectionIndex + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h2>{section.label}</h2>
                    <small>{section.latin}</small>
                    <p>{section.note}</p>
                  </div>
                </div>
                <ul className="docs-index-list">
                  {docsForSection(section.id).map((doc) => (
                    <li key={doc.slug}>
                      <Link to={`/docs/${doc.slug}/`} className="docs-index-item">
                        <span className="docs-index-item__num">{docNumber(doc.slug)}</span>
                        <span className="docs-index-item__main">
                          <strong>{doc.title}</strong>
                          <small>{doc.description}</small>
                        </span>
                        <span className="docs-index-item__meta">
                          {readingMinutes(getMarkdown(doc.slug) ?? "")} 分钟
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function DocsPage({ slug, onOpenSearch }: { slug: string; onOpenSearch: () => void }) {
  const doc = DOC_BY_SLUG.get(slug);
  const raw = useMemo(() => (doc ? (getMarkdown(slug) ?? "") : ""), [doc, slug]);
  const rendered = useMemo(
    () => (raw ? renderMarkdown(raw) : { html: "", toc: [] as TocItem[] }),
    [raw],
  );

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeId, setActiveId] = useState("");
  const articleRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const wasOpen = useRef(false);
  const timersRef = useRef<Map<HTMLButtonElement, number>>(new Map());

  const section = doc ? DOC_SECTIONS.find((item) => item.id === doc.section) : undefined;
  const minutes = useMemo(() => readingMinutes(raw), [raw]);
  const index = doc ? DOCS.findIndex((item) => item.slug === doc.slug) : -1;
  const prevDoc: DocEntry | undefined = index > 0 ? DOCS[index - 1] : undefined;
  const nextDoc: DocEntry | undefined =
    index >= 0 && index < DOCS.length - 1 ? DOCS[index + 1] : undefined;

  usePageMeta(
    doc ? `${doc.title} · Multica 手册` : "Multica 手册",
    doc?.description ?? "Multica 手册",
    `/docs/${slug}`,
  );
  useEscape(sidebarOpen, () => setSidebarOpen(false));

  useEffect(() => {
    setSidebarOpen(false);
    setActiveId("");
  }, [slug]);

  useEffect(() => {
    if (!sidebarOpen) return;
    document.body.classList.add("no-scroll");
    const raf = requestAnimationFrame(() => {
      drawerRef.current?.querySelector<HTMLElement>("button, a")?.focus({ preventScroll: true });
    });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const root = drawerRef.current;
      if (!root) return;
      const items = Array.from(
        root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((node) => node.offsetParent !== null);
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove("no-scroll");
      window.removeEventListener("keydown", onKey);
    };
  }, [sidebarOpen]);

  useEffect(() => {
    if (sidebarOpen) {
      wasOpen.current = true;
      return;
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      menuBtnRef.current?.focus({ preventScroll: true });
    }
  }, [sidebarOpen]);

  useEffect(() => {
    if (!slug) return;
    const onScroll = () => {
      const article = articleRef.current;
      if (article) {
        const rect = article.getBoundingClientRect();
        const total = rect.height - window.innerHeight * 0.4;
        const rawProgress = total > 0 ? (window.innerHeight * 0.25 - rect.top) / total : 0;
        const progress = Math.min(1, Math.max(0, rawProgress));
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
      }
      const headings = Array.from(article?.querySelectorAll<HTMLElement>("h2, h3") ?? []);
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 130) current = heading.id;
        else break;
      }
      setActiveId((previous) => (previous === current ? previous : current));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [slug, rendered.html]);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const timers = timersRef.current;
    const onClick = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const copyBtn = target.closest<HTMLButtonElement>(".code-block__copy");
      if (copyBtn) {
        const code = copyBtn.dataset.code ?? "";
        void copyText(code).then((ok) => {
          if (!ok) return;
          const existing = timers.get(copyBtn);
          if (existing) window.clearTimeout(existing);
          copyBtn.textContent = "已复制";
          copyBtn.classList.add("is-copied");
          copyBtn.setAttribute("aria-label", "已复制代码");
          const timer = window.setTimeout(() => {
            copyBtn.textContent = "复制";
            copyBtn.classList.remove("is-copied");
            copyBtn.setAttribute("aria-label", copyBtn.dataset.copyLabel ?? "复制代码");
            timers.delete(copyBtn);
          }, 1800);
          timers.set(copyBtn, timer);
        });
        return;
      }

      const link = target.closest<HTMLAnchorElement>("a");
      if (!link) return;

      if (link.classList.contains("doc-anchor")) {
        event.preventDefault();
        const id = link.getAttribute("href")?.replace(/^#/, "") ?? "";
        const heading = id ? document.getElementById(id) : null;
        if (heading) {
          heading.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
          window.history.replaceState(null, "", `#${id}`);
          setActiveId(id);
        }
        return;
      }

      if (link.dataset.internal === "true" && link.dataset.to) {
        event.preventDefault();
        navigate(link.dataset.to);
      }
    };
    article.addEventListener("click", onClick);
    return () => {
      article.removeEventListener("click", onClick);
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, [slug, rendered.html]);

  if (!doc) {
    return <DocsHome onOpenSearch={onOpenSearch} />;
  }

  const toc = rendered.toc;

  const scrollToHeading = (id: string) => {
    const heading = document.getElementById(id);
    if (!heading) return;
    heading.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    window.history.replaceState(null, "", `#${id}`);
    setActiveId(id);
  };

  return (
    <div className="docs-page">
      <a className="skip-link" href="#doc-article">
        跳到正文
      </a>
      <SiteHeader mode="docs" onOpenSearch={onOpenSearch} />
      <div className="docs-progress" aria-hidden="true">
        <div ref={progressRef} />
      </div>

      <div className="docs-mobile-bar" role="navigation" aria-label="手册工具栏">
        <button
          ref={menuBtnRef}
          type="button"
          className="docs-mobile-bar__menu"
          onClick={() => setSidebarOpen(true)}
          aria-label="打开手册目录"
          aria-expanded={sidebarOpen}
        >
          <MenuIcon size={18} />
          目录
        </button>
        <span className="docs-mobile-bar__title">
          {docNumber(doc.slug)} · {doc.nav}
        </span>
        <button
          type="button"
          className="docs-mobile-bar__search"
          onClick={onOpenSearch}
          aria-label="搜索手册"
        >
          <SearchIcon size={17} />
        </button>
      </div>

      <div className="docs-layout">
        <aside className="docs-layout__side" aria-label="手册目录">
          <DocsSidebar currentSlug={doc.slug} onOpenSearch={onOpenSearch} />
        </aside>

        <main className="docs-main" id="doc-article" tabIndex={-1}>
          <article className="doc-article" ref={articleRef}>
            <nav className="doc-crumbs" aria-label="面包屑">
              <Link to="/docs/">手册</Link>
              <span aria-hidden="true">/</span>
              <span>{section?.label}</span>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{doc.nav}</span>
            </nav>

            <header className="doc-masthead">
              <span className="doc-masthead__eyebrow">
                <StarMark size={11} /> {doc.eyebrow} · {section?.latin}
              </span>
              <h1>{doc.title}</h1>
              <p className="doc-masthead__desc">{doc.description}</p>
              <div className="doc-masthead__meta">
                <span>
                  <ClockIcon size={14} /> 约 {minutes} 分钟
                </span>
                <span>Multica {SITE.version}</span>
                <span>最后核对 {SITE.released}</span>
              </div>
            </header>

            <div className="doc-body" dangerouslySetInnerHTML={{ __html: rendered.html }} />

            <nav className="doc-pager" aria-label="相邻章节">
              {prevDoc ? (
                <Link
                  to={`/docs/${prevDoc.slug}/`}
                  className="doc-pager__item doc-pager__item--prev"
                >
                  <span>上一篇 · {docNumber(prevDoc.slug)}</span>
                  <strong>{prevDoc.title}</strong>
                </Link>
              ) : (
                <span className="doc-pager__spacer" />
              )}
              {nextDoc ? (
                <Link
                  to={`/docs/${nextDoc.slug}/`}
                  className="doc-pager__item doc-pager__item--next"
                >
                  <span>下一篇 · {docNumber(nextDoc.slug)}</span>
                  <strong>{nextDoc.title}</strong>
                </Link>
              ) : (
                <span className="doc-pager__spacer" />
              )}
            </nav>

            <div className="doc-end">
              <div className="doc-end__mark" aria-hidden="true">
                <StarMark size={14} />
              </div>
              <p>
                读到这里，不如打开工作台跑一次。
                <Link to="/docs/quickstart/">回到快速开始</Link>
              </p>
            </div>
          </article>
        </main>

        <aside className="docs-layout__aside" aria-label="本页目录与手册信息">
          <div className="doc-aside">
            {toc.length ? (
              <>
                <div className="doc-aside__head">
                  <span>ON THIS PAGE</span>
                  <strong>本页目录</strong>
                </div>
                <nav className="doc-toc" aria-label="本页目录">
                  <ol>
                    {toc.map((item) => (
                      <li key={item.id} className={`is-level-${item.level}`}>
                        <button
                          type="button"
                          className={activeId === item.id ? "is-active" : ""}
                          onClick={() => scrollToHeading(item.id)}
                          aria-current={activeId === item.id ? "location" : undefined}
                        >
                          <span className="doc-toc__tick" aria-hidden="true" />
                          {item.text}
                        </button>
                      </li>
                    ))}
                  </ol>
                </nav>
              </>
            ) : null}
            <div className="doc-aside__card">
              <span className="doc-aside__card-label">手册版本</span>
              <strong>Multica {SITE.version}</strong>
              <small>共 {DOCS.length} 篇 · 按主题分组</small>
              <button type="button" onClick={onOpenSearch}>
                <SearchIcon size={14} /> 搜索全部章节
              </button>
            </div>
            <div className="doc-aside__tip">
              <CheckIcon size={14} />
              <p>命令可以直接复制；所有示例都来自工作台的真实操作路径。</p>
            </div>
          </div>
        </aside>
      </div>

      {sidebarOpen ? (
        <div
          className="docs-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="手册目录"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSidebarOpen(false);
          }}
        >
          <div className="docs-drawer__panel" ref={drawerRef}>
            <div className="docs-drawer__bar">
              <strong>手册目录</strong>
              <button type="button" onClick={() => setSidebarOpen(false)} aria-label="关闭目录">
                <CloseIcon size={18} />
              </button>
            </div>
            <DocsSidebar
              currentSlug={doc.slug}
              onOpenSearch={() => {
                setSidebarOpen(false);
                onOpenSearch();
              }}
              onNavigate={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <SiteFooter />
    </div>
  );
}
