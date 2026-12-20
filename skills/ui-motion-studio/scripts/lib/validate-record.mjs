const LANES = new Set(["foundation", "frontier", "product"]);
const AUTHORITIES = new Set(["authoritative", "reviewed", "observed", "inferred"]);
export const EVIDENCE_GRADES = ["sourced", "specified", "lab-implemented", "browser-verified", "platform-compiled", "platform-interaction-verified", "physical-device-verified", "production-observed"];
const REDISTRIBUTION = new Set(["allowed", "restricted", "unknown"]);

export function required(record, fields) {
  for (const field of fields) {
    if (record?.[field] === undefined || record[field] === null || record[field] === "") {
      throw new TypeError(`missing required field: ${field}`);
    }
  }
  return record;
}

function enumValue(name, value, allowed) {
  if (!allowed.has(value)) throw new TypeError(`invalid ${name}: ${value}`);
}

export function validateSourceBundle(record) {
  required(record, ["source_id", "source_type", "knowledge_lane", "authority", "title", "observed_at", "provenance", "rights"]);
  enumValue("knowledge_lane", record.knowledge_lane, LANES);
  enumValue("authority", record.authority, AUTHORITIES);
  required(record.provenance, ["adapter", "locator"]);
  required(record.rights, ["redistribution"]);
  enumValue("redistribution", record.rights.redistribution, REDISTRIBUTION);
  return record;
}

export function validatePattern(record) {
  required(record, ["id", "intent", "name", "states", "accessibility", "performance", "provenance", "evidence_grade"]);
  enumValue("evidence_grade", record.evidence_grade, new Set(EVIDENCE_GRADES));
  if (!Array.isArray(record.states) || record.states.length < 2) throw new TypeError("states must contain at least two states");
  return record;
}

export function validateEvidence(record) {
  required(record, ["id", "grade"]);
  enumValue("grade", record.grade, new Set(EVIDENCE_GRADES));
  required(record, ["environment", "checks"]);
  return record;
}
