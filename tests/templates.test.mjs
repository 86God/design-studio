import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFileSync(root + path, "utf8");
const catalog = JSON.parse(read("templates/catalog.json"));

test("every published template has a distinct route, three directions and a stable attachment", () => {
  assert.equal(catalog.schema, 1);
  assert.ok(catalog.templates.length > 0);
  for (const field of ["keyword", "id"]) {
    assert.equal(new Set(catalog.templates.map((t) => t[field])).size, catalog.templates.length);
  }
  for (const item of catalog.templates) {
    assert.match(item.id, /^[a-z][a-z0-9-]{0,39}$/);
    assert.ok(Number.isInteger(item.edition) && item.edition > 0);
    assert.match(item.sha256, /^[0-9a-f]{64}$/);
    assert.match(item.studioTree, /^[0-9a-f]{40}$/);
    assert.ok(item.keyword.trim() === item.keyword && item.keyword.length > 0);
    const dir = "templates/" + item.id + "/";
    const plan = JSON.parse(read(dir + item.id + ".json"));
    assert.equal(plan.directions.length, 3);
    for (const file of ["before.jpg", "workbench.jpg"]) {
      assert.equal(readFileSync(root + dir + file).readUInt16BE(0), 0xffd8);
    }
    const release = item.id + "-v" + item.edition;
    const url = "https://github.com/" + catalog.repository + "/releases/download/" + release +
      "/design-studio-" + release + ".zip";
    for (const path of ["templates/README.md", dir + "README.md"]) {
      assert.ok(read(path).includes(url));
    }
    assert.ok(read(dir + "guide.md").includes("npm start"));
  }
});
test("the launcher only accepts declared templates and known flags", () => {
  const run = (...args) => spawnSync(process.execPath, ["scripts/template.mjs", ...args],
    { cwd: root, timeout: 4000, encoding: "utf8" });
  assert.match(run("--list").stdout, /npm run template -- album/);
  for (const args of [["../x"], ["album", "--serve"], ["album", "--wait", "x"], ["missing"]]) {
    assert.equal(run(...args).status, 2);
  }
});
