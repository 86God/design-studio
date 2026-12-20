export const MOTION = Object.freeze({
  press: { duration: 110, easing: "cubic-bezier(.2,.8,.2,1)", displacement: 2, bounce: 0 },
  selection: { duration: 190, easing: "cubic-bezier(.2,.75,.25,1)", displacement: 12, bounce: 0 },
  "stable-morph": { duration: 420, easing: "cubic-bezier(.18,.86,.25,1)", displacement: 36, bounce: 0.05 },
  navigation: { duration: 260, easing: "cubic-bezier(.2,.7,.2,1)", displacement: 24, bounce: 0 },
  receipt: { duration: 520, easing: "cubic-bezier(.18,.9,.24,1)", displacement: 8, bounce: 0.08 },
  warning: { duration: 180, easing: "ease-out", displacement: 4, bounce: 0 }
});

export function resolveMotion(name, { reduced = false } = {}) {
  if (!MOTION[name]) throw new TypeError(`unknown motion semantic: ${name}`);
  if (reduced) return { duration: 160, easing: "linear", displacement: 0, bounce: 0 };
  return { ...MOTION[name] };
}

export function projectEndpoint(position, velocity, friction = 0.92) {
  return position + velocity * Math.max(0, 1 - friction);
}

export function nearestSnap(value, points) {
  if (!points.length) throw new TypeError("snap points are required");
  return points.reduce((best, point) => Math.abs(point - value) < Math.abs(best - value) ? point : best, points[0]);
}
