import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export const STATUS = new Set(["PASS", "FAIL", "BLOCKED", "NOT_RUN", "NOT_APPLICABLE"]);

export function missingRequired(record, required) {
  return required.filter((key) => record[key] === undefined || record[key] === null);
}

export function validateReference(record) {
  const required = ["id", "schemaVersion", "title", "provenance", "rights", "applicability", "observations", "lifecycle"];
  return missingRequired(record, required).map((key) => `reference.${key} is required`);
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export async function validateWorkspace(root) {
  const errors = [];
  const schemaNames = ["reference", "design-contract", "interaction", "motion", "evidence"];
  for (const name of schemaNames) {
    const schema = await readJson(resolve(root, "schemas", `${name}.schema.json`));
    if (schema.additionalProperties !== false) errors.push(`${name} schema must reject extra properties`);
  }

  const booking = resolve(root, "examples", "booking");
  const reference = await readJson(resolve(booking, "reference.json"));
  errors.push(...validateReference(reference));

  const pairs = [
    ["brief.json", ["id", "schemaVersion", "audience", "userJob", "surface", "platform", "intent", "constraints"]],
    ["interactions.json", ["schemaVersion", "initialState", "states", "events"]],
    ["motion.json", ["schemaVersion", "transitions", "reducedMotion", "performanceBoundary"]],
    ["evidence.json", ["schemaVersion", "implementationDigest", "environment", "gates"]]
  ];
  for (const [file, required] of pairs) {
    const value = await readJson(resolve(booking, file));
    errors.push(...missingRequired(value, required).map((key) => `${file}.${key} is required`));
    if (file === "evidence.json") {
      for (const gate of value.gates || []) if (!STATUS.has(gate.status)) errors.push(`Unknown gate status: ${gate.status}`);
    }
  }
  return errors;
}

