import { filterPatterns } from "./catalog-model.mjs";
import { fillSelect, renderCatalog } from "./catalog-view.mjs";
import { attachEnvironmentControls } from "./environment-controls.mjs";
import { renderEvidence } from "./evidence-view.mjs";
import { buildReviewRecord } from "./review-model.mjs";
import { localizePattern, localizeTerm } from "./localization.mjs";

const modules = {
  "press-feedback": () => import("./patterns/press-feedback.mjs"),
  "slide-confirm": () => import("./patterns/slide-confirm.mjs"),
  "velocity-snap": () => import("./patterns/velocity-snap.mjs"),
  "container-morph": () => import("./patterns/container-morph.mjs"),
  "shared-card": () => import("./patterns/shared-card.mjs"),
  "reorder-list": () => import("./patterns/reorder-list.mjs"),
  "continuous-tabs": () => import("./patterns/continuous-tabs.mjs"),
  "interactive-chart": () => import("./patterns/interactive-chart.mjs"),
  "transient-notice": () => import("./patterns/transient-notice.mjs"),
  "undo-timer": () => import("./patterns/undo-timer.mjs"),
  "agent-lifecycle": () => import("./patterns/agent-lifecycle.mjs"),
  "success-receipt": () => import("./patterns/success-receipt.mjs"),
};

for (const [key, scene, title, description] of window.StudioScenes.labs) {
  modules[key] = async () => ({
    render(stage) {
      stage.replaceChildren();
      const shell = document.createElement("div");
      shell.className = "experiment";
      shell.innerHTML =
        "<header><h3>" +
        title +
        '</h3><button class="demo-replay" type="button">▶ 演示动作</button></header><p>' +
        description +
        '</p><div class="playground"></div>';
      stage.append(shell);
      const replay = shell.querySelector(".demo-replay");
      const area = shell.querySelector(".playground");
      const create = () => window.StudioScenes.mount(area, scene, null, key);
      let view = create();
      const reset = () => {
        replay.textContent = "▶ 演示动作";
        replay.removeAttribute("data-playing");
      };
      replay.onclick = () => {
        view.destroy();
        view = create();
        if (replay.dataset.playing) return reset();
        replay.dataset.playing = "true";
        replay.textContent = "■ 停止演示";
        view.play(reset);
      };
      for (const event of ["pointerdown", "keydown"])
        area.addEventListener(event, reset, true);
      return () => view.destroy();
    },
  });
}
const patterns = (
  await fetch("./catalog/patterns.json").then((response) => response.json())
).map(localizePattern);
const list = document.querySelector("#catalog-list");
const count = document.querySelector("#result-count");
const stage = document.querySelector("#demo-stage");
const evidence = document.querySelector("#evidence");
const status = document.querySelector("#global-status");
const controls = {
  query: document.querySelector("#search"),
  component: document.querySelector("#component"),
  scenario: document.querySelector("#scenario"),
  minimumGrade: document.querySelector("#grade"),
};
fillSelect(
  controls.component,
  new Set(patterns.flatMap((item) => item.components)),
  localizeTerm,
);
fillSelect(
  controls.scenario,
  new Set(patterns.flatMap((item) => item.scenarios)),
  localizeTerm,
);
attachEnvironmentControls({ status });

if (location.pathname.startsWith("/motion/")) {
  const home = document.createElement("a");
  home.className = "lab-home";
  home.href = "/showcase/";
  home.textContent = "← Design Studio";
  document.querySelector(".eyebrow").replaceChildren(home);
}
const previewQuery = new URLSearchParams(location.search);
const requestedId = previewQuery.get("pattern") || "velocity-snap";
if (previewQuery.get("embed") === "1") document.body.dataset.embed = "true";
let selectedId =
  Object.hasOwn(modules, requestedId) &&
  patterns.some((pattern) => pattern.id === requestedId)
    ? requestedId
    : patterns[0].id;
let cleanup;
async function selectPattern(id) {
  selectedId = id;
  const pattern = patterns.find((item) => item.id === id);
  const module = await modules[id]();
  if (selectedId !== id) return;
  cleanup?.();
  cleanup = module.render(stage);
  const link = new URL(location.href);
  link.searchParams.set("pattern", id);
  history.replaceState(null, "", link);
  renderEvidence(evidence, pattern);
  for (const item of list.querySelectorAll(".pattern-item")) {
    item.dataset.selected = String(item.dataset.id === id);
    item.setAttribute("aria-pressed", item.dataset.selected);
  }
  if (!document.body.dataset.embed) {
    let bar = document.getElementById("trial-links");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "trial-links";
      document.getElementById("demo-stage").after(bar);
    }
    bar.replaceChildren();
    for (const [label, text] of [
      ["复制名称", pattern.name],
      [
        "复制指令",
        "$ui-motion-studio 在当前页面使用「" +
          pattern.name +
          "」 (" +
          id +
          ")。" +
          pattern.intent +
          "。先在设计工作台给我能操作的候选，选好再开发。",
      ],
    ]) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.onclick = async () => {
        try {
          await navigator.clipboard.writeText(text);
          b.textContent = "已复制";
          setTimeout(() => (b.textContent = label), 1500);
        } catch {
          prompt("请复制", text);
        }
      };
      bar.append(b);
    }
    if (location.pathname.startsWith("/motion/")) {
      const a = document.createElement("a");
      a.href = "/studio/?from=motion%3A" + encodeURIComponent(id);
      a.textContent = "拿去试稿 ↗";
      bar.append(a);
    }
  }
  status.textContent = `已载入：${pattern.name}`;
}

function updateCatalog() {
  const filtered = filterPatterns(patterns, {
    query: controls.query.value,
    component: controls.component.value,
    scenario: controls.scenario.value,
    minimumGrade: controls.minimumGrade.value,
  });
  count.textContent = `共 ${patterns.length} 项，当前显示 ${filtered.length} 项`;
  renderCatalog(list, filtered, selectedId, selectPattern);
}

for (const control of Object.values(controls))
  control.addEventListener("input", updateCatalog);
document.querySelector("#review-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const pattern = patterns.find((item) => item.id === selectedId);
  const record = buildReviewRecord({
    patternId: selectedId,
    decision: document.querySelector("#review-decision").value,
    notes: document.querySelector("#review-notes").value.trim(),
    evidenceGrade: pattern.evidence_grade,
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(record, null, 2) + "\n"], {
      type: "application/json",
    }),
  );
  link.download = `${selectedId}-review.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  status.textContent = `已导出“${pattern.name}”的评审记录`;
});
const updateViewport = () => {
  const width = innerWidth;
  document.querySelector("main").dataset.viewport =
    width < 600 ? "phone" : width < 1100 ? "tablet" : "desktop";
};
addEventListener("resize", updateViewport);
updateViewport();
updateCatalog();
await selectPattern(selectedId);
