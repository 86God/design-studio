import { once } from "node:events";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const { templates } = read(join(root, "templates", "catalog.json"));
const [slug, mode, ...more] = process.argv.slice(2);

if (!slug || slug === "--list") {
  for (const item of templates) {
    console.log(item.title + "  ·  " + item.description + "\n    npm run template -- " + item.id);
  }
} else if (!/^[a-z][a-z0-9-]{0,39}$/.test(slug) ||
  templates.filter((x) => x.id === slug).length !== 1 ||
  (mode && mode !== "--wait") || more.length) {
  console.error("用 npm run template 查看模板。用 npm run template -- album [--wait] 试相册。");
  process.exitCode = 2;
} else {
  const home = join(root, "output", "practice", slug);
  process.env.UI_DESIGN_STUDIO_HOME = join(home, "design");
  process.env.UI_MOTION_STUDIO_HOME = join(home, "motion");
  const { createWorkbench } = await import("../skills/ui-design-studio/workbench/server.mjs");
  const { originals, preparePlan } = await import("../skills/ui-design-studio/workbench/originals.mjs");
  const dir = join(root, "templates", slug);
  const spec = join(dir, slug + ".json");
  const plan = read(spec);
  preparePlan(plan, { spec, project: null, before: join(dir, "before.jpg"),
    store: originals(process.env.UI_DESIGN_STUDIO_HOME) });
  const session = { plan, project: null };
  const server = createWorkbench({ session }).listen(0);
  if (mode === "--wait") session.onSelect = (doc) => {
    process.stdout.write("DESIGN_SELECTED " + JSON.stringify(doc) + "\n");
    server.close();
    setTimeout(() => server.closeAllConnections(), 750).unref();
  };
  await once(server, "listening");
  console.log("http://127.0.0.1:" + server.address().port + "/studio/?view=directions");
  console.log(session.onSelect ? "定稿后回传给当前进程。" : "点确认方案复制或导出。按 Ctrl+C 结束。");
}
