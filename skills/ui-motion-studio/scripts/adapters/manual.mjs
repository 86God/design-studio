import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

export async function fromManual(input, observedAt) {
  const locator = resolve(input);
  const record = JSON.parse(await readFile(locator, "utf8"));
  return {
    source_type: "manual", title: record.title || "Manual observation", observed_at: observedAt,
    provenance: { adapter: "manual", locator },
    rights: record.rights || { redistribution: "unknown", notes: "" },
    text: String(record.text || "")
  };
}
