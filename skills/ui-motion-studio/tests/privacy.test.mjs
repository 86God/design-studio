import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scanPrivateData } from "../scripts/check-private-data.mjs";

test("private-data gate rejects secrets and private locators", async () => {
  const root = await mkdtemp(join(tmpdir(), "ui.motion-privacy-"));
  await mkdir(join(root, "catalog"));
  await writeFile(join(root, "catalog", "ok.json"), '{"url":"https://www.w3.org/WAI/WCAG22/"}');
  assert.deepEqual(await scanPrivateData(root), []);
  const secret = ["sk", "test", "secret"].join("-");
  const locator = ["", "Users", "example", "private.mov"].join("/");
  await writeFile(join(root, "catalog", "bad.json"), JSON.stringify({ token: secret, locator }));
  const findings = await scanPrivateData(root);
  assert.ok(findings.some((item) => item.rule === "secret"));
  assert.ok(findings.some((item) => item.rule === "private-locator"));
  assert.deepEqual(await scanPrivateData(root, { ignore: (path) => path === "catalog/bad.json" }), []);
  await writeFile(join(root, "LEAK"), JSON.stringify({ token: secret }));
  assert.ok((await scanPrivateData(root)).some((item) => item.file === "LEAK"));
});
