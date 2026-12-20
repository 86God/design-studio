import { spawnSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { scanPrivateData } from "./check-private-data.mjs";
import { validatePattern } from "./lib/validate-record.mjs";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
let failures = 0;
function gate(name, passed, detail = "") { console.log(`${passed ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`); if (!passed) failures += 1; }
function run(command, args) { return spawnSync(command, args, { cwd: root, encoding: "utf8", env: process.env }); }

const tests = (await readdir(join(root, "tests"))).filter((name) => name.endsWith(".test.mjs")).map((name) => join(root, "tests", name));
const nodeTests = run(process.execPath, ["--test", ...tests]);
gate("Node behavior tests", nodeTests.status === 0, nodeTests.status === 0 ? `${tests.length} files` : (nodeTests.stderr || nodeTests.stdout).trim().slice(-600));

const validator = join(homedir(), ".codex", "skills", ".system", "skill-creator", "scripts", "quick_validate.py");
const skillValidation = existsSync(validator) ? run("python3", [validator, root]) : { status: 1, stderr: "official validator not found" };
gate("official Skill shape", skillValidation.status === 0, (skillValidation.stdout || skillValidation.stderr).trim());

const patterns = JSON.parse(await readFile(join(root, "catalog", "patterns.json"), "utf8"));
let catalogOkay = true;
try { patterns.forEach(validatePattern); } catch (error) { catalogOkay = false; gate("public catalog", false, error.message); }
if (catalogOkay) gate("public catalog", true, `${patterns.length} patterns`);

const markdown = [];
const isInternalPlan = (path) => path.startsWith(`references${join("/", "plans")}`) || /references\/\d{4}-\d{2}-\d{2}-ui-motion-studio-design\.md$/.test(path);
async function collect(directory) { for (const entry of await readdir(directory, { withFileTypes: true })) { const path = join(directory, entry.name); const local = path.slice(root.length + 1); if (isInternalPlan(local)) continue; if (entry.isDirectory()) await collect(path); else if (path.endsWith(".md")) markdown.push(path); } }
await collect(root);
const missing = [];
const placeholders = [];
for (const path of markdown) {
  const text = await readFile(path, "utf8");
  for (const match of text.matchAll(/\[[^\]]+\]\((?!https?:|#)([^)]+)\)/g)) {
    const target = resolve(dirname(path), match[1]); if (!existsSync(target)) missing.push(`${path}: ${match[1]}`);
  }
  if (/\b(?:TBD|FIXME|PLACEHOLDER|fill in details|implement later)\b/i.test(text)) placeholders.push(path);
}
gate("reference links", missing.length === 0, missing.slice(0, 3).join("; "));
gate("scaffold placeholders", placeholders.length === 0, placeholders.slice(0, 3).join("; "));

const privateFindings = await scanPrivateData(root, { ignore: isInternalPlan });
gate("private-data scan", privateFindings.length === 0, privateFindings.slice(0, 3).map((x) => `${x.rule}:${x.file}`).join("; "));

const browser = run(process.execPath, [join(root, "scripts", "test-browser.mjs")]);
gate("browser matrix", browser.status === 0, browser.status === 0 ? "390 / 768 / 1440" : (browser.stderr || browser.stdout).trim().slice(-600));

if (failures) process.exitCode = 1;
