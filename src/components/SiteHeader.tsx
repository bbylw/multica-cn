import { useEffect, useRef, useState } from "react";
import { NAV_LINKS, SITE } from "../data/site";
import { useEscape } from "../lib/hooks";
import { Link } from "../lib/router";
import { CloseIcon, GitHubIcon, MenuIcon, SearchIcon, Wordmark } from "./icons";

type SiteHeaderProps = {
  mode?: "landing" | "docs";
  onOpenSearch: () => void;
};

export function SiteHeader({ mode = "landing", onOpenSearch }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const wasOpen = useRef(false);

  useEscape(menuOpen, () => setMenuOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [mode]);

  useEffect(() => {
    if (menuOpen) {
      wasOpen.current = true;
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
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      menuBtnRef.current?.focus({ preventScroll: true });
    }
  }, [menuOpen]);

  const openSearch = () => {
    setMenuOpen(false);
    onOpenSearch();
  };

  return (
    <header
      className={`site-header${scrolled ? " is-scrolled" : ""}${mode === "docs" ? " is-docs" : ""}`}
    >
      <div className="site-header__inner">
        <div className="site-header__left">
          <Link to="/" className="site-brand" aria-label="Multica 首页">
            <Wordmark height={23} />
          </Link>
          {mode === "docs" ? (
            <span className="site-header__tag">
              <span className="site-header__tag-dot" aria-hidden="true" />
              手册 <span className="site-header__ver">v{SITE.version}</span>
            </span>
          ) : (
            <span className="site-header__ver site-header__ver--desk">v{SITE.version}</span>
          )}
        </div>

        {mode === "landing" ? (
          <nav className="site-nav" aria-label="页面导航">
            {NAV_LINKS.slice(0, 4).map((link) => (
              <Link key={link.href} to={link.href} className="site-nav__link">
                <span>{link.label}</span>
                <small>{link.latin}</small>
              </Link>
            ))}
          </nav>
        ) : (
          <nav className="site-nav site-nav--docs" aria-label="手册导航">
            <Link to="/" className="site-nav__link">
              <span>工作台</span>
              <small>Desk</small>
            </Link>
            <Link to="/docs/" className="site-nav__link">
              <span>手册总览</span>
              <small>Index</small>
            </Link>
          </nav>
        )}

        <div className="site-header__actions">
          <button
            type="button"
            className="search-trigger"
            onClick={openSearch}
            aria-label="搜索手册"
          >
            <SearchIcon size={16} />
            <span className="search-trigger__text">搜索手册</span>
            <kbd>⌘K</kbd>
          </button>
          <a
            className="icon-btn"
            href={SITE.github}
            target="_blank"
            rel="noreferrer"
            aria-label="在 GitHub 查看 Multica"
          >
            <GitHubIcon size={18} />
          </a>
          {mode === "landing" ? (
            <Link to="/docs/quickstart/" className="btn btn--primary btn--sm site-header__cta">
              开始使用
            </Link>
          ) : (
            <Link to="/docs/quickstart/" className="btn btn--outline btn--sm site-header__cta">
              快速开始
            </Link>
          )}
          <button
            ref={menuBtnRef}
            type="button"
            className="icon-btn site-header__menu-btn"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "关闭菜单" : "打开菜单"}
          >
            {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-menu"
          className="mobile-menu"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="站点菜单"
        >
          <nav className="mobile-menu__nav" aria-label="移动端导航">
            {(mode === "landing"
              ? NAV_LINKS
              : [
                  { href: "/", label: "工作台", latin: "Desk" },
                  { href: "/docs/", label: "手册总览", latin: "Index" },
                ]
            ).map((link, index) => (
              <Link
                key={link.href}
                to={link.href}
                className="mobile-menu__link"
                onClick={() => setMenuOpen(false)}
              >
                <span className="mobile-menu__num">{String(index + 1).padStart(2, "0")}</span>
                <span className="mobile-menu__label">{link.label}</span>
                <span className="mobile-menu__latin">{link.latin}</span>
              </Link>
            ))}
          </nav>
          <div className="mobile-menu__foot">
            <button type="button" className="btn btn--primary btn--wide" onClick={openSearch}>
              <SearchIcon size={16} />
              搜索手册
            </button>
            <a
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
              className="btn btn--outline btn--wide"
            >
              <GitHubIcon size={16} />
              GitHub
            </a>
            <p>
              v{SITE.version} · 发布于 {SITE.released}
            </p>
          </div>
        </div>
      ) : null}
    </header>
  );
}
