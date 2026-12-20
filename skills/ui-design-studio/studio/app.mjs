import { $, all, btn, node, toast, linkTo, restoreFocus } from "./ui.mjs";
import { prefs, create, projectForURL, query, matchMotion } from "./start.mjs";
import { colors, palettes, sections } from "./model.mjs";
import {
  buildProject,
  pageFrom,
  stateOf,
  pageOf,
  addPage,
  changePage,
  patchState,
  changeTheme,
  requestedTheme,
  duplicatePage,
  removePage,
  reorderPage,
  duplicateDirection,
  shapeLabels,
  typeLabels,
  densities,
  pagesForBrief,
  maxDirections,
  maxPages,
} from "./project.mjs";
import { screen, paintTheme } from "./screen.mjs";
import { board, originalTools } from "./board.mjs";
import { advisor } from "./advisor.mjs";
import { handoff } from "./handoff.mjs";

if (query.get("pattern") && !query.has("from"))
  location.replace(
    "/studio/?from=motion%3A" + encodeURIComponent(query.get("pattern")),
  );
all("[data-close]").forEach(
  (b) => (b.onclick = () => b.closest("dialog").close()),
);
let project;
try {
  project = await projectForURL();
} catch (e) {
  toast("初稿未能载入，请检查格式。" + e.message);
  project = buildProject();
}
const scene = screen(),
  undo = [],
  redo = [],
  memories = new Map(),
  edits = new Map();
const current = () => pageOf(project),
  state = () => stateOf(project);
const memory = (p) => {
  // Demo inputs are intentionally ephemeral and not part of design exports.
  const family = p.directions[p.pick].state.basedOn;
  const id = p.id + ":" + family;
  if (!memories.has(id)) memories.set(id, { collection: 0 });
  return memories.get(id);
};
const modeFor = (p = current()) => p.directions[p.pick].state.mode;
const autoView = () => (modeFor() === "redesign" ? "compare" : "single");
let active = "layout",
  playing = false;
let view =
  !query.get("id") &&
  project.pages.length > 1 &&
  !current().sourceInfo &&
  !current().image?.id
    ? "overview"
    : autoView();
if (["single", "compare", "directions", "overview"].includes(query.get("view")))
  view = query.get("view");
