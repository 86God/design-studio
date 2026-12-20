import { demoFrame, button } from "../runtime/demo-base.mjs";

export const confirmSlide = (progress, threshold = 0.7) =>
  progress >= threshold ? "confirmed" : "idle";

export function render(container) {
  const view = demoFrame(container, {
    label: "滑动确认",
    description: "高风险操作需要明确意图，同时提供等效且易用的确认按钮。",
  });
  const range = document.createElement("input");
  range.type = "range";
  range.min = "0";
  range.max = "100";
  range.value = "0";
  range.setAttribute("aria-label", "滑动以确认归档");
  const action = button("确认归档", confirm);
  function confirm() {
    range.value = "100";
    view.announce("已确认归档");
  }
  range.addEventListener("change", () =>
    Number(range.value) >= 70 ? confirm() : (range.value = "0"),
  );
  view.surface.append(range, action);
}
