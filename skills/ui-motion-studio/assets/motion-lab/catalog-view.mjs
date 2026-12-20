import { localizeGrade } from "./localization.mjs";

export function fillSelect(
  select,
  values,
  format = (value) => value.replaceAll("-", " "),
) {
  for (const value of [...values].sort()) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = format(value);
    select.append(option);
  }
}

export function renderCatalog(container, items, selectedId, selectPattern) {
  container.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent =
      "没有符合全部筛选条件的动效。请清空搜索内容或降低证据等级。";
    container.append(empty);
    return;
  }
  for (const item of items) {
    const control = document.createElement("button");
    control.type = "button";
    control.className = "pattern-item";
    control.dataset.testid = "pattern-item";
    control.dataset.id = item.id;
    control.setAttribute("aria-pressed", String(item.id === selectedId));
    control.dataset.selected = String(item.id === selectedId);
    control.innerHTML = `<span class="pattern-index">${String(items.indexOf(item) + 1).padStart(2, "0")}</span><span><strong>${item.name}</strong><small>${item.intent}</small></span><em>${localizeGrade(item.evidence_grade)}</em>`;
    control.addEventListener("click", async () => {
      await selectPattern(item.id);
      if (innerWidth < 1100)
        document.querySelector("#stage").scrollIntoView({ block: "nearest" });
    });
    container.append(control);
  }
}
