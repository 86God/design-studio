import { read, toast } from "./ui.mjs";
import { initial, scenes } from "./model.mjs";
import {
  buildProject,
  pagesForBrief,
  travelPlan,
  bookingPlan,
  restoreProject,
} from "./project.mjs";
export const query = new URLSearchParams(location.search);
export const prefs = await read("/api/draft");
export const plan = prefs.plan || {};
const picked = query.get("project")
  ? (await read("/api/projects")).find(
      (item) => item.id === query.get("project"),
    )
  : null;
if (picked) {
  prefs.project = picked.root;
  plan.brief = picked.brief || "参考本项目选中的案例，重构已有页面。";
  plan.target = picked.name;
  plan.mode = "redesign";
  const catalog = await read("/api/catalog");
  plan.picks = picked.selected
    .map((id) => catalog.find((c) => c.id === id))
    .filter(Boolean)
    .map((c) => ({ id: c.id, title: c.title, demoId: c.demoId }));
  plan.reference = plan.picks.find((c) => c.demoId)?.id || plan.picks[0]?.id;
}
let initialRef = query.get("from")
  ? await read("/api/card/" + encodeURIComponent(query.get("from"))).catch(
      () => null,
    )
  : null;
if (!initialRef && plan.reference)
  initialRef = await read(
    "/api/card/" + encodeURIComponent(plan.reference),
  ).catch(() => null);
if (!initialRef && !plan.brief && query.get("brief"))
  plan.brief = query.get("brief");
export function create(spec, ref = initialRef) {
  // An authored region or explicit screen beats the defaults of a linked reference.
  if (spec.layout || spec.blocks?.length) return initial(spec, ref);
  const preset = window.StudioScenes.labs.find(([id]) => id === ref?.demoId);
  const selectedLayout = preset
    ? scenes[preset[1]]
    : ref?.scene >= 3
      ? scenes[ref.scene - 3]
      : null;
  const s = initial(
    selectedLayout ? { ...spec, layout: selectedLayout } : spec,
    ref,
  );
  s.picks = spec.picks || [];
  if (ref) {
    if (ref.kind === "method" && /字标/.test(ref.title)) s.heading = "vertical";
    if (ref.kind === "letter")
      s.heading = [1, 4].includes(ref.art) ? "vertical" : "editorial";
    if (ref.scene >= 3) s.layout = s.basedOn = scenes[ref.scene - 3];
    const lab = window.StudioScenes.labs.find(([slug]) => slug === ref.demoId);
    if (lab) {
      s.layout = s.basedOn = scenes[lab[1]];
      s.focusMotion = ref.demoId;
      s.collections = initial({ layout: s.layout }).collections;
    } else if (ref.demoId) {
      s.demoId = ref.demoId;
      s.layout = "lab";
    }
    if (ref.art != null) {
      s.art = ref.art;
      s.artKind = ref.kind;
      s.layout = "art";
    }
    if (!spec.brief)
      s.brief = "参照「" + ref.title + "」改版当前页面，保留原有功能。";
    if (!spec.title && !ref.demoId && ref.kind !== "video")
      s.title = ref.title.split(" · ")[0].slice(0, 14);
    if (ref.demoId && !spec.title)
      s.title = initial({ layout: s.layout }).title;
  }
  return s;
}
async function pickInk(card) {
  const src = card?.media?.find((m) => m.type === "image")?.url;
  if (
    !src ||
    card.demoId ||
    !["collection", "style", "logo", "letter", "reference"].includes(card.kind)
  )
    return;
  const img = new Image();
  img.src = src;
  await img.decode();
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.drawImage(img, 0, 0, 40, 40);
  const pixels = ctx.getImageData(0, 0, 40, 40).data;
  const freq = new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 220) continue;
    const rgb = Array.from(pixels.slice(i, i + 3));
    const bucket = rgb.map((x) => x >> 5).join("");
    const score = 1 + (Math.max(...rgb) - Math.min(...rgb)) / 18;
    const item = freq.get(bucket) || { weight: 0, rgb: [0, 0, 0] };
    rgb.forEach((c, j) => (item.rgb[j] += c * score));
    item.weight += score;
    freq.set(bucket, item);
  }
  const best = [...freq.values()].sort((a, b) => b.weight - a.weight)[0];
  if (!best) return;
  const ink =
    "#" +
    best.rgb
      .map((x) =>
        Math.round(x / best.weight)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("");
  return ink;
}

export async function projectForURL() {
  if (query.get("id")) {
    const saved = await read(
      "/api/draft/" + encodeURIComponent(query.get("id")),
    ).catch(() => null);
    if (saved) {
      if (!prefs.waiting && saved.project) prefs.project = saved.project;
      return restoreProject(saved);
    }
    toast("未找到该定稿，已打开示例。");
  }
  if (query.get("example") === "booking" && !prefs.plan)
    return buildProject(bookingPlan());
  if (query.get("example") === "travel" && !prefs.plan)
    return buildProject(travelPlan());
  if (
    !plan.pages &&
    !plan.blocks &&
    !plan.sourceInfo &&
    !plan.image &&
    !plan.layout &&
    !plan.reference &&
    plan.brief &&
    !initialRef
  ) {
    const multi = pagesForBrief(plan.brief);
    if (multi) return buildProject({ ...multi, picks: plan.picks });
    initialRef = await matchMotion(plan.brief);
  }
  const linked = await Promise.all(
    (plan.pages || [plan]).map(async (p, i) => {
      const fallback = i === 0 ? initialRef : null;
      if (!p.reference || fallback?.id === p.reference) return fallback;
      try {
        return await read("/api/card/" + encodeURIComponent(p.reference));
      } catch {
        toast("有一条参考不在当前资料目录，已保留页面需求。");
        return null;
      }
    }),
  );
  const draft = buildProject(plan, (p, i) => create(p, linked[i]));
  if (!plan.palette && !plan.theme && !plan.workspace) {
    const color = await pickInk(linked[0]).catch(() => null);
    if (color) draft.theme = { ...draft.theme, palette: "custom", color };
  }
  return draft;
}
export async function matchMotion(brief) {
  if (initialRef && brief.includes(initialRef.title)) return initialRef;
  try {
    const { localizePattern } = await import("/motion/localization.mjs");
    const motions = (await read("/motion/catalog/patterns.json")).map(
      localizePattern,
    );
    const match =
      motions.find((m) => brief.includes(m.id) || brief.includes(m.name)) ||
      window.StudioScenes.labs.find(([id, , name]) => brief.includes(name));
    if (match)
      return await read(
        "/api/card/motion%3A" + encodeURIComponent(match.id || match[0]),
      );
  } catch {}
  return null;
}
