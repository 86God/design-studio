import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const result = spawnSync("python3", ["-m", "unittest", "discover", "-s", resolve(root, "tests/python"), "-p", "test_*.py", "-v"], { stdio: "inherit", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } });
process.exitCode = result.status ?? 1;
