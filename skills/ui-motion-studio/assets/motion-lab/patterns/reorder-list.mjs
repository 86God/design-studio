import { demoFrame, button } from "../runtime/demo-base.mjs";
export function moveItem(items, index, delta) {
  const target = Math.max(0, Math.min(items.length - 1, index + delta));
  const copy = [...items];
  copy.splice(target, 0, ...copy.splice(index, 1));
  return copy;
}
export function render(container) {
  const view = demoFrame(container, {
    label: "列表重排",
    description: "移动任务时，跟随同一行的当前位置。连续操作也能改变方向。",
  });
  const list = document.createElement("ol");
  list.className = "reorder-list";
  const rows = ["调研", "原型", "验证"].map((name) => {
    const li = document.createElement("li");
    li.append(name);
    for (const delta of [-1, 1]) {
      const label = delta === 1 ? "下移" : "上移";
      const b = button(label, () => move(li, delta, b), "mini-button");
      b.setAttribute("aria-label", name + label);
      li.append(b);
    }
    return li;
  });
  function paint() {
    rows.forEach((li, i) => {
      li.children[0].setAttribute("aria-disabled", i === 0);
      li.children[1].setAttribute("aria-disabled", i === rows.length - 1);
    });
  }
  function move(li, delta, control) {
    if (control.getAttribute("aria-disabled") === "true") return;
    const prev = new Map(
      rows.map((row) => [row, row.getBoundingClientRect().top]),
    );
    rows.splice(0, rows.length, ...moveItem(rows, rows.indexOf(li), delta));
    list.append(...rows);
    paint();
    control.focus({ preventScroll: true });
    for (const row of rows) {
      row.style.transition = "none";
      row.style.transform = "none";
    }
    const offsets = rows.map(
      (row) => prev.get(row) - row.getBoundingClientRect().top,
    );
    rows.forEach(
      (row, i) => (row.style.transform = "translateY(" + offsets[i] + "px)"),
    );
    void list.offsetWidth;
    for (const row of rows) {
      row.style.removeProperty("transition");
      row.style.transform = "none";
    }
    view.announce(
      li.firstChild.textContent + " 已移至第 " + (rows.indexOf(li) + 1) + " 位",
    );
  }
  list.append(...rows);
  paint();
  view.surface.append(list);
}
