import { randomUUID, createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  realpathSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import {
  inspectSource,
  allowedSource,
  maxSnapshot,
} from "../studio/inspect.mjs";

function fail(message) {
  throw Object.assign(Error(message), { status: 400 });
}
function imageType(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length > maxSnapshot) return null;
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")))
    return "png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpg";
  if (
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  )
    return "webp";
  return null;
}
export function originals(dataRoot) {
  const dir = join(dataRoot, "originals");
  function save(bytes) {
    const ext = imageType(bytes);
    if (!ext) fail("请使用 8 MB 以内的 PNG、JPEG 或 WebP 截图。");
    const id = randomUUID();
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    writeFileSync(join(dir, id + "." + ext), bytes, {
      mode: 0o600,
      flag: "wx",
    });
    return { id };
  }
  return {
    save,
    upload({ data }) {
      if (
        typeof data !== "string" ||
        data.length > Math.ceil(maxSnapshot / 3) * 4 ||
        !/^[A-Za-z0-9+/]+=*$/.test(data)
      )
        fail("截图过大或格式不正确。");
      return save(Buffer.from(data, "base64"));
    },
    file(id) {
      if (!/^[0-9a-f-]{36}$/.test(id)) return null;
      for (const ext of ["png", "jpg", "webp"]) {
        const p = join(dir, id + "." + ext);
        if (existsSync(p) && dirname(realpathSync(p)) === realpathSync(dir))
          return p;
      }
      return null;
    },
  };
}
function inputFile(root, name, limit) {
  if (!root || typeof name !== "string" || !name)
    fail("请明确指定项目目录与文件。");
  const base = realpathSync(root),
    file = realpathSync(resolve(base, name));
  const rel = relative(base, file).split(sep);
  if (
    rel.some((p) => !p || p[0] === "." || p === "node_modules") ||
    !file.startsWith(base + sep)
  )
    fail("仅可读取指定目录内的页面或截图。");
  const info = statSync(file);
  if (!info.isFile() || info.size > limit) fail("文件过大或无法读取。");
  return { file, name: rel.join("/") };
}
export function projectSource(project, path) {
  const { file, name } = inputFile(project, path, 800000);
  if (!allowedSource(name)) fail("请指定 HTML、Swift、TSX 等页面源码文件。");
  const bytes = readFileSync(file);
  return {
    ...inspectSource(name, bytes.toString("utf8")),
    sha256: createHash("sha256").update(bytes).digest("hex"),
  };
}
// Explicit CLI files only. HTTP requests can upload bytes but cannot read an arbitrary project path.
export function preparePlan(plan, { project, spec, source, before, store }) {
  if (!plan || typeof plan !== "object" || Array.isArray(plan))
    fail("请提供一个草稿对象。");
  if (
    plan.pages !== undefined &&
    (!Array.isArray(plan.pages) || !plan.pages.length || plan.pages.length > 12)
  )
    fail("一套设计支持 1 到 12 页。");
  const pages = plan.pages || [plan];
  for (const [i, page] of pages.entries()) {
    if (!page || typeof page !== "object" || Array.isArray(page))
      fail("页面描述格式有误。");
    const target = (!i && source) || page.source;
    if (target) {
      if (!project) fail("读取页面源码时请指定 --project。");
      page.sourceInfo = projectSource(project, target);
      page.target ||= page.sourceInfo.file;
      page.mode = "redesign";
      delete page.source;
    }
    const explicit = !i && before;
    if (explicit || page.before) {
      const path = explicit ? resolve(before) : page.before;
      const { file } = inputFile(
        explicit ? dirname(path) : dirname(resolve(spec)),
        path,
        maxSnapshot,
      );
      if (!/^\.(png|jpe?g|webp)$/i.test(extname(file)))
        fail("截图仅支持 PNG、JPEG、WebP。");
      page.image = store.save(readFileSync(file));
      page.mode = "redesign";
      delete page.before;
    }
  }
  return plan;
}
