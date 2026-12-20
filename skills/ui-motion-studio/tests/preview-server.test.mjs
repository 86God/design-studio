import test from "node:test";
import assert from "node:assert/strict";
import { startPreviewServer } from "../scripts/preview.mjs";

test("preview serves only the lab and public catalog", async (t) => {
  const server = await startPreviewServer({ host: "127.0.0.1", port: 0 });
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(`${base}/`)).status, 200);
  assert.equal((await fetch(`${base}/catalog/patterns.json`)).status, 200);
  assert.equal((await fetch(`${base}/../../.ssh/config`)).status, 404);
  assert.equal((await fetch(`${base}/scripts/preview.mjs`)).status, 404);
});
