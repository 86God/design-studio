import test from "node:test";
import assert from "node:assert/strict";
import { filterPatterns } from "../assets/motion-lab/catalog-model.mjs";

const items = [
  { id: "press", name: "Press", intent: "feedback", components: ["buttons"], scenarios: ["feedback"], tags: [], evidence_grade: "browser-verified" },
  { id: "agent", name: "Agent", intent: "progress", components: ["agent"], scenarios: ["asynchronous-work"], tags: [], evidence_grade: "specified" }
];

test("filters intersect component, scenario, search, and grade", () => {
  assert.deepEqual(filterPatterns(items, { component: "buttons", minimumGrade: "lab-implemented" }).map((x) => x.id), ["press"]);
  assert.deepEqual(filterPatterns(items, { query: "progress" }).map((x) => x.id), ["agent"]);
});
