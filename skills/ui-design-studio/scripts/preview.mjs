import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const skillRoot = resolve(fileURLToPath(new URL("../", import.meta.url)));
const previewRoot = resolve(skillRoot, "preview");
const exampleRoot = resolve(skillRoot, "examples", "booking");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

function inside(root, path) {
  return path === root || path.startsWith(root + sep);
}

function targetFor(urlValue) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(urlValue || "/", "http://preview.local").pathname);
  } catch {
    return null;
  }
  if (pathname === "/") return resolve(previewRoot, "index.html");
  if (pathname.startsWith("/examples/booking/")) {
    const path = resolve(exampleRoot, pathname.slice("/examples/booking/".length));
    return inside(exampleRoot, path) ? path : null;
  }
  const path = resolve(previewRoot, pathname.replace(/^\/+/, ""));
  return inside(previewRoot, path) ? path : null;
}

export async function startPreviewServer({ host = "127.0.0.1", port = 0 } = {}) {
  if (host !== "127.0.0.1" && host !== "::1" && host !== "localhost") throw new Error("Preview server is loopback-only");
  const server = createServer(async (request, response) => {
    const path = targetFor(request.url);
    if (!path) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }
    try {
      const content = await readFile(path);
      response.writeHead(200, {
        "content-type": MIME[extname(path)] || "application/octet-stream",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
      });
      response.end(content);
    } catch {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
    }
  });
  await new Promise((resolveReady, reject) => {
    server.once("error", reject);
    server.listen(port, host, resolveReady);
  });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const portIndex = args.indexOf("--port");
  const port = portIndex >= 0 ? Number(args[portIndex + 1]) : 4180;
  const server = await startPreviewServer({ port });
  console.log(`界面设计工作台: http://127.0.0.1:${server.address().port}`);
}

