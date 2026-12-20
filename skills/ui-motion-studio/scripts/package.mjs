import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { scanPrivateData } from "./check-private-data.mjs";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const INCLUDED = ["LICENSE", "SKILL.md", "agents", "assets", "catalog", "examples", "references", "scripts", "tests", "third_party"];

function allowed(source) {
  const path = relative(root, source);
  if (!path) return true;
  if (path.split(sep).includes("plans")) return false;
  if (path.split(sep).includes("__pycache__") || path.endsWith(".pyc")) return false;
  if (/references\/\d{4}-\d{2}-\d{2}-ui-motion-studio-design\.md$/.test(path)) return false;
  if ([".DS_Store", "manifest.json"].includes(basename(path))) return false;
  return true;
}

async function walk(directory) {
  const output = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) output.push(...await walk(path)); else output.push(path);
  }
  return output;
}

export async function stagePackage({ output }) {
  if (!output) throw new TypeError("output directory is required");
  const destination = resolve(output, "ui-motion-studio");
  await mkdir(destination, { recursive: false });
  for (const name of INCLUDED) {
    const source = join(root, name);
    await cp(source, join(destination, name), { recursive: true, filter: allowed });
  }
  const findings = await scanPrivateData(destination);
  if (findings.length) throw new Error(`private-data scan failed: ${JSON.stringify(findings)}`);
  const files = [];
  for (const path of (await walk(destination)).sort()) {
    const content = await readFile(path);
    files.push({ path: relative(destination, path), bytes: content.length, sha256: createHash("sha256").update(content).digest("hex") });
  }
  const version = JSON.parse(await readFile(join(destination, "catalog", "version.json"), "utf8"));
  const manifest = { name: "ui-motion-studio", version: version.skill_version, generated_at: new Date().toISOString(), files };
  await writeFile(join(destination, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  return destination;
}

function outputArg(argv) { const index = argv.indexOf("--output"); return index >= 0 ? argv[index + 1] : null; }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const staged = await stagePackage({ output: outputArg(process.argv.slice(2)) });
  console.log(staged);
}
