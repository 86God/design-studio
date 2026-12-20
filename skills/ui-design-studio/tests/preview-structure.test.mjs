import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const read = (path) => readFile(resolve(root, path), "utf8");

test("preview exposes the five Chinese workbench sections and booking controls", async () => {
  const [html, app, data] = await Promise.all([read("preview/index.html"), read("preview/app.mjs"), read("preview/data.mjs")]);
  assert.match(html, /lang="zh-CN"/);
  assert.match(html, /界面设计工作台/);
  assert.match(html, /aria-live="polite"/);
  assert.match(app, /预览宽度/);
  assert.match(app, /data-viewport/);
  for (const section of ["设计方向", "参考库", "交互演练", "动效实验室", "质量报告"]) assert.match(data, new RegExp(section));
  for (const action of ["SELECT_SESSION", "SUBMIT", "RETRY", "CONFIRM"]) assert.match(app, new RegExp(action));
  assert.match(app, /contactDraft/);
  assert.match(app, /失败后保留/);
  assert.match(app, /示例报告仅覆盖当前预约原型/);
  assert.doesNotMatch(app, /浏览器交互和视觉检查尚未执行/);
});

test("preview has responsive, keyboard-focus, and reduced-motion rules", async () => {
  const css = await read("preview/styles.css");
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /data-motion="reduced"/);
  assert.match(css, /@media \(max-width: 780px\)/);
  assert.match(css, /@media \(min-width: 1180px\)/);
  assert.match(css, /@container workbench \(max-width: 780px\)[\s\S]*?\.masthead-controls\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/);
});

test("preview is local-first and contains no external runtime assets", async () => {
  const files = await Promise.all(["preview/index.html", "preview/styles.css", "preview/app.mjs", "preview/data.mjs"].map(read));
  for (const file of files) {
    assert.doesNotMatch(file, /https?:\/\//);
    assert.doesNotMatch(file, /<script[^>]+src=["']\/\//);
  }
});
