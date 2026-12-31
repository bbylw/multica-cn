import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite-plus";
import { DOCS } from "./src/data/docs";

const SITE_ORIGIN = "https://multica.ndjp.net";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Rewrite the shared SPA shell so every static deep link gets its own title, description and canonical URL. */
function applyDocHead(html: string, title: string, description: string, url: string) {
  let out = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  const setMeta = (key: string, value: string) => {
    const safeKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(
      `(<meta\\b[^>]*?(?:name|property)=["']${safeKey}["'][^>]*?\\scontent=["'])[^"']*(["'])`,
    );
    if (pattern.test(out)) out = out.replace(pattern, `$1${escapeHtml(value)}$2`);
  };
  setMeta("description", description);
  setMeta("og:title", title);
  setMeta("og:description", description);
  setMeta("og:url", url);
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);
  out = out.replace(
    /(<link\b[^>]*?rel=["']canonical["'][^>]*?href=["'])[^"']*(["'])/,
    `$1${escapeHtml(url)}$2`,
  );
  return out;
}

/** GitHub Pages serves 404.html for unknown paths; copy the SPA shell to every docs deep link. */
function spaFallback(): Plugin {
  let outDir = "dist";
  return {
    name: "multica-spa-fallback",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const indexFile = resolve(outDir, "index.html");
      const html = readFileSync(indexFile, "utf8");
      const notFoundHtml = html
        .replace(/<title>[\s\S]*?<\/title>/, "<title>页面不存在 · Multica</title>")
        .replace(
          /(<meta\s+name="description"\s+content=")[^"]*(")/,
          "$1没有找到这个页面。回到 Multica 工作台或打开手册继续浏览。$2",
        )
        .replace(
          /<meta name="robots" content="[^"]*"/,
          '<meta name="robots" content="noindex, follow" />',
        )
        .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, "$1页面不存在 · Multica$2")
        .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, "$1页面不存在 · Multica$2")
        .replace(/\s*<link rel="canonical"[^>]*>/, "");
      writeFileSync(resolve(outDir, "404.html"), notFoundHtml);
      mkdirSync(resolve(outDir, "docs"), { recursive: true });

      writeFileSync(
        resolve(outDir, "docs", "index.html"),
        applyDocHead(
          html,
          "Multica 手册 — 从第一次执行到整套自托管",
          "17 篇手册覆盖快速开始、核心概念、智能体、小队、项目、自动化、CLI、自托管、安全模型与架构。",
          `${SITE_ORIGIN}/docs/`,
        ),
      );

      const docsDir = resolve(process.cwd(), "src/content/docs");
      const files = readdirSync(docsDir).filter((file) => file.endsWith(".md"));
      for (const file of files) {
        const slug = file.slice(0, -3);
        const meta = DOCS.find((doc) => doc.slug === slug);
        const routeDir = resolve(outDir, "docs", slug);
        mkdirSync(routeDir, { recursive: true });
        const page = meta
          ? applyDocHead(
              html,
              `${meta.title} · Multica 手册`,
              meta.description,
              `${SITE_ORIGIN}/docs/${slug}/`,
            )
          : html;
        writeFileSync(resolve(routeDir, "index.html"), page);
      }

      const lastmod = new Date().toISOString().slice(0, 10);
      const paths = [
        "/",
        "/docs/",
        ...DOCS.filter((doc) => files.includes(`${doc.slug}.md`)).map(
          (doc) => `/docs/${doc.slug}/`,
        ),
      ];
      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...paths.map(
          (path) => `  <url><loc>${SITE_ORIGIN}${path}</loc><lastmod>${lastmod}</lastmod></url>`,
        ),
        "</urlset>",
        "",
      ].join("\n");
      writeFileSync(resolve(outDir, "sitemap.xml"), sitemap);
    },
  };
}

export default defineConfig({
  base: process.env.PAGES_BASE || "/",
  plugins: [react(), spaFallback()],
  build: {
    target: "es2022",
    cssMinify: "lightningcss",
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/react")) return "vendor-react";
          if (id.includes("node_modules/sugar-high")) return "vendor-highlight";
          if (id.includes("node_modules/marked")) return "vendor-markdown";
        },
      },
    },
  },
  lint: {
    ignorePatterns: ["node_modules/**", "dist/**", "public/**", "scripts/**"],
  },
  fmt: {
    ignorePatterns: ["README.md", "node_modules/**", "dist/**", "public/**", "src/content/**"],
  },
});
