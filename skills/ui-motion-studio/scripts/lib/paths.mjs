import { homedir } from "node:os";
import { join, resolve } from "node:path";

import {fileURLToPath} from "node:url";
export const skillRoot = fileURLToPath(new URL("../../",import.meta.url));
export function stateRoot(override) {
  return resolve(override || process.env.UI_MOTION_STUDIO_HOME || join(homedir(), ".codex", "motion-studio-public"));
}
