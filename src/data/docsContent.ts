import { marked } from "marked";
import { highlightCode } from "../lib/highlight";
import { withBase } from "../lib/router";
import { DOCS } from "./docs";

const rawDocs = import.meta.glob("../content/docs/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export function getMarkdown(slug: string) {
  return rawDocs[`../content/docs/${slug}.md`];
}

export type TocItem = { id: string; text: string; level: 2 | 3 };

const LANG_LABELS: Record<string, string> = {
  bash: "SHELL",
  sh: "SHELL",
  shell: "SHELL",
  powershell: "POWERSHELL",
  json: "JSON",
  text: "TEXT",
  txt: "TEXT",
  yaml: "YAML",
  yml: "YAML",
  toml: "TOML",
  go: "GO",
  typescript: "TS",
  ts: "TS",
  md: "MARKDOWN",
};

/**
 * CommonMark refuses to close **strong** when the closing delimiter is preceded by
 * punctuation (e.g. a full-width parenthesis) and followed by a CJK character.
 * Convert bold spans to inline HTML outside fenced blocks and inline code first.
 */
function normalizeEmphasis(markdown: string) {
  let inFence = false;
  const lines = markdown.split(/\r?\n/);
  const fixed = lines.map((line) => {
    if (/^\s*(?:```|~~~)/.test(line)) {
      inFence = !inFence;
      return line;
    }
    if (inFence) return line;
    return line
      .split(/(`+[^`]*`+)/g)
      .map((part, index) =>
        index % 2 === 1 ? part : part.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "<strong>$1</strong>"),
      )
      .join("");
  });
  return fixed.join("\n");
}

export function renderMarkdown(markdown: string): { html: string; toc: TocItem[] } {
  const prepared = normalizeEmphasis(markdown);
  const rawHtml = marked.parse(prepared, { async: false, gfm: true }) as string;
  const doc = new DOMParser().parseFromString(rawHtml, "text/html");
  const toc: TocItem[] = [];

  doc.querySelectorAll("h1").forEach((heading) => heading.remove());

  doc.querySelectorAll("h2, h3").forEach((heading, index) => {
    const id = `section-${index + 1}`;
    const text = heading.textContent?.trim() ?? "";
    heading.id = id;
    const anchor = doc.createElement("a");
    anchor.className = "doc-anchor";
    anchor.href = `#${id}`;
    anchor.setAttribute("aria-label", `链接到 ${text}`);
    anchor.textContent = "#";
    heading.appendChild(anchor);
    toc.push({ id, text, level: heading.tagName === "H2" ? 2 : 3 });
  });

  doc.querySelectorAll("pre").forEach((pre) => {
    const codeEl = pre.querySelector("code");
    const rawCode = (codeEl?.textContent ?? pre.textContent ?? "").replace(/\n$/, "");
    const langClass = codeEl?.className.match(/language-([\w+-]+)/)?.[1] ?? "text";
    const lower = langClass.toLowerCase();
    const label = LANG_LABELS[lower] ?? lower.toUpperCase();
    const wrapper = doc.createElement("div");
    wrapper.className = "code-block";
    const bar = doc.createElement("div");
    bar.className = "code-block__bar";
    const dots = doc.createElement("span");
    dots.className = "code-block__dots";
    dots.setAttribute("aria-hidden", "true");
    dots.innerHTML = "<i></i><i></i><i></i>";
    const lang = doc.createElement("span");
    lang.className = "code-block__lang";
    lang.textContent = label;
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "code-block__copy";
    button.textContent = "复制";
    button.dataset.code = rawCode;
    button.dataset.copyLabel = `复制 ${label} 代码`;
    button.setAttribute("aria-label", `复制 ${label} 代码`);
    bar.append(dots, lang, button);
    const newPre = doc.createElement("pre");
    newPre.tabIndex = 0;
    newPre.setAttribute("aria-label", `${label} 代码`);
    const newCode = doc.createElement("code");
    newCode.innerHTML = highlightCode(rawCode, lower);
    newPre.appendChild(newCode);
    wrapper.append(bar, newPre);
    pre.replaceWith(wrapper);
  });

  doc.querySelectorAll("a").forEach((anchor) => {
    const href = anchor.getAttribute("href") ?? "";
    if (!href) return;
    if (/^(https?:|mailto:)/i.test(href)) {
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noreferrer");
      return;
    }
    if (href.startsWith("#")) return;
    let target = href;
    const hashAt = href.indexOf("#");
    const hash = hashAt >= 0 ? href.slice(hashAt) : "";
    const docMatch = /(?:^|\/)([a-z0-9-]+)\.md(?:#.*)?$/i.exec(href);
    const targetDoc = docMatch?.[1] ? DOCS.find((item) => item.slug === docMatch[1]) : undefined;
    if (targetDoc) {
      target = `/docs/${targetDoc.slug}${hash}`;
      if (/\.md(?:#.*)?$/i.test(anchor.textContent?.trim() ?? "")) {
        anchor.textContent = targetDoc.title;
      }
    } else if (/^https?:/i.test(target)) {
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noreferrer");
      return;
    }
    if (target.startsWith("/")) {
      anchor.setAttribute("href", withBase(target));
      if (target === "/" || target.startsWith("/docs")) {
        anchor.dataset.internal = "true";
        anchor.dataset.to = target;
      } else {
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noreferrer");
      }
    }
  });

  doc.querySelectorAll("table").forEach((table) => {
    if (table.parentElement?.classList.contains("doc-table-wrap")) return;
    const wrap = doc.createElement("div");
    wrap.className = "doc-table-wrap";
    table.replaceWith(wrap);
    wrap.appendChild(table);
    const columns = table.querySelectorAll("thead th").length;
    if (columns >= 3) {
      wrap.tabIndex = 0;
      wrap.setAttribute("role", "region");
      const firstHeader = table.querySelector("thead th")?.textContent?.trim();
      wrap.setAttribute(
        "aria-label",
        firstHeader ? `数据表：${firstHeader}（可横向滚动）` : "数据表（可横向滚动）",
      );
    }
    wrap.querySelectorAll("td code").forEach((code) => {
      if ((code.textContent?.trim().length ?? 0) > 24) code.classList.add("code-wrap");
    });
  });

  doc.querySelectorAll("img").forEach((img) => {
    img.setAttribute("loading", "lazy");
    img.setAttribute("decoding", "async");
  });

  return { html: doc.body.innerHTML, toc };
}
