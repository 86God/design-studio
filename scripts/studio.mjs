import { createWorkbench } from "../skills/ui-design-studio/workbench/server.mjs";
import { resolve } from "node:path";
import { once } from "node:events";

const args = process.argv.slice(2);
const option = (key, fallback) =>
  args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
const port = Number(option("--port", process.env.PORT || 4182));
const isolated = args.includes("--public");
const project =
  !isolated && args.includes("--project") ? resolve(option("--project")) : null;
const session = { isolated, project };
const app = createWorkbench({
  session,
  ...(isolated
    ? {
        dataRoot: (await import("node:fs")).mkdtempSync(
          resolve((await import("node:os")).tmpdir(), "studio-demo-"),
        ),
      }
    : {}),
});
if (project) {
  const info = app.register({ root: project });
  session.plan = {
    brief: info.brief || undefined,
    picks: app
      .context(project)
      .selected.map((c) => ({
        id: c.id,
        title: c.title.split(/[\n。]/)[0].slice(0, 70),
      })),
  };
}
const server = app.listen(port);
try {
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  console.log("Design Studio  " + base + "/showcase/");
  console.log("设计工作台  " + base + "/studio/");
  console.log(
    "原页与三个方向  " + base + "/studio/?example=travel&view=directions",
  );
  console.log("整套预览  " + base + "/studio/?example=travel");
  console.log("预约重构  " + base + "/studio/?example=booking");
  console.log(
    "设计展  " +
      base +
      "/   动效实验室  " +
      base +
      "/motion/   界面演练  " +
      base +
      "/preview/",
  );
} catch (error) {
  if (error.code !== "EADDRINUSE") throw error;
  console.error("端口被占用，请运行 npm start -- --port 0 自动选择空闲端口。");
  process.exitCode = 1;
}
