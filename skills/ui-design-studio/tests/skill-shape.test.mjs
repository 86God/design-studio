import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));

async function text(path) {
  return readFile(resolve(root, path), "utf8");
}

test("skill entrypoint routes focused UI design modes without product coupling", async () => {
  const skill = await text("SKILL.md");
  assert.match(skill, /^---\nname: ui-design-studio\n/m);
  for (const mode of ["diagnose", "plan", "design", "prototype", "motion", "refine", "verify", "ingest"]) {
    assert.match(skill, new RegExp(`\\*\\*${mode}\\*\\*`));
  }
  assert.match(skill, /UI_DESIGN_STUDIO_HOME/);
  assert.doesNotMatch(skill, /requires a connector/i);
});

test("skill metadata exposes a Chinese workbench and implicit discovery", async () => {
  const yaml = await text("agents/openai.yaml");
  assert.match(yaml, /display_name: "界面设计工作台"/);
  assert.match(yaml, /\$ui-design-studio/);
  assert.match(yaml, /allow_implicit_invocation: true/);
});

test("entrypoint links every conditional reference", async () => {
  const skill = await text("SKILL.md");
  for (const file of ["principles.md", "design-workflow.md", "learning-workflow.md", "motion-description-workflow.md", "source-policy.md", "verification-workflow.md"]) {
    assert.match(skill, new RegExp(`references/${file.replace(".", "\\.")}`));
    await text(`references/${file}`);
  }
});

test("motion guidance separates observed behavior from implementation guesses", async () => {
  const workflow = await text("references/motion-description-workflow.md");
  for (const phrase of [
    "Observed",
    "Inferred",
    "Unknown",
    "trigger",
    "property trajectory",
    "interruption",
    "implementation candidate",
    "reduced-motion"
  ]) {
    assert.match(workflow, new RegExp(phrase, "i"));
  }
  assert.match(workflow, /Do not convert an implementation candidate into an observed fact/);
});
