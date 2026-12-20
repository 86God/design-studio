// Local profiles are explicit, read-only manifests outside the distribution.
import { join, resolve, isAbsolute, extname, relative } from "node:path";
import { existsSync } from "node:fs";
import { entry, key } from "./editions.mjs";
export function localCollection(
  dataRoot,
  { parse, addBatch, common, assetType, webUrl, inside },
) {
  const cfg = parse(join(dataRoot, "collections.json"), {}),
    root = cfg.learningRoot;
  const cards = [],
    sources = new Map(),
    notes = [];
  function source(row) {
    if (!row?.id) return;
    const id = row.id;
    if (!sources.has(id))
      sources.set(id, {
        media: new Map(),
        items: [],
        clips: [],
        tags: new Set(),
      });
    const s = sources.get(id);
    s.title ||= row.title;
    s.author ||= row.author;
    s.url ||= webUrl(row.source_url);
    s.note ||= row.note;
    if (row.group) s.tags.add(row.group);
  }
  for (const m of cfg.mounts || []) {
    if (
      !isAbsolute(m.root) ||
      ![
        "logo",
        "letter",
        "collection",
        "reference",
        "video",
        "style-board",
      ].includes(m.kind)
    )
      continue;
    for (const item of m.items || []) {
      const file = resolve(m.root, item.file);
      if (
        !inside(resolve(m.root), file) ||
        !existsSync(file) ||
        !assetType(file)
      )
        continue;
      cards.push(
        entry("mount:" + key(file), item.title, m.kind, m.group, {
          section: m.group,
          media: [{ file }],
          libraryRoot: m.root,
          description: item.note || "本机参考 · " + m.group,
          styles: [m.group],
          components: [
            m.kind === "letter"
              ? "中文题字"
              : m.kind === "logo"
                ? "Logo 图标"
                : "参考图版",
          ],
        }),
      );
    }
  }
  if (root && isAbsolute(root) && existsSync(root)) {
    for (const row of cfg.sources || []) source(row);
    const path = (f) =>
      typeof f === "string" && inside(resolve(root), resolve(root, f))
        ? resolve(root, f)
        : null;
    for (const b of parse(join(root, "library/learning-index.json"), {})
      .batches || []) {
      const raw = path(b.catalog);
      if (!raw || !existsSync(raw)) continue;
      const doc = parse(raw, {});
      for (const row of doc.sources || []) source(row);
      addBatch(notes, root, b);
    }
    for (const row of cfg.background || []) {
      const record = common(row, { id: "history", name: "历史学习" });
      record.contentKey = row.content_id;
      notes.push(record);
    }
    const seen = new Set();
    for (const card of notes) {
      if (seen.has(card.id)) continue;
      seen.add(card.id);
      card.libraryRoot = root;
      card.section =
        card.collection === "history"
          ? "历史学习"
          : card.collection.startsWith("finesse-")
            ? "finesse-ui 案例"
            : {
                "design-learning": "设计收藏",
                "motion-imports": "交互动效",
                "coverai-douyin": "动效拆解",
                "motion-forwarded": "转发动效",
                lettering: "标志与文字",
                "memoflow-detail-references": "页面参考",
              }[card.collection.split("-20")[0]] || "学习素材";
      cards.push(card);
      const id = card.contentKey;
      if (!id) continue;
      source({
        id,
        title: card.originalTitle || card.title,
        source_url: card.sourceUrl,
      });
      const s = sources.get(id);
      s.items.push(card.id);
      for (const m of card.media) s.media.set(m.file, m);
      s.clips.push(...(card.clipReferences || []));
      s.report ||= card.reportUrl;
      for (const tag of card.topics || []) s.tags.add(tag);
    }
    for (const inv of cfg.inventories || []) {
      const manifest = path(inv.manifest),
        dir = path(inv.folder);
      if (!manifest || !dir) continue;
      for (const a of parse(manifest, {}).assets || []) {
        const file = resolve(dir, a.local_relative_path || "");
        if (inside(dir, file) && assetType(file) && existsSync(file))
          sources
            .get(a.content_id)
            ?.media.set(file, { file, start: a.start_ms, end: a.end_ms });
      }
    }
    for (const [id, s] of sources) {
      const media = [...s.media.values()].sort(
        (a, b) => (a.start ?? 0) - (b.start ?? 0),
      );
      const clips = [...new Map(s.clips.map((x) => [x.asset_id, x])).values()];
      const n = media.filter((m) => assetType(m.file) === "video").length;
      const tags = [...s.tags];
      const section = n
        ? "本机片段"
        : clips.length
          ? "在线片段"
          : media.length
            ? "图片与抽帧"
            : "来源记录";
      cards.push(
        entry(
          "source:" + key(id),
          s.title || "未命名来源",
          "video",
          s.author || "本机学习库",
          {
            media,
            libraryRoot: root,
            related: s.items,
            sourceUrl: s.url,
            reportUrl:
              s.report ||
              (/^[0-9a-f-]{36}$/.test(id)
                ? "https://memoflowai.com/content/" + id
                : ""),
            section,
            styles: tags,
            topics: tags,
            clipReferences: clips,
            description:
              s.items.length +
              " 条拆解 · " +
              (media.length - n) +
              " 张图片 · " +
              n +
              " 段本机视频 · " +
              clips.length +
              " 条在线片段" +
              (!s.items.length ? " · 暂无拆解" : ""),
            fields: s.note ? [{ label: "来源摘要", value: s.note }] : [],
          },
        ),
      );
    }
  }
  return cards.map((card) => ({ ...card, local: true }));
}