const paintBoard = board(
  (id) => goPage(id, "single"),
  (i) => {
    const p = current();
    if (i !== p.pick) remember(changePage(project, { ...p, pick: i }));
    changeView("single");
  },
  (i, part) => {
    const p = current(),
      source = stateOf(project, p, i);
    remember(patchState(project, { [part]: source[part] }), part);
    toast(
      "已将「" +
        sections(source)[part][1][source[part]][0] +
        "」换到 " +
        "ABCDE"[p.pick] +
        " 方向，可撤回。",
    );
  },
);
const paintOriginal = originalTools(
  () => project,
  (patch) => {
    const page = current();
    const updated = {
      ...page,
      ...patch,
      authored: patch.sourceInfo ? false : page.authored,
      directions: page.directions.map((d) => ({
        ...d,
        state: {
          ...d.state,
          mode: "redesign",
          target: d.state.target || patch.sourceInfo?.file || "",
        },
      })),
    };
    view = "compare";
    remember(changePage(project, updated));
    if (patch.sourceInfo?.title && !edits.has(page.id)) {
      $("brief").value =
        "重构" + patch.sourceInfo.title + "，保留现有操作和失败重试。";
      storeEdit();
    }
  },
);
const adv = advisor({
  current: () => ({ s: state(), part: active }),
  choose: (k) => choose(k),
  change: (patch, part) => remember(patchState(project, patch), part),
  createDirection: (patch, label) => duplicate(patch, label),
});
function duplicate(patch, label) {
  try {
    remember(duplicateDirection(project, patch, label));
    toast("已保留原方向，新组合可以单独调整。");
  } catch (e) {
    toast(e.message);
  }
}
function capture() {
  return { project, active, view };
}
function remember(next, part = "all") {
  if (next === project || JSON.stringify(next) === JSON.stringify(project))
    return;
  undo.push(capture());
  if (undo.length > 60) undo.shift();
  redo.length = 0;
  project = next;
  draw(part);
}
function step(from, to) {
  if (!from.length) return;
  to.push(capture());
  ({ project, active, view } = from.pop());
  draw();
}
$("undo").onclick = () => step(undo, redo);
$("redo").onclick = () => step(redo, undo);
document.addEventListener("keydown", (e) => {
  if (
    document.querySelector("dialog[open]") ||
    e.target.closest("input,textarea,[contenteditable]")
  )
    return;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
    e.preventDefault();
    if (e.shiftKey) step(redo, undo);
    else step(undo, redo);
  }
});
function goPage(id, requested = view) {
  if (id === project.activeId && view === requested) return;
  project = { ...project, activeId: id };
  view = requested;
  active = "layout";
  draw();
}
function changeView(next) {
  if (next === "overview" || next === "directions") {
    stopReplay();
  }
  if (next === view) return;
  view = next;
  draw("view");
}
all("[data-view]").forEach(
  (b) => (b.onclick = () => changeView(b.dataset.view)),
);
function choose(part, scroll = true) {
  if (view === "overview") changeView("single");
  if (!Object.hasOwn(sections(state()), part)) return;
  active = part;
  adv.render();
  if (scroll && innerWidth <= 720)
    document.querySelector(".inspect").scrollIntoView({ block: "start" });
}
all("[data-width]").forEach(
  (b) =>
    (b.onclick = () => {
      $("pair").classList.toggle("phone-pair", b.dataset.width === "mobile");
      document
        .querySelector(".mat")
        .classList.toggle("phone", b.dataset.width === "mobile");
      all("[data-width]").forEach((x) =>
        x.setAttribute("aria-pressed", String(x === b)),
      );
    }),
);
document.querySelector("[data-width=auto]").click();
$("reduce").onclick = () => {
  $("reduce").setAttribute(
    "aria-pressed",
    String(document.body.classList.toggle("reduce")),
  );
  stopReplay();
  draw("theme");
};
function stopReplay() {
  if (playing) scene.pause();
  playing = false;
  $("replay").textContent = "↻　重播";
}
$("replay").onclick = () => {
  if (playing) {
    stopReplay();
    scene.stop();
    return;
  }
  playing = true;
  $("replay").textContent = "■　停止";
  scene.play(stopReplay);
};
for (const [id, k] of [
  ["hero", "heading"],
  ["chooser", "menu"],
  ["content", "layout"],
  ["foot", "action"],
]) {
  $(id).addEventListener(
    "pointerdown",
    (e) => {
      stopReplay();
      const key = e.target.closest(".pref-row")
        ? "input"
        : e.target.closest(".sample-response,.sample-primary")
          ? "result"
          : k;
      if (active !== key) choose(key, false);
    },
    true,
  );
}
window.addEventListener("blur", () =>
  requestAnimationFrame(() => {
    const frame = document.activeElement;
    if (frame?.tagName === "IFRAME" && frame.dataset.part)
      choose(frame.dataset.part, false);
  }),
);
function paintPages(page) {
  $("pages").replaceChildren(
    ...project.pages.map((p, i) => {
      const b = btn(
        "",
        () => goPage(p.id, view === "overview" ? "single" : view),
        p.id === page.id,
      );
      b.dataset.page = p.id;
      b.title = p.name;
      b.append(node("span", String(i + 1).padStart(2, "0")), node("b", p.name));
      b.ondblclick = () => openEditor(false);
      return b;
    }),
  );
  const selected = $("pages").querySelector('[aria-pressed="true"]');
  if (
    selected.offsetLeft < $("pages").scrollLeft ||
    selected.offsetLeft + selected.offsetWidth >
      $("pages").scrollLeft + $("pages").clientWidth
  )
    $("pages").scrollLeft =
      selected.offsetLeft -
      Math.max(0, ($("pages").clientWidth - selected.offsetWidth) / 2);
  $("addPage").disabled = project.pages.length >= maxPages;
  $("directions").replaceChildren(
    ...page.directions.map((d, i) => {
      const b = btn(
        "",
        () => {
          if (i === page.pick) return;
          remember(changePage(project, { ...page, pick: i }));
        },
        i === page.pick,
      );
      b.dataset.direction = i;
      b.title = d.label;
      b.append(node("span", "ABCDE"[i]), node("b", d.label));
      return b;
    }),
  );
  const add = btn("＋", () =>
    duplicate({}, "我的组合 " + (page.directions.length + 1)),
  );
  add.id = "addDirection";
  add.title = "复制当前方向，继续调整";
  add.setAttribute("aria-label", "复制当前方向");
  add.disabled = page.directions.length >= maxDirections;
  $("directions").append(add);
}
function drawTheme() {
  const s = state();
  const [, tone] = colors(s);
  $("hex").textContent = tone.toUpperCase();
  $("customColor").value = tone;
  $("scope").textContent =
    project.pages.length > 1
      ? "同步 " + project.pages.length + " 页"
      : "当前方案";
  $("palettes").replaceChildren(
    ...Object.entries(palettes).map(([id, [name, ...inks]]) => {
      const b = btn(
        "",
        () => remember(changeTheme(project, { palette: id }), "theme"),
        id === s.palette,
      );
      b.dataset.palette = id;
      const strip = node("i");
      for (const c of inks) {
        const sw = node("span");
        sw.style.background = c;
        strip.append(sw);
      }
      b.append(strip, name);
      return b;
    }),
  );
  $("themeTools").replaceChildren(
    ...[
      ["type", "标题", typeLabels],
      ["radius", "圆角", shapeLabels],
      ["density", "间距", densities],
    ].map(([k, title, opts]) => {
      const row = node("div", "", "tokens");
      row.append(node("span", title));
      for (const [v, label] of Object.entries(opts)) {
        const b = btn(
          label,
          () => remember(changeTheme(project, { [k]: v }), "theme"),
          s[k] === v,
        );
        b.dataset.token = k + "-" + v;
        row.append(b);
      }
      return row;
    }),
  );
}
$("customColor").oninput = (e) => {
  const temp = changeTheme(project, {
    palette: "custom",
    color: e.target.value,
  });
  $("hex").textContent = e.target.value.toUpperCase();
  paintTheme(stateOf(temp));
  if (view === "overview") paintBoard(temp, memory, view);
};
$("customColor").onchange = (e) =>
  remember(
    changeTheme(project, { palette: "custom", color: e.target.value }),
    "theme",
  );
