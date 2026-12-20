import { demoFrame, button } from "../runtime/demo-base.mjs";
export function undoState(state, now) {
  return {
    ...state,
    remainingSeconds: Math.max(0, Math.ceil((state.expiresAt - now) / 1000)),
  };
}
export function render(container) {
  const view = demoFrame(container, {
    label: "限时撤销",
    description: "点击归档，随后有 8 秒可以撤销。计时结束后可以重新体验。",
  });
  const message = document.createElement("p");
  let expiresAt = 0,
    timer;
  const reset = (text) => {
    clearInterval(timer);
    expiresAt = 0;
    message.textContent = text;
    action.textContent = "模拟归档";
    view.announce(text);
  };
  function tick() {
    const { remainingSeconds } = undoState({ expiresAt }, Date.now());
    if (!remainingSeconds) return reset("已归档，撤销时间已过。");
    message.textContent = "可在 " + remainingSeconds + " 秒内撤销";
  }
  const action = button("模拟归档", () => {
    if (expiresAt) return Date.now() < expiresAt ? reset("已撤销归档") : tick();
    expiresAt = Date.now() + 8000;
    action.textContent = "撤销归档";
    view.announce("归档成功，8 秒内可以撤销");
    tick();
    timer = setInterval(tick, 100);
  });
  view.surface.append(message, action);
  return () => clearInterval(timer);
}
