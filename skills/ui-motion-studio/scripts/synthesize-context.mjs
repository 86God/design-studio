export function synthesizeContext({ foundation = [], frontier = [], product = {} } = {}) {
  const result = { required: [], recommended: [], experimental: [], rejected: [], conflicts: [] };
  for (const rule of foundation) {
    const record = { ...rule, reason_ids: ["foundation-canon"], source_ids: rule.source_ids || [] };
    (rule.priority === "required" ? result.required : result.recommended).push(record);
  }
  for (const pattern of frontier) {
    const violatesReducedMotion = product.reducedMotionRequired && /parallax|autoplay|large-displacement/.test(pattern.id);
    const frequentAndExpressive = product.frequentUse && pattern.expressive === true;
    const decision = { ...pattern, reason_ids: [], source_ids: pattern.source_ids || [] };
    if (violatesReducedMotion) decision.reason_ids.push("reduced-motion-required");
    if (frequentAndExpressive) decision.reason_ids.push("frequent-use-restraint");
    if (violatesReducedMotion || frequentAndExpressive) result.rejected.push(decision);
    else if (pattern.verified) result.recommended.push({ ...decision, reason_ids: ["verified-pattern"] });
    else result.experimental.push({ ...decision, reason_ids: ["unverified-frontier"] });
  }
  return result;
}
