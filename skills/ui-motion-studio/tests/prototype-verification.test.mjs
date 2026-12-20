import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("prototype and verification workflows preserve repository and evidence boundaries", async () => {
  const root = new URL("../references/", import.meta.url);
  const prototype = await readFile(new URL("prototyping-workflow.md", root), "utf8");
  const verification = await readFile(new URL("verification-workflow.md", root), "utf8");
  assert.match(prototype, /outside the target repository/i);
  assert.match(prototype, /accepted product direction/i);
  assert.match(prototype, /Stop for selection only when/i);
  assert.match(prototype, /autonomous-choice.*implementation authorization/is);
  assert.match(verification, /browser-verified.*does not.*platform-compiled/is);
  assert.match(verification, /physical-device-verified/);
});
