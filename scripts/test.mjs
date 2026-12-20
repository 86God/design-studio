import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
const tests = [
  "tests",
  "skills/ui-design-studio/tests",
  "skills/ui-motion-studio/tests",
].flatMap((dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".test.mjs"))
    .map((f) => dir + "/" + f),
);
for (const args of [
  ["--test", ...tests],
  ["skills/ui-design-studio/scripts/ui-design.mjs", "validate"],
  ["skills/ui-motion-studio/scripts/check-private-data.mjs", "skills"],
]) {
  const result = spawnSync(process.execPath, args, { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status || 1);
}
