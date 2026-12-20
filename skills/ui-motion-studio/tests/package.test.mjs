import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, access, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { stagePackage } from "../scripts/package.mjs";
import { scanPrivateData } from "../scripts/check-private-data.mjs";

test("publication staging is self-contained and excludes private planning state", async () => {
  const output = await mkdtemp(join(tmpdir(), "ui-motion-package-"));
  const staged = await stagePackage({ output });
  await access(join(staged, "SKILL.md"));
  await access(join(staged, "third_party", "finesse-ui.LICENSE.txt"));
  await access(join(staged, "assets", "motion-lab", "index.html"));
  await access(join(staged, "catalog", "patterns.json"));
  await access(join(staged, "examples", "new-product-plan", "input.json"));
  const manifest = JSON.parse(await readFile(join(staged, "manifest.json"), "utf8"));
  assert.ok(manifest.files.length > 20);
  assert.ok(manifest.files.every((item) => /^[a-f0-9]{64}$/.test(item.sha256)));
  assert.ok(!manifest.files.some((item) => item.path.includes("references/plans") || item.path.includes("2026-09-19-ui-motion-studio-design")));
  assert.deepEqual(await scanPrivateData(staged), []);
  for (const entry of manifest.files) {
    const textLike = /\.(?:md|json|mjs|js|css|html|py|yaml)$/.test(entry.path);
    if (textLike) assert.doesNotMatch(await readFile(join(staged, entry.path), "utf8"), /\/Users\/[A-Za-z0-9_-]+/);
  }
});
