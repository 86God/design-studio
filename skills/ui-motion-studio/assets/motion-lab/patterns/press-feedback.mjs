import { demoFrame, button } from "../runtime/demo-base.mjs";

export function pressTransition(state, event) {
  const transitions = {
    idle: { pointerdown: "pressed" },
    pressed: { leave: "armed-outside", release: "committed" },
    "armed-outside": { enter: "pressed", release: "cancelled" },
  };
  return transitions[state]?.[event] || state;
}

export function render(container) {
  const view = demoFrame(container, {
    label: "按压反馈",
    description: "接触按钮时立即确认输入；取消操作时，状态变化仍清晰可见。",
  });
  const control = button(
    "保存草稿",
    () => view.announce("草稿已保存"),
    "press-control",
  );
  control.addEventListener(
    "pointerdown",
    () => (control.dataset.state = "pressed"),
  );
  for (const event of ["pointerup", "pointercancel", "pointerleave"])
    control.addEventListener(event, () => (control.dataset.state = "idle"));
  view.surface.append(control);
}
