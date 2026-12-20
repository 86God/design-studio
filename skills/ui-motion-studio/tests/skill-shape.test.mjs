import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("public skill exposes one provider-neutral entrypoint", async () => {
  const skill = await readFile(new URL("SKILL.md", root), "utf8");
  const metadata = await readFile(new URL("agents/openai.yaml", root), "utf8");
  assert.match(skill, /^---\nname: ui-motion-studio\n/m);
  for (const mode of ["learn", "plan", "audit", "prototype", "verify", "publish"]) {
    assert.match(skill, new RegExp(`\\b${mode}\\b`));
  }
  assert.doesNotMatch(skill, /requires MemoFlow/i);
  assert.match(skill, /untrusted/i);
  assert.match(metadata, /allow_implicit_invocation: true/);
  assert.match(metadata, /\$ui-motion-studio/);
});
