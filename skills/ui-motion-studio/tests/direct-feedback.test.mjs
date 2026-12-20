import test from "node:test";
import assert from "node:assert/strict";
import { pressTransition } from "../assets/motion-lab/patterns/press-feedback.mjs";
import { confirmSlide } from "../assets/motion-lab/patterns/slide-confirm.mjs";
import { snapDrag } from "../assets/motion-lab/patterns/velocity-snap.mjs";

test("direct feedback supports cancellation, thresholds, and projected snapping", () => {
  assert.equal(pressTransition("idle", "pointerdown"), "pressed");
  assert.equal(pressTransition("pressed", "leave"), "armed-outside");
  assert.equal(pressTransition("armed-outside", "enter"), "pressed");
  assert.equal(confirmSlide(0.69), "idle");
  assert.equal(confirmSlide(0.71), "confirmed");
  assert.equal(snapDrag({ position: 100, velocity: 900, min: 0, max: 400, points: [0, 200, 400] }), 200);
});
