import test from "node:test";
import assert from "node:assert/strict";
import { environmentContract } from "../assets/motion-lab/environment-model.mjs";

test("environment alternatives preserve state without motion dependence", () => {
  const reduced = environmentContract({ motion: "reduced", transparency: "reduced", contrast: "high", input: "keyboard", viewport: "phone" });
  assert.equal(reduced.displacement, 0);
  assert.equal(reduced.surface, "solid");
  assert.equal(reduced.boundary, "outline-and-label");
  assert.equal(reduced.hoverInstructions, false);
});
