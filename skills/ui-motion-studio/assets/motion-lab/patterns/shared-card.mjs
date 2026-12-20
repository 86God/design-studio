import { demoFrame, button } from "../runtime/demo-base.mjs";
export function cardState(state, event) {
  if (event === "open") return { ...state, place: "detail" };
  if (event === "close") return { ...state, place: "grid" };
  return state;
}
export function render(container) {
  const view = demoFrame(container, {
    label: "卡片连续展开",
    description: "打开详情再返回时，用户能感知到它始终是同一张卡片。",
  });
  const card = document.createElement("article");
  card.className = "shared-card";
  card.dataset.open = "false";
  card.innerHTML =
    "<span>专注时段</span><strong>47 分钟</strong><p hidden>09:00 – 09:47<br>完成阅读与笔记整理</p>";
  const action = button("打开详情", () => {
    const open = card.dataset.open !== "true";
    card.dataset.open = String(open);
    card.querySelector("p").hidden = !open;
    action.setAttribute("aria-expanded", String(open));
    action.textContent = open ? "收起详情" : "打开详情";
    view.announce(open ? "详情已打开" : "已返回原卡片");
  });
  card.append(action);
  view.surface.append(card);
}
