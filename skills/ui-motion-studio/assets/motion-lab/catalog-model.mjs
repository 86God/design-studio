export const EVIDENCE_ORDER = ["sourced", "specified", "lab-implemented", "browser-verified", "platform-compiled", "platform-interaction-verified", "physical-device-verified", "production-observed"];

export function filterPatterns(items, filters = {}) {
  const minimum = EVIDENCE_ORDER.indexOf(filters.minimumGrade || "sourced");
  const query = String(filters.query || "").trim().toLowerCase();
  return items.filter((item) => {
    const haystack = [item.name, item.intent, ...(item.tags || []), ...(item.components || []), ...(item.scenarios || [])].join(" ").toLowerCase();
    return (!filters.component || item.components?.includes(filters.component)) &&
      (!filters.scenario || item.scenarios?.includes(filters.scenario)) &&
      EVIDENCE_ORDER.indexOf(item.evidence_grade) >= minimum &&
      (!query || haystack.includes(query));
  }).sort((a, b) => a.name.localeCompare(b.name));
}
