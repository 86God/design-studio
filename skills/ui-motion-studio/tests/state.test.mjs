import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, access, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { initializeState } from "../scripts/init-state.mjs";

test("private state is idempotent and separate from the public skill", async () => {
  const root = await mkdtemp(join(tmpdir(), "ui-motion-state-"));
  await initializeState(root);
  await access(join(root, "library", "candidates"));
  await access(join(root, "evidence"));
  const settingsPath = join(root, "settings.json");
  const settings = JSON.parse(await readFile(settingsPath, "utf8"));
  assert.equal(settings.schema_version, 1);
  await writeFile(settingsPath, '{"schema_version":99}\n');
  await initializeState(root);
  assert.equal(JSON.parse(await readFile(settingsPath, "utf8")).schema_version, 99);
});
