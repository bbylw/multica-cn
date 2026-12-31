import { useEffect, useMemo, useRef, useState } from "react";
import { DOCS, docNumber } from "../data/docs";
import { useEscape } from "../lib/hooks";
import { navigate } from "../lib/router";
import { ensureSearchIndex, searchDocs, SEARCH_SUGGESTIONS, type SearchEntry } from "../lib/search";
import { CloseIcon, SearchIcon } from "./icons";

type SearchDialogProps = {
  open: boolean;
  onClose: () => void;
};

const QUICK_SLUGS = ["quickstart", "concepts", "providers", "self-hosting"];

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const lastFocused = useRef<HTMLElement | null>(null);

  useEscape(open, onClose);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      setActiveIndex(0);
      return;
    }
    lastFocused.current = document.activeElement as HTMLElement | null;
    document.body.classList.add("no-scroll");
    void ensureSearchIndex();
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove("no-scroll");
      lastFocused.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (!q) {
      setResults([]);
      setLoading(false);
      setActiveIndex(0);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      void searchDocs(q).then((list) => {
        if (cancelled) return;
        setResults(list);
        setActiveIndex(0);
        setLoading(false);
      });
    }, 110);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, open]);

  const activeList = useMemo(() => {
    if (!query.trim()) return [];
    return results;
  }, [query, results]);

  const go = (href: string) => {
    onClose();
    navigate(href);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const nodes = Array.from(
        root.querySelectorAll<HTMLElement>("input, button:not([disabled]), a[href]"),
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
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const q = query.trim();

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!activeList.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % activeList.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + activeList.length) % activeList.length);
    } else if (event.key === "Enter") {
      const target = activeList[activeIndex];
      if (target) {
        event.preventDefault();
        go(`/docs/${target.slug}/`);
      }
    }
  };

  return (
    <div
      className="search-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="搜索手册"
        ref={dialogRef}
      >
        <div className="search-dialog__bar">
          <SearchIcon size={19} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="搜索手册：Lead Agent、小队、自托管、CLI…"
            aria-label="搜索手册关键词"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="search-dialog__close"
            onClick={onClose}
            aria-label="关闭搜索"
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <div className="search-dialog__body" aria-live="polite">
          {!q ? (
            <>
              <p className="search-dialog__label">常用搜索</p>
              <div className="search-dialog__chips">
                {SEARCH_SUGGESTIONS.map((item) => (
                  <button key={item} type="button" onClick={() => setQuery(item)}>
                    {item}
                  </button>
                ))}
              </div>
              <p className="search-dialog__label">直接翻开</p>
              <ul className="search-dialog__quick">
                {QUICK_SLUGS.map((slug) => {
                  const doc = DOCS.find((item) => item.slug === slug);
                  if (!doc) return null;
                  return (
                    <li key={slug}>
                      <button type="button" onClick={() => go(`/docs/${doc.slug}/`)}>
                        <span className="search-dialog__num">{docNumber(slug)}</span>
                        <span>
                          <strong>{doc.title}</strong>
                          <small>{doc.description}</small>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : loading ? (
            <p className="search-dialog__empty">正在检索…</p>
          ) : activeList.length ? (
            <>
              <p className="search-dialog__label">
                找到 {activeList.length} 条结果 <span>方向键选择 · Enter 打开 · Esc 关闭</span>
              </p>
              <ul className="search-results">
                {activeList.map((entry, index) => (
                  <li key={`${entry.slug}-${entry.heading}-${index}`}>
                    <button
                      type="button"
                      className={index === activeIndex ? "is-active" : ""}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => go(`/docs/${entry.slug}/`)}
                    >
                      <span className="search-results__meta">
                        {docNumber(entry.slug)} · {entry.docTitle}
                      </span>
                      <strong>{entry.heading}</strong>
                      <small>{entry.excerpt}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="search-dialog__empty">
              <p>没有找到与“{q}”相关的章节。</p>
              <button type="button" onClick={() => setQuery("")}>
                清空关键词
              </button>
            </div>
          )}
        </div>

        <div className="search-dialog__foot">
          <span>共 {DOCS.length} 篇手册</span>
          <span>Esc 关闭</span>
        </div>
      </div>
    </div>
  );
}
