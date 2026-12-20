import { $, node, btn, copy, read, toast } from "./ui.mjs";
import {
  describeProject,
  restoreProject,
  pageOf,
  stateOf,
  travelPlan,
  bookingPlan,
  buildProject,
} from "./project.mjs";
import { colors } from "./model.mjs";

export function handoff({ prefs, current, load, ready }) {
  const storageKey =
    "design-studio:schemes:" +
    (prefs.isolated ? "demo-" + prefs.session : prefs.project || "local");
  function stored() {
    const rows = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(rows)) throw Error("无法读取已有方案，已保留原有记录。");
    return rows;
  }
  function restore(data) {
    try {
      load(restoreProject(data));
      $("library").close();
      toast("已打开整套方案");
    } catch (e) {
      toast("方案读取失败。请检查 JSON 版本和内容。");
    }
  }
  function savedList() {
    let rows;
    try {
      rows = stored();
    } catch {
      $("nSaved").textContent = "本机保存不可用";
      return;
    }
    $("nSaved").textContent = rows.length;
    for (const list of [$("saved"), $("savedList")])
      list.replaceChildren(...rows.map((o) => btn(o.label, () => restore(o))));
  }
  $("save").onclick = () => {
    if (!ready()) return;
    const project = current(),
      s = stateOf(project);
    const label =
      s.title +
      " · " +
      project.pages.length +
      " 页 / " +
      colors(s)[0] +
      " · " +
      new Date().toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      });
    try {
      const rows = stored();
      localStorage.setItem(
        storageKey,
        JSON.stringify([{ label, workspace: project }, ...rows]),
      );
      savedList();
      $("saves").open = true;
      toast("已保存整套方案到当前浏览器。");
    } catch {
      toast("未能保存，请通过确认方案导出 JSON。");
    }
  };
  $("openProject").onclick = () => $("library").showModal();
  $("pickJSON").onclick = $("loadJSON").onclick = () => $("jsonFile").click();
  $("jsonFile").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 4 * 1024 * 1024)
        throw Error("请使用不超过 4 MB 的方案。");
      restore(JSON.parse(await file.text()));
    } catch {
      toast("请使用 Design Studio 导出的有效方案文件。");
    }
  };
  document.querySelectorAll("[data-example]").forEach(
    (b) =>
      (b.onclick = () => {
        const v = b.dataset.example;
        load(
          buildProject(
            v === "travel"
              ? travelPlan()
              : v === "booking"
                ? bookingPlan()
                : {
                    title: "新页面",
                    brief: "输入页面需求，选择适合的布局。",
                    layout: "records",
                  },
          ),
          v === "blank" ? "single" : v === "travel" ? "overview" : "compare",
        );
        $("library").close();
        if (v === "blank") {
          $("brief").select();
          $("brief").focus();
        }
      }),
  );
  $("copy").onclick = () => {
    if (!ready()) return;
    const project = current();
    const selected =
      document.body.dataset.view === "overview"
        ? project
        : { ...project, pages: [pageOf(project)] };
    copy(describeProject(selected).prompt);
  };
  let proposal;
  $("done").onclick = () => {
    if (!ready()) return;
    proposal = describeProject(current());
    $("handoffTitle").textContent =
      "确认这套设计 · " + proposal.pages.length + " 页";
    $("spec").textContent = proposal.prompt;
    $("selectedPages").replaceChildren(
      ...proposal.pages.map((p, i) => {
        const row = node("div");
        const summary = p.choices.parts.map((v) => v.label).join(" · ");
        row.append(
          node(
            "b",
            String(i + 1).padStart(2, "0") +
              "　" +
              p.name +
              " / " +
              p.direction,
          ),
          node("small", summary),
        );
        return row;
      }),
    );
    $("result").textContent = "";
    $("message").textContent =
      (prefs.waiting
        ? "确认后将定稿返回启动工作台的进程。"
        : "定稿存到本机，复制实现指令后粘贴到项目对话。") +
      " 预览填写的临时数据与截图原件不会写入指令。";
    $("deliver").textContent = prefs.waiting
      ? "确认并回传方案"
      : "确认并复制给 AI";
    $("handoff").querySelector("details").open = true;
    $("handoff").showModal();
  };
  $("close").onclick = () => $("handoff").close();
  $("export").onclick = () => {
    const a = node("a");
    a.download = "design.json";
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(proposal, null, 2)], {
        type: "application/json",
      }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $("deliver").onclick = async () => {
    const b = $("deliver");
    b.disabled = true;
    try {
      const receipt = await read("/api/draft", {
        proposal,
        session: prefs.session,
        send: true,
      });
      if (receipt.delivered) {
        $("result").textContent =
          "已交给当前等待进程。临时服务已结束，定稿已保存。";
        return;
      }
      const msg =
        proposal.prompt +
        "\n" +
        (prefs.isolated
          ? "本方案由临时演示站生成。如需自定义区域的完整片段，请使用导出的 JSON。"
          : "请在同一资料目录下，从 ui-design-studio 执行 node scripts/draft.mjs --read " +
            receipt.id +
            " 读取本机定稿，逐页按 pages 中的选项和 shared 主题实现。");
      $("result").textContent = "已保存定稿　" + receipt.id;
      await copy(msg);
    } catch (e) {
      $("result").textContent = e.message;
    }
    b.disabled = false;
  };
  savedList();
}
