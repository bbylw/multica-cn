import { highlight } from "sugar-high";
import { lang as normalizeLang } from "sugar-high/lang";

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/** Highlight a code snippet with sugar-high, falling back to escaped plain text. */
export function highlightCode(code: string, language = "bash") {
  const canonical = normalizeLang(language);
  if (!canonical) return escapeHtml(code);
  try {
    return highlight(code, { lang: canonical });
  } catch {
    return escapeHtml(code);
  }
}
