import { readFile, stat } from "node:fs/promises";
import { basename, resolve } from "node:path";

export async function fromLocalFile(input, observedAt) {
  const locator = resolve(input);
  const info = await stat(locator);
  if (!info.isFile() || info.size > 5_000_000) throw new TypeError("local input must be a file no larger than 5 MB");
  return {
    source_type: "local_file", title: basename(locator), observed_at: observedAt,
    provenance: { adapter: "local-file", locator },
    rights: { redistribution: "unknown", notes: "Private source; review before redistribution." },
    text: await readFile(locator, "utf8")
  };
}
