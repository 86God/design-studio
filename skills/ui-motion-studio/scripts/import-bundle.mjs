import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { initializeState } from "./init-state.mjs";
import { validateSourceBundle } from "./lib/validate-record.mjs";
import { fromLocalFile } from "./adapters/local-file.mjs";
import { fromManual } from "./adapters/manual.mjs";

const ADAPTERS = { "local-file": fromLocalFile, manual: fromManual };

export async function importBundle({ type, input, stateRoot, observedAt = new Date().toISOString() }) {
  const adapter = ADAPTERS[type];
  if (!adapter) throw new TypeError(`unsupported input type: ${type}`);
  const normalized = await adapter(input, observedAt);
  const sourceId = createHash("sha256").update(`${type}\0${normalized.provenance.locator}\0${observedAt}`).digest("hex").slice(0, 20);
  const bundle = validateSourceBundle({
    source_id: `src-${sourceId}`, knowledge_lane: "frontier", authority: "observed", ...normalized
  });
  const { root } = await initializeState(stateRoot);
  const directory = resolve(root, "library", "sources");
  await mkdir(directory, { recursive: true });
  bundle.saved_path = resolve(directory, `${bundle.source_id}.json`);
  await writeFile(bundle.saved_path, JSON.stringify(bundle, null, 2) + "\n");
  return bundle;
}

function args(argv) {
  const output = {};
  for (let index = 0; index < argv.length; index += 2) output[argv[index]?.replace(/^--/, "")] = argv[index + 1];
  return output;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const options = args(process.argv.slice(2));
  const result = await importBundle({ type: options.type, input: options.input });
  console.log(result.saved_path);
}
