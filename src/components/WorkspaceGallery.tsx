import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GALLERY_TABS } from "../data/landing";
import { useEscape } from "../lib/hooks";
import { withBase } from "../lib/router";
import { CloseIcon, SearchIcon, StarMark } from "./icons";

export function WorkspaceGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const active = GALLERY_TABS[activeIndex]!;
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const stepGallery = (delta: number) => {
    setActiveIndex((index) => (index + delta + GALLERY_TABS.length) % GALLERY_TABS.length);
  };

  useEscape(zoomOpen, () => setZoomOpen(false));

  useEffect(() => {
    if (!zoomOpen) return;
    document.body.classList.add("no-scroll");
    const raf = requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + GALLERY_TABS.length) % GALLERY_TABS.length);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % GALLERY_TABS.length);
        return;
      }
      if (event.key !== "Tab") return;
      const root = lightboxRef.current;
      if (!root) return;
      const nodes = Array.from(
        root.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]"),
      ).filter((node) => node.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0]!;
      const last = nodes[nodes.length - 1]!;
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
      openerRef.current?.focus({ preventScroll: true });
    };
  }, [zoomOpen]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next = activeIndex;
    if (event.key === "ArrowDown" || event.key === "ArrowRight")
      next = (activeIndex + 1) % GALLERY_TABS.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (activeIndex - 1 + GALLERY_TABS.length) % GALLERY_TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = GALLERY_TABS.length - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    tabsRef.current
      ?.querySelector<HTMLButtonElement>(`[data-gallery="${GALLERY_TABS[next]!.id}"]`)
      ?.focus();
  };

  return (
    <section id="workspace" className="section gallery" data-reveal>
      <div className="container">
        <div className="section-head">
          <div className="section-head__label">
            <span className="eyebrow">
              <StarMark size={11} /> 03 / Inside the desk
            </span>
            <span className="section-head__count">真实界面 · 四个切面</span>
          </div>
          <div className="section-head__row">
            <h2 className="section-title">
              不是聊天框，
              <br />
              是一间在运转的团队房间
            </h2>
            <div className="section-head__aside">
              <p>
                团队、任务、项目和运行，四个视图指向同一份工作。点开任意一个切面，
                看到的都是工作台里真实存在的界面，而不是概念插画。
              </p>
            </div>
          </div>
        </div>

        <div className="gallery__layout">
          <div className="gallery__side">
            <div
              className="gallery-tabs"
              role="tablist"
              aria-label="工作台视图"
              ref={tabsRef}
              onKeyDown={onKeyDown}
            >
              {GALLERY_TABS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`gallery-tab-${item.id}`}
                  data-gallery={item.id}
                  aria-selected={index === activeIndex}
                  aria-controls="gallery-panel"
                  tabIndex={index === activeIndex ? 0 : -1}
                  className={`gallery-tab${index === activeIndex ? " is-active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                >
                  <span className="gallery-tab__index">{String(index + 1).padStart(2, "0")}</span>
                  <span className="gallery-tab__name">{item.tab}</span>
                  <span className="gallery-tab__latin">{item.latin}</span>
                </button>
              ))}
            </div>

            <div className="gallery__copy" key={active.id}>
              <h3>{active.title}</h3>
              <p className="gallery__caption">{active.caption}</p>
              <ul className="gallery__bullets">
                {active.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="gallery__stage"
            id="gallery-panel"
            role="tabpanel"
            aria-labelledby={`gallery-tab-${active.id}`}
          >
            <div className="gallery-frame">
              <div className="gallery-frame__bar">
                <span className="gallery-frame__dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="gallery-frame__title">{active.windowTitle}</span>
                <button
                  ref={openerRef}
                  type="button"
                  className="gallery-frame__zoom"
                  onClick={() => setZoomOpen(true)}
                  aria-label={`放大查看：${active.title}`}
                >
                  <SearchIcon size={14} />
                  放大
                </button>
              </div>
              <button
                type="button"
                className="gallery-frame__shot"
                key={active.id}
                onClick={() => setZoomOpen(true)}
                aria-label={`查看大图：${active.alt}`}
              >
                <img
                  src={withBase(active.image)}
                  alt={active.alt}
                  width={1600}
                  height={1000}
                  loading={activeIndex === 0 ? "eager" : "lazy"}
                  decoding="async"
                />
                <span className="gallery-frame__corner" aria-hidden="true" />
              </button>
              <div className="gallery-frame__foot">
                <div className="gallery-frame__stat">
                  <strong>{active.stat.value}</strong>
                  <span>{active.stat.label}</span>
                </div>
                <span className="gallery-frame__note">真实界面截图 · Multica v0.19.2</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {zoomOpen
        ? createPortal(
            <div
              ref={lightboxRef}
              className="lightbox"
              role="dialog"
              aria-modal="true"
              aria-label={`放大查看：${active.title}`}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setZoomOpen(false);
              }}
            >
              <div className="lightbox__inner">
                <div className="lightbox__bar">
                  <span aria-live="polite">
                    {active.windowTitle} · {active.title}
                    <em className="lightbox__count">
                      {String(activeIndex + 1).padStart(2, "0")} /{" "}
                      {String(GALLERY_TABS.length).padStart(2, "0")}
                    </em>
                  </span>
                  <div className="lightbox__nav">
                    <button
                      type="button"
                      className="lightbox__step"
                      onClick={() => stepGallery(-1)}
                      aria-label="上一张截图"
                    >
                      上一张
                    </button>
                    <button
                      type="button"
                      className="lightbox__step"
                      onClick={() => stepGallery(1)}
                      aria-label="下一张截图"
                    >
                      下一张
                    </button>
                    <button
                      ref={closeRef}
                      type="button"
                      className="lightbox__close"
                      onClick={() => setZoomOpen(false)}
                    >
                      <CloseIcon size={18} />
                      关闭
                    </button>
                  </div>
                </div>
                <img
                  key={active.id}
                  src={withBase(active.image)}
                  alt={active.alt}
                  width={1600}
                  height={1000}
                />
                <p aria-live="polite">{active.caption}</p>
              </div>
            </div>,
            document.body,
          )
        : null}
    </section>
  );
}
