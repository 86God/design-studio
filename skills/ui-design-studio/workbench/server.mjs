#!/usr/bin/env node
import { scoreReferences } from "../studio/ideas.mjs";
import { originals } from "./originals.mjs";
import { drafts } from "./drafts.mjs";
import { createServer } from "node:http";
import {
  createReadStream,
  existsSync,
  readFileSync,
  realpathSync,
  statSync,
} from "node:fs";
import { homedir } from "node:os";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  assetType,
  shortlist,
  candidateRecords,
  inside,
  publicRecord,
  readCatalog,
} from "./catalog.mjs";
import {
  addReference,
  openState,
  register as registerProject,
  resolveProject,
} from "./state.mjs";

const directory = fileURLToPath(new URL(".", import.meta.url));
const home = homedir();
const dataDefault =
  process.env.UI_DESIGN_STUDIO_HOME ||
  join(home, ".codex", "design-studio-public");
const stylesDefault = resolve(directory, "../specimens");
const motionDefault = resolve(directory, "../../ui-motion-studio");
const sourcesFile = resolve(
  directory,
  "../references/reference-first/sources.json",
);
const mime = {
  ".svg": "image/svg+xml",
  ".md": "text/markdown",
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
};
const fail = (message, status = 400) =>
  Object.assign(new Error(message), { status });
const reply = (res, data, status = 200) => {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
};
const shellFiles = {
  "/visuals.mjs": "visuals.mjs",
  "/": "index.html",
  "/styles.css": "styles.css",
  "/app.mjs": "app.mjs",
};
const csp =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'";
const specimenPolicy =
  "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'; base-uri 'none'";

