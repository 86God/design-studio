#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateReference, validateWorkspace } from "./lib/validate-contracts.mjs";

const skillRoot = resolve(fileURLToPath(new URL("../", import.meta.url)));

function option(argv, name, fallback) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : fallback;
}

async function main(argv) {
  const [command, ...args] = argv;
  if (command === "validate") {
    const root = resolve(option(args, "--root", skillRoot));
    const errors = await validateWorkspace(root);
    if (errors.length) throw new Error(errors.join("\n"));
    console.log("UI Design Studio validation: PASS");
    return;
  }
  if (command === "validate-reference") {
    const path = resolve(args[0] || "");
    const record = JSON.parse(await readFile(path, "utf8"));
    const errors = validateReference(record);
    if (errors.length) throw new Error(errors.join("\n"));
    console.log("Reference validation: PASS");
    return;
  }
  if (command === "workbench") {
    const { run } = await import("../workbench/server.mjs");
    run(args);
    return;
  }
  if (command === "preview") {
    const { startPreviewServer } = await import("./preview.mjs");
    const port = Number(option(args, "--port", "4180"));
    const server = await startPreviewServer({ port });
    console.log(`界面设计工作台: http://127.0.0.1:${server.address().port}`);
    return;
  }
  throw new Error("Usage: ui-design validate | validate-reference <path> | preview [--port 4180] | workbench [serve|context|search|recommend]");
}

main(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
