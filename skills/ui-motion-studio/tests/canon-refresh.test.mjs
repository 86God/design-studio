import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { proposeCanonUpdate } from "../scripts/propose-canon-update.mjs";

test("canon refresh creates a private proposal and never mutates stable canon", async () => {
  const state = await mkdtemp(join(tmpdir(), "ui-motion-refresh-"));
  const before = await readFile(new URL("../catalog/principles.json", import.meta.url), "utf8");
  const proposal = await proposeCanonUpdate({ stateRoot: state, sourceId: "apple-motion", oldValue: "v1", proposedValue: "v2", rationale: "source revision", conflicts: ["existing timing"] });
  assert.match(proposal.path, /library\/candidates/);
  assert.equal(proposal.record.requires_explicit_promotion, true);
  assert.equal(await readFile(new URL("../catalog/principles.json", import.meta.url), "utf8"), before);
});