async function bodyOf(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    throw fail("请用 JSON 提交请求。", 415);
  let size = 0;
  const parts = [];
  for await (const part of req) {
    size += part.length;
    if (size > 33 * 1024 * 1024) throw fail("媒体超过允许的大小。", 413);
    parts.push(part);
  }
  try {
    const value = JSON.parse(Buffer.concat(parts).toString("utf8"));
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error("invalid");
    return value;
  } catch {
    throw fail("无法读取请求。");
  }
}
function safeFile(root, file) {
  if (!existsSync(root) || !existsSync(file)) return null;
  const target = realpathSync(file);
  return inside(realpathSync(root), target) && statSync(target).isFile()
    ? target
    : null;
}
function sendFile(req, res, file, htmlPolicy = csp) {
  if (!file) return reply(res, { error: "没有找到文件。" }, 404);
  const ext = extname(file).toLowerCase();
  const size = statSync(file).size;
  const headers = {
    "Content-Type": mime[ext] || "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": req.url?.startsWith("/api/original/")
      ? "private, no-store"
      : "no-cache",
  };
  if (ext === ".svg")
    headers["Content-Security-Policy"] = "default-src 'none'; sandbox";
  if (ext === ".html") headers["Content-Security-Policy"] = htmlPolicy;
  let range;
  if (assetType(file) === "video") {
    headers["Accept-Ranges"] = "bytes";
    if (req.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (!match || (!match[1] && !match[2])) {
        res.writeHead(416, { "Content-Range": "bytes */" + size });
        return res.end();
      }
      const start = match[1]
        ? Number(match[1])
        : Math.max(0, size - Number(match[2]));
      const end =
        match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
      if (start > end || start >= size) {
        res.writeHead(416, { "Content-Range": "bytes */" + size });
        return res.end();
      }
      range = { start, end };
      headers["Content-Range"] = "bytes " + start + "-" + end + "/" + size;
    }
  }
  headers["Content-Length"] = range ? range.end - range.start + 1 : size;
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(file, range);
  res.on("close", () => stream.destroy());
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}
export function createWorkbench({
  session,
  dataRoot = dataDefault,
  stylesRoot = stylesDefault,
  motionRoot = motionDefault,
} = {}) {
  dataRoot = resolve(dataRoot);
  const state = openState(dataRoot);
  const draft = drafts(dataRoot, session);
  const images = originals(dataRoot);
  let cache;
  const app = {
    catalog(refresh = false) {
      if (!cache || refresh)
        cache = readCatalog({
          dataRoot,
          stylesRoot,
          motionRoot,
          sourcesFile,
          added: state.read().added,
        });
      return cache;
    },
    get(id) {
      return app.catalog().find((item) => item.id === id);
    },
    projects() {
      return Object.values(state.read().projects);
    },
    register(body) {
      return state.update((store) => registerProject(store, body));
    },
    add(body) {
      const result = state.update((store) =>
        addReference(store, body, dataRoot),
      );
      cache = null;
      return result;
    },
    select(key, id, selected) {
      if (
        typeof id !== "string" ||
        typeof selected !== "boolean" ||
        (selected && !app.get(id))
      )
        throw fail("选中的参考已变动，请刷新后重试。");
      return state.update((store) => {
        const project = resolveProject(store.projects, key);
        if (!project) throw fail("请先添加项目。", 404);
        const ids = new Set(project.selected);
        if (selected) ids.add(id);
        else ids.delete(id);
        if (ids.size > 150) throw fail("一个项目最多可保存 150 个已选参考。");
        project.selected = [...ids];
        return project;
      });
    },
    recommend(key, entries) {
      if (
        !Array.isArray(entries) ||
        entries.length > 30 ||
        entries.some(
          (row) => !row || typeof row.id !== "string" || !app.get(row.id),
        )
      )
        throw fail("请选择目录中有效的候选记录。");
      return state.update((store) => {
        const project = resolveProject(store.projects, key);
        if (!project) throw fail("请先添加项目。", 404);
        project.candidates = [
          ...new Map(
            entries.map((row) => [
              row.id,
              {
                id: row.id,
                reason: String(row.reason || "").slice(0, 500),
              },
            ]),
          ).values(),
        ];
        return project;
      });
    },
    context(key) {
      const project = resolveProject(state.read().projects, key);
      if (!project) return null;
      const missing = [];
      const read = (id) => app.get(id) ?? (missing.push(id), null);
      return {
        project,
        candidates: project.candidates
          .map(({ id, reason }) => ({ reason, card: read(id) }))
          .filter((x) => x.card),
        selected: project.selected.map(read).filter(Boolean),
        missing,
      };
    },
    listen(port = 4182) {
      return createServer(async (req, res) => {
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Referrer-Policy", "no-referrer");
        try {
          const host = req.headers.host || "";
          if (!/^(127\.0\.0\.1|localhost):\d+$/.test(host))
            throw fail("请通过本机回环地址访问。", 403);
          const url = new URL(req.url, "http://" + host);
          const p = url.pathname.replace(
            /^\/ui-motion-studio\/assets\/motion-lab\/scenes\//,
            "/motion/scenes/",
          );
          const get = req.method === "GET" || req.method === "HEAD";
          if (get && p === "/favicon.ico") {
            res.writeHead(204);
            return res.end();
          }
          for (const section of ["preview", "showcase", "studio"]) {
            if (!get || !p.startsWith("/" + section + "/")) continue;
            const root = resolve(directory, "..", section);
            const name =
              decodeURIComponent(p.slice(section.length + 2)) || "index.html";
            return sendFile(
              req,
              res,
              safeFile(root, resolve(root, name)),
              csp.replace(
                "style-src 'self'",
                "style-src 'self' 'unsafe-inline'",
              ),
            );
          }
          if (get && p.startsWith("/examples/booking/")) {
            const root = resolve(directory, "../examples/booking");
            return sendFile(
              req,
              res,
              safeFile(root, resolve(root, decodeURIComponent(p.slice(18)))),
            );
          }
          if (get && Object.hasOwn(shellFiles, p))
            return sendFile(req, res, join(directory, "public", shellFiles[p]));
          if (get && p.startsWith("/api/original/"))
            return sendFile(req, res, images.file(p.slice(14)));
          if (get && p === "/api/draft")
            return reply(res, {
              ...draft.start(),
              isolated: !!session?.isolated,
              localSources:
                existsSync(join(dataRoot, "collections.json")) ||
                !!session?.project,
            });
          if (get && p.startsWith("/api/draft/")) {
            const saved = draft.read(p.slice(11));
            return saved
              ? reply(res, saved)
              : reply(res, { error: "未找到本机定稿。" }, 404);
          }
          if (get && p === "/api/catalog")
            return reply(
              res,
              app.catalog(true).map((card) => publicRecord(card)),
            );
          if (get && p === "/api/projects") return reply(res, app.projects());
          if (get && p.startsWith("/api/card/")) {
            const card = app.get(decodeURIComponent(p.slice(10)));
            return card
              ? reply(res, publicRecord(card, true))
              : reply(res, { error: "案例不存在。" }, 404);
          }
          if (get && p.startsWith("/api/media/")) {
            const match = /^\/api\/media\/([^/]+)\/(\d+)$/.exec(p);
            const owner = match && app.get(decodeURIComponent(match[1]));
            const frame = owner?.media[Number(match[2])];
            const file =
              frame && assetType(frame.file)
                ? safeFile(dataRoot, frame.file) ||
                  safeFile(stylesRoot, frame.file) ||
                  (owner.libraryRoot && safeFile(owner.libraryRoot, frame.file))
                : null;
            return sendFile(req, res, file);
          }
          if (get && p.startsWith("/api/specimen/")) {
            const card = app.get(decodeURIComponent(p.slice(14)));
            const file =
              card?.kind === "style" && card.sourceRecord?.endsWith(".html")
                ? safeFile(stylesRoot, card.sourceRecord)
                : null;
            res.setHeader("X-Frame-Options", "SAMEORIGIN");
            return sendFile(req, res, file, specimenPolicy);
          }
          if (get && p.startsWith("/motion/")) {
            const name = decodeURIComponent(p.slice(8)) || "index.html";
            if (name === "catalog/patterns.json")
              return sendFile(
                req,
                res,
                safeFile(join(motionRoot, "catalog"), join(motionRoot, name)),
              );
            const dir = join(motionRoot, "assets", "motion-lab");
            return sendFile(req, res, safeFile(dir, resolve(dir, name)));
          }
          if (req.method === "POST") {
            if (req.headers.origin !== "http://" + host)
              throw fail("来源校验失败。", 403);
            const body = await bodyOf(req);
            if (p === "/api/ideas") {
              const cards = scoreReferences(
                app.catalog(body.refresh === true),
                body,
              );
              return reply(
                res,
                cards.map(({ card, option, reason, selected }) => ({
                  id: card.id,
                  title: card.title.split(/[\n。]/)[0].slice(0, 56),
                  kind: card.kind,
                  section: card.section,
                  featured: !!card.userSelected,
                  preview: publicRecord(card).media[0]?.url,
                  demoId: card.demoId,
                  option,
                  reason,
                  selected,
                })),
              );
            }
            if (p === "/api/original")
              return reply(res, images.upload(body), 201);
            if (p === "/api/draft") return reply(res, draft.submit(body));
            if (p === "/api/projects") return reply(res, app.register(body));
            if (p === "/api/references")
              return reply(
                res,
                publicRecord(app.add(body), true),
                body.id ? 200 : 201,
              );
            if (p === "/api/selection")
              return reply(
                res,
                app.select(body.project, body.id, body.selected),
              );
            if (p === "/api/candidates")
              return reply(res, app.recommend(body.project, body.entries));
            if (p === "/api/suggest") {
              const project = resolveProject(
                state.read().projects,
                body.project,
              );
              const entries = shortlist(
                app.catalog(),
                body.filters || {},
                project?.brief,
              );
              return reply(res, app.recommend(body.project, entries));
            }
          }
          return reply(res, { error: "没有找到页面。" }, 404);
        } catch (error) {
          if (!res.headersSent)
            reply(
              res,
              { error: error.status ? error.message : "请求暂时无法完成。" },
              error.status || 500,
            );
          if (!error.status) console.error(error.message);
        }
      }).listen(port, "127.0.0.1");
    },
  };
  return app;
}
function argument(args, option, fallback = "") {
  const index = args.indexOf(option);
  return index < 0 ? fallback : (args[index + 1] ?? fallback);
}
export function run(args) {
  const app = createWorkbench();
  const [command = "serve"] = args;
  const projectRoot = argument(args, "--project", process.cwd());
  if (command === "serve") {
    if (args.includes("--project")) app.register({ root: projectRoot });
    const server = app.listen(Number(argument(args, "--port", "4182")));
    server.once("listening", () =>
      console.log("设计展 http://127.0.0.1:" + server.address().port + "/"),
    );
    return;
  }
  if (command === "context") {
    console.log(JSON.stringify(app.context(projectRoot), null, 2));
    return;
  }
  if (command === "search") {
    const records = candidateRecords(
      app.catalog(true),
      Object.fromEntries(
        ["query", "style", "platform", "component", "state", "kind"].map(
          (key) => [key, argument(args, "--" + key)],
        ),
      ),
    );
    console.log(
      JSON.stringify(
        records.slice(0, Number(argument(args, "--limit", "18"))),
        null,
        2,
      ),
    );
    return;
  }
  if (command === "recommend") {
    const project = app.register({
      root: projectRoot,
      ...(args.includes("--brief") ? { brief: argument(args, "--brief") } : {}),
    });
    const entries = JSON.parse(readFileSync(0, "utf8"));
    console.log(JSON.stringify(app.recommend(project.id, entries), null, 2));
    return;
  }
  throw new Error(
    "用法: workbench serve [--port 4182] [--project <目录>] | context [--project <目录>] | search [--query <词>] | recommend --project <目录>",
  );
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    run(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