function paintRefs(s) {
  const ids = new Map();
  if (s.reference) ids.set(s.reference, s.refTitle);
  for (const item of [...(s.picks || []), ...(s.pinned || [])])
    ids.set(item.id, item.title);
  const list = $("ref");
  list.replaceChildren();
  if (ids.size > 0) {
    const wrap = node("details");
    wrap.append(node("summary", "已选参考 · " + ids.size));
    for (const [id, title] of ids) wrap.append(linkTo(id, title + " ↗"));
    list.append(wrap);
  }
}
function draw(part = "all") {
  const recover = restoreFocus(),
    page = current(),
    s = state(),
    allParts = sections(s);
  if (!allParts[active]) active = Object.keys(allParts)[0];
  const overview = view === "overview" || view === "directions",
    compare = view === "compare";
  document.body.dataset.view = view;
  all("[data-view]").forEach((b) =>
    b.setAttribute("aria-pressed", String(view === b.dataset.view)),
  );
  $("pair").hidden = overview;
  $("overview").hidden = !overview;
  $("variants").hidden = overview;
  $("directions").hidden = overview;
  $("original").hidden = !compare;
  $("revision").hidden = !compare;
  $("revision").textContent =
    "改稿　" + "ABCDE"[page.pick] + " · " + page.directions[page.pick].label;
  $("undo").disabled = !undo.length;
  $("redo").disabled = !redo.length;
  $("copy").textContent = overview ? "复制整套设计指令" : "复制本页设计指令";
  if (part === "all" || part === "view") {
    paintPages(page);
    paintForm(page, s);
    paintRefs(s);
    paintOriginal(
      page,
      s.mode === "redesign" || compare || !!page.image || !!page.sourceInfo,
      compare,
    );
  }
  if (part === "layout") {
    paintPages(page);
    paintRefs(s);
  }
  if (part === "pins") paintRefs(s);
  if (part !== "pins" && part !== "view") {
    if (part === "all" || part === "layout") stopReplay();
    const handle = scene.render(s, memory(page), part);
    $("replay").hidden = !handle?.play;
    $("help").textContent =
      s.layout === "custom"
        ? "选中区域，在右边切换候选"
        : allParts.layout[1][s.layout][1];
  }
  paintBoard(project, memory, view);
  if (!overview && part !== "theme") adv.render();
  if (["all", "theme", "view"].includes(part)) drawTheme();
  recover();
}
function paintForm(page, s) {
  const edit = edits.get(page.id);
  $("brief").value = edit?.brief ?? s.brief;
  $("target").value = edit?.target ?? s.target;
  $("target").hidden = s.mode !== "redesign";
  all("[data-mode]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.mode === s.mode)),
  );
  $("source").textContent = edit
    ? "需求有变动，生成后应用"
    : prefs.waiting
      ? "正在等待确认 · 定稿回传当前任务"
      : prefs.isolated
        ? "公开演示 · 独立资料目录"
        : prefs.localSources
          ? "本机资料已连接 · 私人预览"
          : prefs.plan
            ? "项目初稿 · 仅本机预览"
            : "本地模板试稿 · 无需联网";
}
function storeEdit() {
  const s = state(),
    id = project.activeId,
    brief = $("brief").value,
    target = $("target").value;
  if (brief === s.brief && target === s.target) edits.delete(id);
  else edits.set(id, { brief, target });
  $("source").textContent = edits.has(id)
    ? "需求有变动，生成后应用"
    : "本地预览";
}
$("brief").oninput = $("target").oninput = storeEdit;
function ready() {
  const uncommitted = project.pages.find((p) => edits.has(p.id));
  if (uncommitted) {
    goPage(uncommitted.id, "single");
    $("brief").focus();
    toast("「" + uncommitted.name + "」有新需求，请先生成初稿再保存。");
    return false;
  }
  return true;
}
all("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      const mode = b.dataset.mode,
        page = current(),
        old = modeFor();
      const next = mode === "redesign" ? "compare" : "single";
      if (old === mode) return changeView(next);
      view = next;
      remember(
        changePage(project, {
          ...page,
          directions: page.directions.map((d) => ({
            ...d,
            state: { ...d.state, mode },
          })),
        }),
      );
    }),
);
$("briefForm").onsubmit = async (e) => {
  e.preventDefault();
  const brief = $("brief").value.trim(),
    target = $("target").value.trim(),
    s = state(),
    page = current(),
    entry = project;
  if (!brief) return toast("请先描述页面用途。");
  const mode = s.mode;
  const multi =
    project.pages.length === 1 &&
    !page.authored &&
    !s.blocks.length &&
    !page.image &&
    !page.sourceInfo &&
    pagesForBrief(brief);
  if (multi) {
    edits.delete(page.id);
    view = "overview";
    remember(
      changeTheme(
        { ...buildProject({ ...multi, picks: s.picks }), theme: project.theme },
        requestedTheme(brief),
      ),
    );
    toast("已按需求生成多页方案。");
    return;
  }
  const custom = !!(page.authored || s.blocks.length);
  const match = custom ? null : await matchMotion(brief);
  if (
    entry !== project ||
    brief !== $("brief").value.trim() ||
    target !== $("target").value.trim()
  )
    return;
  const updated = custom
    ? {
        ...page,
        directions: page.directions.map((d) => ({
          ...d,
          state: { ...d.state, brief, target, mode },
        })),
      }
    : pageFrom(
        {
          brief,
          target,
          mode,
          id: page.id,
          image: page.image,
          sourceInfo: page.sourceInfo,
          platform: s.platform,
          notes: s.notes,
          picks: s.picks,
        },
        (spec) => create(spec, match),
      );
  const next = changePage(project, updated);
  if (project.pages.length > 1) updated.name = page.name;
  const style = requestedTheme(brief);
  edits.delete(page.id);
  active = "layout";
  view = mode === "redesign" ? "compare" : "single";
  if (JSON.stringify(next) === JSON.stringify(project)) {
    draw();
  } else remember(changeTheme(next, style));
  toast(
    custom
      ? "已保留编排好的候选，按新需求更新推荐。"
      : "已生成初稿，试试不同方向和局部候选。",
  );
};
let adding = false;
function openEditor(add) {
  adding = add;
  const p = current(),
    d = p.directions[p.pick];
  $("editTitle").textContent = add ? "添加页面" : "管理当前页面";
  $("pageName").value = add ? "" : p.name;
  $("pageTitle").value = d.state.title;
  $("directionName").value = d.label;
  $("newFields").hidden = !add;
  $("pageFields").hidden = add;
  $("pageGoal").value = "";
  const i = project.pages.indexOf(p);
  for (const [label, disabled] of Object.entries({
    left: i === 0,
    right: i === project.pages.length - 1,
    drop: project.pages.length === 1,
    clone: project.pages.length >= maxPages,
    dropDirection: p.directions.length === 1,
  }))
    document.querySelector('[data-edit="' + label + '"]').disabled = disabled;
  $("edit").showModal();
  $("pageName").focus();
  $("pageName").select();
}
$("addPage").onclick = () => openEditor(true);
$("managePage").onclick = () => openEditor(false);
for (const [title, goal] of [
  ["相册首页", "翻页浏览旅行相册，按相集筛选。"],
  ["照片详情", "放大照片，查看图文故事。"],
  ["偏好设置", "调整显示与交互动效的开关。"],
  ["活动预约", "选择可预约的场次和日期，失败后能重试。"],
  ["导入内容", "批量粘贴链接，检查失败项并重试。"],
  ["任务清单", "查看当前任务列表，按完成状态筛选。"],
]) {
  $("pageKinds").append(
    btn(title, () => {
      $("pageName").value = title;
      $("pageGoal").value = goal;
    }),
  );
}
$("editForm").onsubmit = (e) => {
  e.preventDefault();
  const name = $("pageName").value.trim();
  if (!name) return $("pageName").focus();
  if (adding) {
    const page = pageFrom({
      name,
      title: name,
      brief: $("pageGoal").value.trim() || name,
    });
    view = "single";
    active = "layout";
    remember(addPage(project, page));
  } else {
    const p = current();
    remember(
      changePage(project, {
        ...p,
        name,
        directions: p.directions.map((d, i) =>
          i === p.pick
            ? {
                ...d,
                label: $("directionName").value.trim() || d.label,
                state: {
                  ...d.state,
                  title: $("pageTitle").value.trim() || d.state.title,
                },
              }
            : d,
        ),
      }),
    );
  }
  $("edit").close();
};
all("[data-edit]").forEach(
  (b) =>
    (b.onclick = () => {
      const p = current(),
        task = b.dataset.edit;
      let next;
      if (task === "clone") next = duplicatePage(project);
      if (task === "drop") next = removePage(project);
      if (task === "left" || task === "right")
        next = reorderPage(project, task === "left" ? -1 : 1);
      if (task === "dropDirection")
        next = changePage(project, {
          ...p,
          directions: p.directions.filter((_, i) => i !== p.pick),
          pick: Math.max(0, p.pick - 1),
        });
      if (next) remember(next);
      $("edit").close();
      if (task.startsWith("drop")) toast("已移除，可撤回。");
    }),
);
handoff({
  prefs,
  ready,
  current: () => project,
  load: (next, requested) => {
    active = "layout";
    view =
      requested ||
      (next.pages.length > 1
        ? "overview"
        : pageOf(next).image
          ? "compare"
          : "single");
    if (JSON.stringify(project) === JSON.stringify(next)) draw();
    else remember(next);
  },
});
draw();
