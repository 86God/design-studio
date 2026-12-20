import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import {
  releaseSpeed,
  snapDrag,
} from "../skills/ui-motion-studio/assets/motion-lab/patterns/velocity-snap.mjs";

test("velocity uses recent signed travel, stops at rest and is bounded", () => {
  const samples = [
    { x: 500, t: 1 },
    { x: 100, t: 160 },
    { x: 130, t: 200 },
  ];
  assert.equal(releaseSpeed(samples, 200), 750);
  assert.equal(releaseSpeed(samples, 280), 0);
  assert.equal(
    releaseSpeed(
      [
        { x: 100, t: 40 },
        { x: 90, t: 56 },
      ],
      56,
    ),
    -625,
  );
  assert.equal(
    releaseSpeed(
      [
        { x: 100, t: 40 },
        { x: 90, t: 40 },
      ],
      40,
    ),
    0,
  );
  const snap = (velocity) =>
    snapDrag({
      position: 130,
      velocity,
      min: 0,
      max: 200,
      points: [0, 100, 200],
    });
  assert.deepEqual([snap(0), snap(750), snap(-1500)], [100, 200, 0]);
});

test("empty profile, non-ASCII installation, no overwrites and working cross-skill routes", async (t) => {
  const profile = mkdtempSync(join(tmpdir(), "studio-"));
  const dir = join(profile, "安装 在这里");
  const install = () =>
    spawnSync(process.execPath, ["scripts/install.mjs", "--dir", dir], {
      encoding: "utf8",
    });
  assert.equal(install().status, 0);
  assert.equal(install().status, 1);
  for (const name of ["ui-design-studio", "ui-motion-studio"]) {
    const path = join(dir, name);
    assert.ok(existsSync(join(path, "third_party/finesse-ui.LICENSE.txt")));
    assert.ok(!existsSync(join(path, "references/plans")));
    assert.match(
      readFileSync(join(path, "SKILL.md"), "utf8"),
      new RegExp("name: " + name + "\\n"),
    );
  }
  const { createWorkbench } = await import(
    pathToFileURL(join(dir, "ui-design-studio/workbench/server.mjs"))
  );
  const dataRoot = join(profile, "empty"),
    app = createWorkbench({ dataRoot });
  const server = app.listen(0);
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const read = (path) => fetch(base + path);
  const cards = await (await read("/api/catalog")).json();
  const styles = cards.filter((c) => c.kind === "style");
  assert.equal(styles.length, 7);
  assert.equal(cards.filter((c) => c.kind === "motion").length, 23);
  assert.equal(cards.filter((c) => c.kind === "component").length, 7);
  for (const path of [
    "/",
    "/showcase/",
    "/showcase/studio.js",
    "/preview/",
    "/motion/",
    "/motion/catalog/patterns.json",
    ...["atlas.jpg", "studies.jpg", "scenes.css", "scenes.js"].map(
      (file) => "/motion/scenes/" + file,
    ),
    "/motion/patterns/velocity-snap.mjs",
    ...styles.flatMap((c) => [
      c.media[0].url,
      "/api/specimen/" + encodeURIComponent(c.id),
    ]),
  ]) {
    const response = await read(path);
    assert.equal(response.status, 200, path);
    // Fully consume large images so the loopback server can close on every platform.
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }
  assert.equal(
    (await read("/showcase/..%2Fworkbench%2Fstate.mjs")).status,
    404,
  );
  const project = app.register({ root: dir });
  app.select(project.id, styles[0].id, true);
  assert.equal(
    createWorkbench({ dataRoot }).context(dir).selected[0].id,
    styles[0].id,
  );
});
