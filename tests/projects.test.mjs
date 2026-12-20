import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { createWorkbench } from "../skills/ui-design-studio/workbench/server.mjs";
import { drafts } from "../skills/ui-design-studio/workbench/drafts.mjs";
import {
  originals,
  projectSource,
  preparePlan,
} from "../skills/ui-design-studio/workbench/originals.mjs";
import {
  sections,
  initial,
  describe,
} from "../skills/ui-design-studio/studio/model.mjs";
import {
  ideaQuery,
  rankOptions,
  scoreReferences,
} from "../skills/ui-design-studio/studio/ideas.mjs";
import { inspectSource } from "../skills/ui-design-studio/studio/inspect.mjs";
import {
  buildProject,
  travelPlan,
  bookingPlan,
  describeProject,
  pageOf,
  changeTheme,
  stateOf,
  patchState,
  duplicateDirection,
  duplicatePage,
  addPage,
  removePage,
  reorderPage,
  restoreProject,
  changePage,
  pagesForBrief,
  pageFrom,
} from "../skills/ui-design-studio/studio/project.mjs";

function empty() {
  return mkdtempSync(join(tmpdir(), "design-studio-test-"));
}
const tags = {
  title: "预约咨询",
  inputs: ["主题", "说明"],
  actions: ["发送"],
  features: ["文本输入"],
};
const sample =
  '<title>预约咨询</title><input placeholder="主题"><textarea placeholder="说明"></textarea><button>发送</button>';
