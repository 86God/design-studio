import test from "node:test";
import assert from "node:assert/strict";
import { undoState } from "../assets/motion-lab/patterns/undo-timer.mjs";
import { agentTransition, AGENT_STATES } from "../assets/motion-lab/patterns/agent-lifecycle.mjs";
import { receiptTransition } from "../assets/motion-lab/patterns/success-receipt.mjs";

test("recovery, agent work, and completion use explicit deterministic state", () => {
  assert.equal(undoState({ expiresAt: 10_000 }, 7_200).remainingSeconds, 3);
  assert.deepEqual(AGENT_STATES, ["plan", "tool", "approval", "progress", "artifact", "retry", "result"]);
  assert.equal(agentTransition({ id: "run-1", state: "tool" }, "retry").id, "run-1");
  assert.equal(receiptTransition({ lastEventId: "save-1", playCount: 1 }, "save-1").playCount, 1);
});
