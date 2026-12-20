import { createHash, randomUUID } from "node:crypto";
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { extname, isAbsolute, join } from "node:path";
import { assetType, facets, families, inside, list, states, webUrl } from "./catalog.mjs";

const clean = (value, max = 300) => typeof value === "string" ? value.trim().slice(0, max) : "";
const strings = (value) => list(value).flatMap((part) => part.split(/[,，、]+/)).map((x) => clean(x, 48)).filter(Boolean).slice(0, 12);
const invalid = (message) => Object.assign(new Error(message), { status: 400 });

export function openState(root) {
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const path = join(root, "workbench-state.json");
  const lockPath = path + ".lock";
  function read() {
    try {
      const store = JSON.parse(readFileSync(path, "utf8"));
      if (!store?.projects || !Array.isArray(store.added)) throw new Error("设计展记录格式不符。");
      return store;
    } catch (error) {
      if (error.code === "ENOENT") return { projects: {}, added: [] };
      throw error;
    }
  }
  function lock() {
    for (let i = 0; i < 20; i += 1) {
      try {
        const fd = openSync(lockPath, "wx", 0o600);
        writeFileSync(fd, String(process.pid));
        closeSync(fd);
        return;
      } catch (error) {
        if (error.code !== "EEXIST") throw error;
        try {
          const pid = Number(readFileSync(lockPath, "utf8"));
          if (pid > 0) process.kill(pid, 0);
          else if (Date.now() - statSync(lockPath).mtimeMs > 30000) unlinkSync(lockPath);
        } catch (check) {
          if (check.code === "ESRCH") {
            try { unlinkSync(lockPath); } catch (remove) { if (remove.code !== "ENOENT") throw remove; }
          } else if (!["ENOENT", "EPERM"].includes(check.code)) throw check;
        }
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
      }
    }
    throw Object.assign(new Error("另一项保存正在进行，请重试。"), { status: 409 });
  }
  function update(change) {
    lock();
    try {
      const store = read();
      const value = change(store);
      const temp = path + "." + randomUUID();
      writeFileSync(temp, JSON.stringify(store, null, 2) + "\n", { mode: 0o600 });
      renameSync(temp, path);
      return value;
    } finally { unlinkSync(lockPath); }
  }
  return { read, update };
}

export function projectPath(value) {
  if (typeof value !== "string" || !isAbsolute(value) || !existsSync(value) || !statSync(value).isDirectory()) {
    throw invalid("请填写已存在的项目目录绝对路径。");
  }
  return realpathSync(value);
}
export function resolveProject(projects, rootOrId) {
  if (Object.hasOwn(projects, rootOrId)) return projects[rootOrId];
  const root = projectPath(rootOrId);
  return Object.values(projects).filter((p) => inside(p.root, root)).sort((a, b) => b.root.length - a.root.length)[0];
}
export function register(store, body) {
  const root = projectPath(body.root);
  const id = createHash("sha256").update(root).digest("hex").slice(0, 16);
  const former = store.projects[id];
  const row = {
    id, root, name: clean(body.name, 80) || former?.name || root.split("/").at(-1) || "本机项目",
    brief: typeof body.brief === "string" ? clean(body.brief, 2400) : former?.brief ?? "",
    candidates: former?.candidates ?? [], selected: former?.selected ?? []
  };
  store.projects[id] = row;
  return row;
}
const extensions = {
  "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif",
  "video/mp4": ".mp4", "video/webm": ".webm", "video/quicktime": ".mov"
};
function mediaMatches(data, ext) {
  const ascii = (start, end) => data.subarray(start, end).toString("ascii");
  if (ext === ".jpg") return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (ext === ".png") return data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (ext === ".gif") return /^GIF8[79]a$/.test(ascii(0, 6));
  if (ext === ".webp") return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
  if (ext === ".webm") return data.subarray(0, 4).equals(Buffer.from([26,69,223,163]));
  return ascii(4, 8) === "ftyp";
}
export function addReference(store, body, dataRoot) {
  const title = clean(body.title, 140);
  const sourceUrl = webUrl(body.url);
  if (!title || (!sourceUrl && (body.url || !body.upload && !body.id))) throw invalid("请填写标题，并提供有效的 HTTP(S) 来源链接或本地媒体。");
  const index = body.id ? store.added.findIndex((card) => card.id === body.id) : -1;
  if (body.id && index < 0) throw invalid("只能修改本站录入的参考。");
  const old = store.added[index];
  const id = old?.id || "manual:" + randomUUID();
  let media = old?.media ?? [];
  if (body.upload) {
    const ext = extensions[body.upload.type];
    const b64 = body.upload.base64;
    if (!ext || typeof b64 !== "string" || !/^[a-zA-Z0-9+/]+=*$/.test(b64) || b64.length > 32 * 1024 * 1024) {
      throw invalid("请选择 24 MB 以内的 JPG、PNG、WebP、GIF、MP4、WebM 或 MOV 文件。");
    }
    const data = Buffer.from(b64, "base64");
    if (!data.length || !mediaMatches(data, ext)) throw invalid("文件内容和媒体类型不一致。");
    const dir = join(dataRoot, "workbench-assets");
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const file = join(dir, randomUUID() + ext);
    writeFileSync(file, data, { mode: 0o600 });
    media = [{ file }];
  }
  if (!sourceUrl && !media.length) throw invalid("请提供有效的来源链接或媒体。");
  const card = {
    id, title, sourceUrl, kind: "reference", collection: "personal", source: "我的收藏",
    styles: strings(body.style), platforms: strings(body.platform).length ? strings(body.platform) : ["未标注"],
    components: facets(strings(body.component), families), states: facets(strings(body.state), states),
    description: clean(body.note, 1600), fields: [], flags: [], sourceRanges: [], pageCues: [],
    userSelected: true, media, sourceRecord: join(dataRoot, "workbench-state.json"),
    evidenceGrade: media[0] && assetType(media[0].file) ? "user-source" : "source-link"
  };
  if (index < 0) store.added.push(card);
  else store.added[index] = card;
  return card;
}
