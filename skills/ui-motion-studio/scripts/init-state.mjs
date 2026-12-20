import { mkdir, access, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { stateRoot } from "./lib/paths.mjs";

const DIRECTORIES = ["library/sources", "library/candidates", "library/reviews", "evidence", "exports"];

export async function initializeState(override) {
  const root = stateRoot(override);
  for (const directory of DIRECTORIES) await mkdir(resolve(root, directory), { recursive: true });
  const settings = resolve(root, "settings.json");
  let created = false;
  try { await access(settings); } catch {
    await writeFile(settings, JSON.stringify({ schema_version: 1, created_by: "ui-motion-studio" }, null, 2) + "\n");
    created = true;
  }
  return { root, created };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const result = await initializeState();
  console.log(`${result.root} (${result.created ? "created" : "already initialized"})`);
}
