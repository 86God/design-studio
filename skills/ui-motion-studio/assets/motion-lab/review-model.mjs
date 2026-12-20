const REQUIRED = ["a11y", "responsive", "reduced-motion"];
export function reviewPromotion(input) {
  if (input.grade !== "browser-verified") return { accepted: false, reason: "browser verification required" };
  if (!REQUIRED.every((check) => input.checks?.includes(check))) return { accepted: false, reason: "required checks missing" };
  if (input.bundledMedia && input.rights !== "allowed") return { accepted: false, reason: "bundled media rights unresolved" };
  return { accepted: true, promoted_grade: "browser-verified", native_grade: null };
}

export function buildReviewRecord({ patternId, decision, notes = "", evidenceGrade, exportedAt = new Date().toISOString() }) {
  if (!patternId || !["keep", "revise", "reject"].includes(decision)) throw new TypeError("valid pattern and review decision are required");
  return { schema_version: 1, pattern_id: patternId, decision, notes, evidence_grade: evidenceGrade, exported_at: exportedAt, mutates_public_catalog: false };
}
