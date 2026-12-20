import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("optional adapters terminate at SourceBundle without pasted credentials", async () => {
  const names = ["local-files", "web-content", "screenshots", "design-tools", "knowledge-connectors", "memoflow"];
  for (const name of names) {
    const text = await readFile(new URL(`../references/adapters/${name}.md`, import.meta.url), "utf8");
    assert.match(text, /SourceBundle/);
    assert.doesNotMatch(text, /paste (?:your )?(?:token|api key)/i);
  }
  const skill = await readFile(new URL("../SKILL.md", import.meta.url), "utf8");
  assert.doesNotMatch(skill, /required connector|requires MemoFlow/i);
});
