import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), "utf8"));

test("new product plan and existing product audit expose stable output contracts", async () => {
  const plan = await readJson("examples/new-product-plan/expected-structure.json");
  const audit = await readJson("examples/existing-product-audit/expected-structure.json");
  for (const key of ["audience", "journeys", "directions", "foundations", "components", "states", "motion_semantics", "accessibility", "performance", "prototype_decisions", "implementation_gates"]) assert.ok(plan.required.includes(key));
  assert.equal(audit.mutation_policy, "read-only");
  assert.deepEqual(audit.finding_categories, ["correctness", "usability", "accessibility", "performance", "craft"]);
});
