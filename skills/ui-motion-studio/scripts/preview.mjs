import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const skillRoot = resolve(fileURLToPath(new URL("../", import.meta.url)));
const labRoot = resolve(skillRoot, "assets", "motion-lab");
const catalogRoot = resolve(skillRoot, "catalog");
const TYPES = { ".jpg": "image/jpeg", ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml" };

function inside(root, path) { return path === root || path.startsWith(root + sep); }
function targetFor(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  if (decoded === "/") return resolve(labRoot, "index.html");
  if (decoded.startsWith("/catalog/")) {
    const path = resolve(catalogRoot, decoded.slice("/catalog/".length));
    return inside(catalogRoot, path) ? path : null;
  }
  const path = resolve(labRoot, decoded.replace(/^\/+/, ""));
  return inside(labRoot, path) ? path : null;
}

export async function startPreviewServer({ host = "127.0.0.1", port = 0 } = {}) {
  if(!["127.0.0.1","localhost","::1"].includes(host))throw Error("Preview is loopback-only");
  const server = createServer(async (request, response) => {
    try {
      const path = targetFor(request.url || "/");
      if (!path) throw new Error("not found");
      const content = await readFile(path);
      response.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream", "cache-control": "no-store", "x-content-type-options": "nosniff" });
      response.end(content);
    } catch {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found");
    }
  });
  await new Promise((resolveReady, reject) => { server.once("error", reject); server.listen(port, host, resolveReady); });
  return server;
}

function parseArgs(argv) {
  const options = { host: "127.0.0.1", port: 0, check: argv.includes("--check") };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--port") options.port = Number(argv[index + 1]);
    if (argv[index] === "--host") options.host = argv[index + 1];
  }
  return options;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const options = parseArgs(process.argv.slice(2));
  const server = await startPreviewServer(options);
  const address = server.address();
  const url = `http://${address.address}:${address.port}`;
  console.log(`UI Motion Studio: ${url}`);
  if (options.check) {
    const response = await fetch(url);
    server.close();
    if (!response.ok) process.exitCode = 1;
  }
}
