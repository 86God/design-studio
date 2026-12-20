#!/usr/bin/env node
import { createWorkbench } from "../workbench/server.mjs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { once } from "node:events";
import { homedir } from "node:os";
import { originals, preparePlan } from "../workbench/originals.mjs";
import { drafts } from "../workbench/drafts.mjs";

const args = process.argv.slice(2);
function option(flag) {
  const i = args.indexOf(flag);
  if (i < 0) return null;
  if (!args[i + 1] || args[i + 1].startsWith("--"))
    throw Error("缺少参数 " + flag);
  return args[i + 1];
}
if (option("--read")) {
  const doc = drafts(
    process.env.UI_DESIGN_STUDIO_HOME ||
      resolve(homedir(), ".codex/design-studio-public"),
  ).read(option("--read"));
  if (!doc) throw Error("定稿不存在。请检查本机资料目录。");
  console.log(JSON.stringify(doc, null, 2));
} else {
  const plan = option("--spec")
    ? JSON.parse(readFileSync(option("--spec"), "utf8"))
    : {};
  if (option("--brief")) plan.brief = option("--brief");
  const project = option("--project") ? resolve(option("--project")) : null;
  preparePlan(plan, {
    project,
    spec: option("--spec"),
    source: option("--source"),
    before: option("--before"),
    store: originals(
      process.env.UI_DESIGN_STUDIO_HOME ||
        resolve(homedir(), ".codex/design-studio-public"),
    ),
  });
  const session = { plan, project };
  const app = createWorkbench({ session });
  if (project) {
    const context = app.context(project);
    if (context?.selected.length) {
      plan.picks = [
        ...new Map(
          [
            ...(plan.picks || []),
            ...context.selected.map((c) => ({
              id: c.id,
              title: c.title.split(/[\n。]/)[0].slice(0, 70),
            })),
          ].map((c) => [c.id, c]),
        ).values(),
      ];
    }
  }
  const server = app.listen(Number(option("--port") || 0));
  if (args.includes("--wait"))
    session.onSelect = (doc) => {
      console.log("DESIGN_SELECTED " + JSON.stringify(doc));
      server.close();
      setTimeout(() => server.closeAllConnections(), 750).unref();
    };
  await once(server, "listening");
  console.log("http://127.0.0.1:" + server.address().port + "/studio/");
  if (session.onSelect)
    console.log("等待用户确认。确认后返回定稿数据并关闭临时服务。");
}
