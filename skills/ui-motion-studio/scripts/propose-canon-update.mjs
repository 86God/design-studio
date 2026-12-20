import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { initializeState } from "./init-state.mjs";

export async function proposeCanonUpdate({ stateRoot, sourceId, oldValue, proposedValue, rationale, conflicts = [], requiredExperiments = [] }) {
  const { root } = await initializeState(stateRoot);
  const record = {
    schema_version: 1, source_id: sourceId, old_value: oldValue, proposed_value: proposedValue,
    rationale, conflicts, required_experiments: requiredExperiments,
    observed_at: new Date().toISOString(), requires_explicit_promotion: true
  };
  const directory = join(root, "library", "candidates");
  await mkdir(directory, { recursive: true });
  const path = join(directory, `canon-${Date.now()}.json`);
  await writeFile(path, JSON.stringify(record, null, 2) + "\n");
  return { path, record };
}
