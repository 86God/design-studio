import test from "node:test";
import assert from "node:assert/strict";
import { synthesizeContext } from "../scripts/synthesize-context.mjs";

test("accessibility and product constraints outrank unverified trends", () => {
  const result = synthesizeContext({
    foundation: [{ id: "reduce-motion", priority: "required", source_ids: ["wcag-animation"] }],
    frontier: [{ id: "full-screen-parallax", verified: false, source_ids: ["private-video"] }],
    product: { frequentUse: true, reducedMotionRequired: true }
  });
  assert.deepEqual(result.rejected.map((x) => x.id), ["full-screen-parallax"]);
  assert.ok(result.rejected[0].reason_ids.length > 0);
});
