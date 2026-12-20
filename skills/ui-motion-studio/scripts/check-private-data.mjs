import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const RULES = [
  ["secret", /(?:\bsk-[A-Za-z0-9_-]{8,}|api[_-]?key["']?\s*[:=]\s*["'][^"']+)/i],
  ["private-state", /\.codex\/ui-motion-studio\/(?:library|evidence|exports)\//],
  ["connector-id", /(?:content_id|memo(?:flow)?[_-]?id)["']?\s*[:=]\s*["'][A-Za-z0-9_-]+/i],
  ["private-locator", /["']locator["']\s*:\s*["']\/(?:Users|home)\//i]
];
const TEXT_EXTENSIONS = new Set([".md", ".json", ".yaml", ".yml", ".mjs", ".js", ".css", ".html", ".py", ""]);

async function files(root, base, ignore) {
  const result = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const path = join(root, entry.name);
    const local = relative(base, path);
    if (ignore?.(local)) continue;
    if (entry.isDirectory()) result.push(...await files(path, base, ignore)); else result.push(path);
  }
  return result;
}

export async function scanPrivateData(root, { ignore } = {}) {
  const findings = [];
  for (const path of await files(root, root, ignore)) {
    const suffix = extname(path);
    if (!TEXT_EXTENSIONS.has(suffix)) continue;
    const content = await readFile(path, "utf8");
    for (const [rule, pattern] of RULES) if (pattern.test(content)) findings.push({ rule, file: relative(root, path) });
  }
  return findings;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] || fileURLToPath(new URL("../", import.meta.url));
  const findings = await scanPrivateData(root);
  if (findings.length) {
    for (const item of findings) console.error(`${item.rule}: ${item.file}`);
    process.exitCode = 1;
  } else console.log("private-data scan: pass");
}
