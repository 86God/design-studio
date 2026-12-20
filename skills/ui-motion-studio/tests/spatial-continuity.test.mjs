import test from "node:test";
import assert from "node:assert/strict";
import { morphState } from "../assets/motion-lab/patterns/container-morph.mjs";
import { cardState } from "../assets/motion-lab/patterns/shared-card.mjs";
import { moveItem } from "../assets/motion-lab/patterns/reorder-list.mjs";

test("continuity patterns preserve identity and offer deterministic reorder", () => {
  assert.equal(morphState({ id: "composer", expanded: false }, "toggle").id, "composer");
  assert.equal(cardState({ id: "card-1", place: "grid" }, "open").id, "card-1");
  assert.deepEqual(moveItem(["a", "b", "c"], 1, -1), ["b", "a", "c"]);
});
