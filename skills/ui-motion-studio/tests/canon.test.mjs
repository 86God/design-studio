import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const load = async (name) => JSON.parse(await readFile(new URL(`catalog/${name}`, root), "utf8"));

test("canon spans authoritative owners and every principle is traceable", async () => {
  const [sources, principles, conflicts] = await Promise.all([
    load("canon-sources.json"), load("principles.json"), load("conflicts.json")
  ]);
  assert.ok(new Set(sources.map((item) => item.owner)).size >= 4);
  const sourceIds = new Set(sources.map((item) => item.id));
  for (const principle of principles) {
    assert.ok(principle.source_ids.length > 0);
    assert.ok(principle.source_ids.every((id) => sourceIds.has(id)));
  }
  assert.deepEqual(conflicts.priority.slice(0, 2), ["safety-accessibility-privacy", "platform-constraints"]);
});
