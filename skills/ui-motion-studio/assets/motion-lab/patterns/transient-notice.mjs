import { demoFrame, button } from "../runtime/demo-base.mjs";
export function enqueueNotice(queue, notice) {
  return [...queue, { ...notice, returnTo: notice.origin }];
}
export function render(container) {
  const view = demoFrame(container, {
    label: "轻量通知",
    description: "连续点击保存，多条消息依次出现，键盘焦点留在原处。",
  });
  const tray = document.createElement("div");
  tray.className = "notice-tray";
  let queue = [],
    timer,
    count = 0;
  function show() {
    tray.replaceChildren();
    timer = null;
    if (!queue.length) return;
    const next = queue.shift();
    const notice = document.createElement("div");
    notice.className = "notice";
    notice.textContent = next.text;
    tray.append(notice);
    view.announce(next.text);
    timer = setTimeout(show, 1450);
  }
  const action = button("保存更改", () => {
    queue = enqueueNotice(queue, {
      origin: action,
      text: "第 " + ++count + " 次更改已保存",
    });
    if (!timer) show();
  });
  view.surface.append(action, tray);
  return () => clearTimeout(timer);
}
