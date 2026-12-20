import { demoFrame, button } from "../runtime/demo-base.mjs";
export function receiptTransition(state, eventId) {
  return eventId === state.lastEventId
    ? state
    : { lastEventId: eventId, playCount: state.playCount + 1 };
}
export function render(container) {
  const view = demoFrame(container, {
    label: "成功回执",
    description: "真正完成事件时只庆祝一次，随后恢复稳定状态。",
  });
  let event = 0;
  const seal = document.createElement("div");
  seal.className = "receipt-seal";
  seal.textContent = "✓";
  seal.setAttribute("aria-hidden", "true");
  const action = button("确认交付", () => {
    event += 1;
    seal.removeAttribute("data-play");
    void seal.offsetWidth;
    seal.dataset.play = String(event);
    view.announce(`第 ${event} 次交付已确认`);
  });
  view.surface.append(seal, action);
}
