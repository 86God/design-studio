import test from "node:test";
import assert from "node:assert/strict";
import { nextTab } from "../assets/motion-lab/patterns/continuous-tabs.mjs";
import { chartSummary } from "../assets/motion-lab/patterns/interactive-chart.mjs";
import { enqueueNotice } from "../assets/motion-lab/patterns/transient-notice.mjs";

test("navigation and data patterns retain semantic static information", () => {
  assert.equal(nextTab(0, "ArrowLeft", 3), 2);
  assert.equal(chartSummary([2, 5, 3]), "最低值 2，最高值 5，最新值 3");
  assert.deepEqual(enqueueNotice([], { id: "n1", message: "Saved", origin: "toolbar" })[0].returnTo, "toolbar");
});
