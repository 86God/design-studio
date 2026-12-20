import { cpSync, existsSync, mkdirSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const names = ["ui-design-studio", "ui-motion-studio"];
const args = process.argv.slice(2);
const at = args.indexOf("--dir");
if (at >= 0 && !args[at + 1]) throw Error("请在 --dir 后提供目标目录");
const target = resolve(
  at < 0 ? join(homedir(), ".agents", "skills") : args[at + 1],
);
const source = fileURLToPath(new URL("../skills", import.meta.url));
if (names.some((name) => existsSync(join(target, name)))) {
  console.error(
    "目标存在同名 Skill，已停止，未覆盖文件。请用 --dir 指定其他目录。",
  );
  process.exit(1);
}
if (!args.includes("--dry-run")) {
  mkdirSync(target, { recursive: true });
  const rel = relative(realpathSync(source), realpathSync(target));
  if (!isAbsolute(rel) && !rel.startsWith(".."))
    throw Error("请在源目录之外安装。");
  for (const name of names)
    cpSync(join(source, name), join(target, name), {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
}
console.log(
  args.includes("--dry-run") ? "计划安装到" : "已复制到",
  target,
  ...names,
);
