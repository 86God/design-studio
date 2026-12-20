import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createWorkbench } from "../workbench/server.mjs";

test("project recommendations and selections survive a restart independently", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "design-exhibit-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const projectRoot = join(root, "Actual Project");
  const batch = join(root, "tasks", "test");
  mkdirSync(projectRoot);
  mkdirSync(batch, { recursive: true });
  mkdirSync(join(root, "library"));
  writeFileSync(join(root, "library", "learning-index.json"), JSON.stringify({ batches: [
    { id: "test", catalog: join(batch, "catalog.json"), user_selected: true }
  ] }));
  writeFileSync(join(batch, "catalog.json"), JSON.stringify({ batch_id: "test", cards: [
    { id: "drawer", title: "原位抽屉", topics: ["原位"], component_family: "overlay", states: ["disclosure"], platform: "ios", frames: [], fields: [] }
  ] }));
  let app = createWorkbench({ dataRoot: root });
  const source = app.catalog().find((item) => item.title === "原位抽屉");
  assert.equal(source.userSelected, true);
  const project = app.register({ root: projectRoot, brief: "详情面板" });
  app.recommend(project.id, [{ id: source.id, reason: "同类展开" }]);
  assert.equal(app.context(project.id).selected.length, 0);
  app.select(project.id, source.id, true);
  const added = app.add({ title: "我的补充", url: "https://example.com/motion", platform: "ios", state: "disclosure" });
  assert.equal(added.userSelected, true);
  assert.throws(() => app.add({ title: "本地文件", url: "file:///etc/passwd" }), /链接/);
  app = createWorkbench({ dataRoot: root });
  const context = app.context(projectRoot);
  assert.equal(context.selected[0].id, source.id);
  assert.equal(context.candidates[0].reason, "同类展开");
  assert.equal(app.catalog().find((item) => item.id === added.id).userSelected, true);
  assert.equal(readFileSync(join(root, "workbench-state.json"), "utf8").includes("Actual Project"), true);

  const server = app.listen(0);
  t.after(() => server.close());
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const post = (path, body) => fetch(base + path, { method: "POST", headers: {
    Origin: base, "Content-Type": "application/json"
  }, body: JSON.stringify(body) });
  const imported = await post("/api/references", {
    title: "视频素材", upload: { type: "video/mp4", base64: Buffer.from("0000ftypisom").toString("base64") }
  });
  assert.equal(imported.status, 201);
  const card = await imported.json();
  assert.equal(card.userSelected, true);
  const range = await fetch(base + card.media[0].url, { headers: { Range: "bytes=4-7" } });
  assert.equal(range.status, 206);
  assert.equal(await range.text(), "ftyp");
  const selection = await post("/api/selection", { project: project.id, id: card.id, selected: true });
  assert.deepEqual((await selection.json()).selected, [source.id, card.id]);
  const repeat = await post("/api/selection", { project: project.id, id: card.id, selected: true });
  assert.deepEqual((await repeat.json()).selected, [source.id, card.id]);
  const removal = await post("/api/selection", { project: project.id, id: card.id, selected: false });
  assert.deepEqual((await removal.json()).selected, [source.id]);
  assert.equal(app.context(projectRoot).candidates[0].reason, "同类展开");
  assert.equal((await fetch(base + "/api/catalog")).status, 200);
  assert.equal((await fetch(base + "/api/media?path=/etc/passwd")).status, 404);
  assert.equal((await fetch(base + "/api/references", { method: "POST", headers: {
    Origin: "https://foreign.example", "Content-Type": "application/json"
  }, body: JSON.stringify({ title: "未授权", url: "https://example.com" }) })).status, 403);
});
