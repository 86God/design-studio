import { demoFrame, button } from "../runtime/demo-base.mjs";
export function morphState(state, event) {
  return event === "toggle" ? { ...state, expanded: !state.expanded } : state;
}
export function render(container) {
  const view = demoFrame(container, {
    label: "容器形态转换",
    description: "同一个语义容器在改变角色时，仍保持对象身份连续。",
  });
  const panel = document.createElement("div");
  panel.className = "morph-panel";
  panel.dataset.expanded = "false";
  const memo = document.createElement("textarea");
  memo.placeholder = "记下想法，试试收起后重新展开";
  memo.setAttribute("aria-label", "编辑笔记");
  memo.hidden = true;
  const action = button("展开编辑器", () => {
    const next = panel.dataset.expanded !== "true";
    panel.dataset.expanded = String(next);
    memo.hidden = !next;
    action.setAttribute("aria-expanded", String(next));
    action.textContent = next ? "收起编辑器" : "展开编辑器";
    view.announce(next ? "编辑器已展开" : "编辑器已收起");
  });
  panel.append(memo, action);
  view.surface.append(panel);
}
