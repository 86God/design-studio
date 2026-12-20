import test from "node:test";
import assert from "node:assert/strict";
import { startPreviewServer } from "../scripts/preview.mjs";

test("preview server exposes only preview and approved public examples", async (t) => {
  const server = await startPreviewServer({ host: "127.0.0.1", port: 0 });
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;

  const index = await fetch(`${base}/`);
  assert.equal(index.status, 200);
  assert.match(await index.text(), /界面设计工作台/);
  assert.equal((await fetch(`${base}/examples/booking/brief.json`)).status, 200);
  assert.equal((await fetch(`${base}/examples/booking/evidence.json`)).status, 200);
  assert.equal((await fetch(`${base}/scripts/ui-design.mjs`)).status, 404);
  assert.equal((await fetch(`${base}/%2e%2e/%2e%2e/.ssh/config`)).status, 404);
  assert.equal((await fetch(`${base}/private/reference.json`)).status, 404);
});

test("preview server binds loopback by default and sends defensive headers", async (t) => {
  const server = await startPreviewServer({ port: 0 });
  t.after(() => server.close());
  assert.equal(server.address().address, "127.0.0.1");
  const response = await fetch(`http://127.0.0.1:${server.address().port}/styles.css`);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.match(response.headers.get("content-type"), /text\/css/);
});
