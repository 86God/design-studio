import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));

test("five public schemas declare stable identifiers and strict objects", async () => {
  for (const name of ["reference", "design-contract", "interaction", "motion", "evidence"]) {
    const schema = JSON.parse(await readFile(resolve(root, "schemas", `${name}.schema.json`), "utf8"));
    assert.equal(schema.$id, `https://ui-design-studio.local/schemas/${name}.schema.json`);
    assert.equal(schema.type, "object");
    assert.equal(schema.additionalProperties, false);
    assert.ok(schema.required.length >= 3);
  }
});

test("booking slice validates as a complete public example", () => {
  const result = spawnSync(process.execPath, [resolve(root, "scripts/ui-design.mjs"), "validate", "--root", root], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /UI Design Studio validation: PASS/);
});

test("reference validation rejects missing provenance and rights", () => {
  const result = spawnSync(process.execPath, [resolve(root, "scripts/ui-design.mjs"), "validate-reference", resolve(root, "tests/fixtures/invalid-reference.json")], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /provenance/);
  assert.match(result.stderr, /rights/);
});

