#!/usr/bin/env node
/**
 * 生成站点的字体子集：中文四档字重按全站文案裁剪，拉丁字体保留可变轴。
 * 修改 src/、index.html 或 README.md 的文案后重新执行 `pnpm fonts`。
 */
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = join(root, "src/assets/fonts");
mkdirSync(outDir, { recursive: true });

const extensions = new Set([".tsx", ".ts", ".html", ".css", ".md", ".json"]);
const chars = new Set();

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) walk(path);
    else if (extensions.has(entry.slice(entry.lastIndexOf(".")))) {
      for (const char of readFileSync(path, "utf8")) chars.add(char);
    }
  }
}

walk(join(root, "src"));
for (const char of readFileSync(join(root, "index.html"), "utf8")) chars.add(char);
if (existsSync(join(root, "README.md"))) {
  for (const char of readFileSync(join(root, "README.md"), "utf8")) chars.add(char);
}

for (let code = 0x20; code <= 0x7e; code += 1) chars.add(String.fromCodePoint(code));
for (const char of "·—–…“”‘’「」『』《》〈〉【】、，。；：！？（）≥≤×÷±°•§¶†‡№") chars.add(char);

const text = [...chars].join("");
const charsetFile = "/tmp/multica-charset.txt";
writeFileSync(charsetFile, text);

const faces = [
  { weight: 400, file: "NotoSansCJK-Regular.ttc" },
  { weight: 500, file: "NotoSansCJK-Medium.ttc" },
  { weight: 700, file: "NotoSansCJK-Bold.ttc" },
  { weight: 900, file: "NotoSansCJK-Black.ttc" },
];

for (const face of faces) {
  const source = `/usr/share/fonts/opentype/noto/${face.file}`;
  const target = join(outDir, `multica-sans-sc-${face.weight}.woff2`);
  execFileSync("pyftsubset", [
    source,
    "--font-number=2",
    `--text-file=${charsetFile}`,
    "--flavor=woff2",
    "--layout-features=*",
    "--no-hinting",
    "--desubroutinize",
    `--output-file=${target}`,
  ]);
  console.log(
    `multica-sans-sc-${face.weight}.woff2`,
    `${Math.round(statSync(target).size / 1024)} KB`,
  );
}

const latinFaces = [
  [
    "node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2",
    "archivo-latin-normal.woff2",
  ],
  [
    "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
    "jetbrains-mono-latin-normal.woff2",
  ],
];

for (const [from, to] of latinFaces) {
  const source = join(root, from);
  if (!existsSync(source)) {
    console.warn(`missing font: ${from}`);
    continue;
  }
  const target = join(outDir, to);
  copyFileSync(source, target);
  console.log(to, `${Math.round(statSync(target).size / 1024)} KB`);
}

console.log(`charset: ${chars.size} characters`);
