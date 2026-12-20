import { demoFrame } from "../runtime/demo-base.mjs";
export function nextTab(index, key, count) {
  if (key === "ArrowRight") return (index + 1) % count;
  if (key === "ArrowLeft") return (index - 1 + count) % count;
  return index;
}
export function render(container) {
  const view = demoFrame(container, {
    label: "连续标签切换",
    description: "选择状态在固定目标之间连续移动，不需要整页重新播放。",
  });
  const labels = ["信号", "系统", "历史记录"];
  const tablist = document.createElement("div");
  tablist.className = "tab-list";
  tablist.setAttribute("role", "tablist");
  let selected = 0;
  function paint() {
    tablist.style.setProperty("--target", selected * 100 + "%");
    [...tablist.children].forEach((tab, index) => {
      tab.setAttribute("aria-selected", String(index === selected));
      tab.tabIndex = index === selected ? 0 : -1;
    });
    view.announce(`已选择：${labels[selected]}`);
  }
  labels.forEach((label, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.role = "tab";
    tab.textContent = label;
    tab.addEventListener("click", () => {
      selected = index;
      paint();
    });
    tab.addEventListener("keydown", (event) => {
      const next = nextTab(selected, event.key, labels.length);
      if (next !== selected) {
        event.preventDefault();
        selected = next;
        paint();
        tablist.children[selected].focus();
      }
    });
    tablist.append(tab);
  });
  view.surface.append(tablist);
  paint();
}
