import test from "node:test";
import assert from "node:assert/strict";
import { buildReviewRecord, reviewPromotion } from "../assets/motion-lab/review-model.mjs";

test("promotion requires browser proof, checks, and redistributable bundled media", () => {
  assert.equal(reviewPromotion({ grade: "lab-implemented", checks: ["a11y"] }).accepted, false);
  assert.equal(reviewPromotion({ grade: "browser-verified", checks: ["a11y", "responsive", "reduced-motion"], bundledMedia: true, rights: "unknown" }).accepted, false);
  const accepted = reviewPromotion({ grade: "browser-verified", checks: ["a11y", "responsive", "reduced-motion"], bundledMedia: false, rights: "unknown" });
  assert.equal(accepted.accepted, true);
  assert.equal(accepted.promoted_grade, "browser-verified");
});

test("review export records a human decision without mutating the catalog", () => {
  const record = buildReviewRecord({ patternId: "press-feedback", decision: "keep", notes: "Clear and fast", evidenceGrade: "browser-verified", exportedAt: "2026-09-19T00:00:00Z" });
  assert.deepEqual(record, { schema_version: 1, pattern_id: "press-feedback", decision: "keep", notes: "Clear and fast", evidence_grade: "browser-verified", exported_at: "2026-09-19T00:00:00Z", mutates_public_catalog: false });
});
