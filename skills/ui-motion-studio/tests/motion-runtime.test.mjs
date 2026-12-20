import test from "node:test";
import assert from "node:assert/strict";
import { resolveMotion, projectEndpoint, nearestSnap } from "../assets/motion-lab/runtime/motion-tokens.mjs";

test("reduced motion removes displacement and bounce", () => {
  assert.deepEqual(resolveMotion("stable-morph", { reduced: true }), { duration: 160, easing: "linear", displacement: 0, bounce: 0 });
});

test("velocity projection selects a future snap point", () => {
  assert.equal(nearestSnap(projectEndpoint(100, 900, 0.99), [0, 200, 400]), 200);
});
