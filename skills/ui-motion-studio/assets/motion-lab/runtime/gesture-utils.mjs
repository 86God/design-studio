export const INTENT_THRESHOLD = 10;
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export function boundaryResistance(value, min, max, factor = 0.24) {
  if (value < min) return min + (value - min) * factor;
  if (value > max) return max + (value - max) * factor;
  return value;
}
export function intentDelta(start, current) {
  const delta = current - start;
  return { delta, committed: Math.abs(delta) >= INTENT_THRESHOLD };
}