const screenshot = readFileSync(
  new URL(
    "../skills/ui-design-studio/studio/originals/journal.jpg",
    import.meta.url,
  ),
);
test("reads visible strings and limited source evidence only", () => {
  const html =
    sample +
    '<script>const title="<h1>internal</h1>";</script><label>mail@example.org</label><!-- <button>unseen</button> -->';
  const data = inspectSource("screen.tsx", html);
  for (const [k, value] of Object.entries(tags))
    assert.deepEqual(data[k], value);
  assert.deepEqual(data.headings, []);
  assert.throws(() => inspectSource("file.md", html));
  const swift = inspectSource(
    "Library.swift",
    'TextField("关键词",text: $draft).navigationTitle("我的收藏"); Button("搜索") {}',
  );
  assert.equal(swift.title, "我的收藏");
  assert.deepEqual(swift.inputs, ["关键词"]);
  assert.deepEqual(swift.actions, ["搜索"]);
});
test("project input stays scoped and local screenshot is only referenced by id", () => {
  const root = empty(),
    project = join(root, "project"),
    dir = join(root, "profile");
  mkdirSync(project);
  writeFileSync(join(project, "view.html"), sample);
  writeFileSync(join(root, "aside.html"), sample);
  writeFileSync(join(project, "photo.jpg"), screenshot);
  const store = originals(dir);
  assert.equal(projectSource(project, "view.html").title, tags.title);
  assert.throws(() => projectSource(project, "../aside.html"));
  assert.throws(() => projectSource(project, "photo.jpg"));
  if (process.platform !== "win32") {
    symlinkSync(join(root, "aside.html"), join(project, "alias.html"));
    assert.throws(() => projectSource(project, "alias.html"));
  }
  assert.throws(() => preparePlan({ source: "view.html" }, { store }));
  const plan = preparePlan(
    { pages: [{ source: "view.html", before: "photo.jpg" }] },
    { project, spec: join(project, "sample.json"), store },
  );
  assert.equal(plan.pages[0].mode, "redesign");
  assert.deepEqual(
    readFileSync(store.file(plan.pages[0].image.id)),
    screenshot,
  );
  assert.ok(!JSON.stringify(plan).includes(root));
  assert.equal(store.file("../photo.jpg"), null);
  assert.throws(() => store.save(Buffer.from("text")));
});
test("independent directions, page edits, reorder and shared theme round-trip", () => {
  const p = buildProject(travelPlan());
  const trial = patchState(p, { layout: "grid", menu: "sheet" });
  assert.equal(stateOf(p).layout, "book");
  assert.equal(stateOf(trial).layout, "grid");
  assert.equal(stateOf(trial, pageOf(trial), 1).layout, "strip");
  const changed = duplicateDirection(trial, { layout: "stack" }, "自选布局");
  assert.equal(pageOf(changed).directions.length, 4);
  assert.equal(pageOf(changed).directions[0].state.layout, "grid");
  const edited = patchState(
    { ...changed, activeId: "preferences" },
    { input: "check", layout: "fold" },
  );
  const withTheme = changeTheme(edited, {
    palette: "custom",
    color: "#597a40",
    density: "compact",
    type: "sans",
    radius: "square",
  });
  for (const page of withTheme.pages) {
    const s = stateOf(withTheme, page);
    assert.equal(s.color, "#597a40");
    assert.equal(s.type, "sans");
    assert.equal(s.density, "compact");
  }
  const reordered = reorderPage(withTheme, -1);
  assert.equal(reordered.pages[1].id, "preferences");
  const copy = patchState(duplicatePage(reordered), { input: "toggle" });
  assert.equal(stateOf(copy, copy.pages[1]).input, "check");
  assert.deepEqual(removePage(copy).pages, reordered.pages);
  const doc = describeProject(reordered);
  assert.equal(doc.pages.length, 3);
  assert.match(doc.prompt, /自选布局/);
  assert.match(doc.prompt, /底部面板/);
  assert.equal(
    doc.pages[0].choices.parts.find((c) => c.part === "layout").id,
    "stack",
  );
  assert.equal(
    doc.pages[1].choices.parts.find((c) => c.part === "input").id,
    "check",
  );
  assert.deepEqual(restoreProject(JSON.parse(JSON.stringify(doc))), reordered);
  assert.throws(() =>
    buildProject({ pages: [{ id: "same" }, { id: "same" }] }),
  );
  assert.throws(() => removePage(buildProject({})));
  assert.throws(() => addPage({ pages: Array(12) }, pageFrom()));
});
test("manual and model directions, arbitrary sections and old single-page selections", () => {
  const legacy = describe(initial({ layout: "book", menu: "native" }));
  assert.equal(stateOf(restoreProject(legacy)).menu, "native");
  const spec = {
    layout: "custom",
    title: "摘要",
    brief: "重构文档摘要",
    blocks: [
      {
        title: "正文",
        variants: [
          { label: "窄栏", html: "<p>摘要</p>" },
          { label: "宽栏", html: "<b>摘要</b>" },
        ],
      },
    ],
  };
  const p = buildProject({ pages: [spec, bookingPlan()] });
  const pick = changePage(p, { ...pageOf(p), pick: 1 });
  assert.equal(
    describeProject(pick).pages[0].choices.selectedBlocks[0].selected.label,
    "宽栏",
  );
  assert.deepEqual(restoreProject(describeProject(pick)), pick);
  const bad = structuredClone(p);
  pageOf(bad).pick = 80;
  assert.throws(() => restoreProject({ workspace: bad }));
  const badPart = structuredClone(p);
  pageOf(badPart).directions[0].state.block0 = "6";
  assert.throws(() => restoreProject({ workspace: badPart }));
  const type = buildProject({
    sourceInfo: inspectSource("a.html", sample.replace("预约咨询", "课程回访")),
  });
  assert.equal(stateOf(type).layout, "fields");
  assert.deepEqual(stateOf(type).items, ["主题", "说明"]);
  assert.equal(
    pagesForBrief("做相册首页、照片详情页和偏好设置").pages.length,
    3,
  );
  const trio = buildProject(
    pagesForBrief("做导入页、列表页和设置页，整体采用米纸、大圆角和黑体"),
  );
  assert.deepEqual(
    trio.pages.map((p) => stateOf(trio, p).layout),
    ["inbox", "records", "groups"],
  );
  assert.equal(trio.theme.palette, "paper");
  assert.equal(trio.theme.radius, "round");
  assert.equal(trio.theme.type, "sans");
});
test("component ranking follows task, input, project references and reduced motion", () => {
  const s = initial({ brief: "单手浏览的相册，底部筛选，胶片横滑" });
  assert.equal(rankOptions(s, "layout")[0].id, "strip");
  assert.equal(rankOptions(s, "menu")[0].id, "sheet");
  assert.equal(rankOptions(s, "action", [], true)[0].id, "save");
  const pressed = initial({ brief: "注意防误触，长按再收藏" });
  assert.equal(rankOptions(pressed, "action")[0].id, "hold");
  const task = initial({ brief: "选择相集浏览照片" });
  const cards = [
    {
      id: "g",
      title: "四格选片",
      kind: "reference",
      userSelected: true,
      media: [],
    },
    {
      id: "ignore",
      title: "训练量统计",
      kind: "reference",
      userSelected: true,
    },
    { id: "j", title: "纸张翻页相册", kind: "motion", demoId: "paper-turn" },
    {
      id: "j-comp",
      title: "翻页另外的入口",
      kind: "component",
      demoId: "paper-turn",
    },
  ];
  const q = ideaQuery({ ...task, picks: [{ id: "g" }] }, "layout");
  const refs = scoreReferences(cards, q);
  assert.deepEqual(
    refs.map((r) => r.id),
    ["g", "j"],
  );
  assert.match(refs[0].reason, /项目已选/);
  assert.equal(rankOptions(task, "layout", refs)[0].id, "grid");
  assert.ok(!Object.hasOwn(sections(initial({ layout: "groups" })), "menu"));
});
test("added references can be suggested without editing project selections or returning filesystem paths", async (t) => {
  const root = empty(),
    app = createWorkbench({ dataRoot: root });
  const project = app.register({ root });
  const server = app.listen(0);
  await once(server, "listening");
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  const host = "http://127.0.0.1:" + server.address().port;
  const post = (url, value, origin = host) =>
    fetch(host + url, {
      method: "POST",
      headers: { origin, "Content-Type": "application/json" },
      body: JSON.stringify(value),
    });
  const args = ideaQuery(
    initial({ brief: "做落日散步主题的照片相册，横滑胶片" }),
    "layout",
  );
  const before = await (await post("/api/ideas", args)).json();
  assert.ok(before.length > 0);
  const record = await (
    await post("/api/references", {
      title: "落日散步主题胶片相册",
      url: "https://example.org/sample",
      component: "媒体",
    })
  ).json();
  const response = await (await post("/api/ideas", args)).json();
  assert.ok(
    response.some(
      (x) => x.id === record.id && x.option === "strip" && x.featured,
    ),
  );
  assert.ok(!JSON.stringify(response).includes(root));
  assert.deepEqual(app.context(project.id).project.selected, []);
  const data = screenshot.toString("base64");
  assert.equal(
    (await post("/api/original", { data }, "https://example.org")).status,
    403,
  );
  assert.equal((await post("/api/original", { data: "invalid:" })).status, 400);
  const image = await (await post("/api/original", { data })).json();
  const res = await fetch(host + "/api/original/" + image.id);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("Content-Type"), "image/jpeg");
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), screenshot);
  assert.equal((await fetch(host + "/api/original/not-a-file")).status, 404);
});
test("a receipt follows the actual mix, keeps local sources per page and ignores stale summaries", () => {
  const workspace = patchState(buildProject(travelPlan()), {
    menu: "native",
    pinned: [{ id: "sample", title: "常用筛选", part: "menu" }],
  });
  assert.deepEqual(ideaQuery(stateOf(workspace), "menu").selected, ["sample"]);
  assert.deepEqual(ideaQuery(stateOf(workspace), "heading").selected, []);
  const store = drafts(empty());
  const proposal = describeProject(workspace);
  proposal.prompt = "old";
  proposal.pages[0].direction = "old";
  proposal.pages[0].choices.parts = [];
  const id = store.submit({ session: store.start().session, proposal }).id;
  const updated = store.read(id).proposal;
  assert.match(updated.prompt, /原生选择/);
  assert.equal(updated.pages[0].direction, "纸感装订");
  assert.equal(updated.pages[0].choices.references[0].id, "sample");
  assert.equal(updated.pages[1].choices.references.length, 0);
  proposal.workspace.pages[1].pick = 777;
  assert.throws(() =>
    store.submit({ session: store.start().session, proposal }),
  );
});
test("approval persists all pages and only signals a waiting session once", () => {
  const docs = [],
    root = empty();
  const store = drafts(root, { onSelect: (doc) => docs.push(doc) });
  const proposal = describeProject(buildProject(travelPlan()));
  assert.throws(() => store.submit({ proposal, session: "old", send: true }));
  const request = { session: store.start().session, send: true, proposal };
  const a = store.submit(request);
  assert.equal(a.delivered, true);
  assert.deepEqual(store.read(a.id), docs[0]);
  assert.equal(store.submit(request).delivered, false);
  assert.equal(docs.length, 1);
});
