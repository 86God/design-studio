import { restoreProject, describeProject } from "../studio/project.mjs";
import { join } from "node:path";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";

// A browser selection is data for the current agent. No shell or model is run here.
export function drafts(root, session) {
  const dir = join(root, "drafts");
  const sid = randomUUID();
  return {
    start() {
      return {
        session: sid,
        waiting: !!session?.onSelect,
        plan: session?.plan || null,
        project: session?.project || null,
      };
    },
    read(id) {
      if (!/^[0-9a-f-]{36}$/.test(id)) return null;
      const path = join(dir, id + ".json");
      return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
    },
    submit(body) {
      const { session: request, send } = body;
      let { proposal } = body;
      if (
        request !== sid ||
        !proposal ||
        typeof proposal.brief !== "string" ||
        !proposal.choices ||
        !proposal.state ||
        Buffer.byteLength(JSON.stringify(proposal)) > 4 * 1024 * 1024
      )
        throw Object.assign(new Error("草稿已失效或过大，请刷新后重试。"), {
          status: 400,
        });
      // Derive the receipt from the actual selected variants, even if the client sent a stale summary.
      if (proposal.workspace || proposal.version === 2) {
        try {
          proposal = describeProject(restoreProject(proposal));
        } catch {
          throw Object.assign(Error("定稿不完整，请检查页面和已选方向。"), {
            status: 400,
          });
        }
      }
      const id = randomUUID();
      const doc = {
        id,
        created: new Date().toISOString(),
        project: session?.project || null,
        proposal,
      };
      mkdirSync(dir, { recursive: true, mode: 0o700 });
      writeFileSync(join(dir, id + ".json"), JSON.stringify(doc, null, 2), {
        flag: "wx",
        mode: 0o600,
      });
      const delivered = !!(send && session?.onSelect);
      if (delivered) {
        const notify = session.onSelect;
        session.onSelect = null;
        notify(doc);
      }
      return { id, delivered };
    },
  };
}
