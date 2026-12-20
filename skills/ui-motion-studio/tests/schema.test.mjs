import test from "node:test";
import assert from "node:assert/strict";
import { validateSourceBundle, validatePattern, validateEvidence } from "../scripts/lib/validate-record.mjs";

test("source bundles require provenance and knowledge authority", () => {
  assert.throws(() => validateSourceBundle({ source_id: "x" }), /source_type/);
  assert.doesNotThrow(() => validateSourceBundle({
    source_id: "manual-1", source_type: "manual", knowledge_lane: "frontier",
    authority: "observed", title: "Card expansion observation",
    observed_at: "2026-09-19T00:00:00Z",
    provenance: { adapter: "manual", locator: "private" },
    rights: { redistribution: "unknown", notes: "" }
  }));
});

test("patterns require behavioral and accessibility semantics", () => {
  assert.throws(() => validatePattern({ id: "press" }), /intent/);
  assert.throws(() => validateEvidence({ id: "e1", grade: "native-ish" }), /grade/);
});
