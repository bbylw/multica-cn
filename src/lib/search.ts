import { DOCS } from "../data/docs";
import { getMarkdown } from "../data/docsContent";

export type SearchEntry = {
  slug: string;
  docTitle: string;
  nav: string;
  eyebrow: string;
  heading: string;
  excerpt: string;
  haystack: string;
  titleHaystack: string;
};

let indexPromise: Promise<SearchEntry[]> | null = null;

function cleanMarkdown(text: string) {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, " ")
    .replace(/^\s*[-+]\s+/gm, " ")
    .replace(/^\s*\d+\.\s+/gm, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_>#|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseDoc(slug: string, raw: string): SearchEntry[] {
  const doc = DOCS.find((item) => item.slug === slug);
  if (!doc) return [];
  const lines = raw.split(/\r?\n/);
  const base = {
    slug,
    docTitle: doc.title,
    nav: doc.nav,
    eyebrow: doc.eyebrow,
    titleHaystack: `${doc.title} ${doc.nav} ${doc.description} ${doc.eyebrow}`.toLowerCase(),
  };
  const entries: SearchEntry[] = [
    {
      ...base,
      heading: doc.title,
      excerpt: doc.description,
      haystack: `${base.titleHaystack} ${cleanMarkdown(raw).slice(0, 800)}`.toLowerCase(),
    },
  ];

  let heading = "";
  let body: string[] = [];
  let inFence = false;
  const flush = () => {
    if (!heading) return;
    const text = cleanMarkdown(body.join("\n"));
    if (text.length < 12) return;
    entries.push({
      ...base,
      heading,
      excerpt: text.slice(0, 170),
      haystack: `${base.titleHaystack} ${heading} ${text}`.toLowerCase(),
    });
  };
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^#{2,3}\s+(.+)$/.exec(line.trim());
    if (match) {
      flush();
      heading = match[1]?.replace(/[`*_]/g, "").trim() ?? "";
      body = [];
    } else if (heading) {
      body.push(line);
    }
  }
  flush();
  return entries;
}

export function ensureSearchIndex() {
  if (!indexPromise) {
    indexPromise = Promise.resolve().then(() =>
      DOCS.flatMap((doc) => parseDoc(doc.slug, getMarkdown(doc.slug) ?? "")),
    );
  }
  return indexPromise;
}

function snippetFor(entry: SearchEntry, token: string) {
  if (!token) return entry.excerpt;
  const lower = entry.excerpt.toLowerCase();
  const at = lower.indexOf(token);
  if (at < 0) return entry.excerpt;
  const start = Math.max(0, at - 24);
  return `${start > 0 ? "…" : ""}${entry.excerpt.slice(start, start + 150)}${start + 150 < entry.excerpt.length ? "…" : ""}`;
}

export async function searchDocs(query: string) {
  const entries = await ensureSearchIndex();
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of entries) {
    if (!tokens.every((token) => entry.haystack.includes(token))) continue;
    let score = 1;
    if (entry.titleHaystack.includes(tokens[0] ?? "")) score += 6;
    if (entry.heading.toLowerCase().includes(tokens[0] ?? "")) score += 4;
    for (const token of tokens) {
      if (entry.heading.toLowerCase().includes(token)) score += 2;
    }
    scored.push({ entry, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 9).map(({ entry, score }) => ({
    ...entry,
    excerpt: snippetFor(entry, tokens[0] ?? ""),
    score,
  }));
}

export const SEARCH_SUGGESTIONS = [
  "快速开始",
  "Lead Agent",
  "小队",
  "自托管",
  "Claude Code",
  "运行时",
  "Webhook",
];
