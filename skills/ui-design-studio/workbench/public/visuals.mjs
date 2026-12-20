const marks = [
  "M10 82 47 17 62 44 57 53 47 36 23 82Z M34 82 70 27 96 82 71 82 76 72 82 72 69 47 47 82Z",
  "M82 77A39 39 0 1 1 61 12A34 34 0 0 0 82 77Z M58 53 Q70 50 73 35 Q76 50 88 53 Q76 56 73 71 Q70 56 58 53Z",
  "M12 20 46 32 46 87 12 75Z M54 32 88 12 88 67 54 87Z M62 37 80 26 80 36 62 47Z",
  "M4 54Q50 -10 96 54Q50 115 4 54Z M16 54Q50 7 84 54Q50 99 16 54Z M68 54A18 18 0 1 1 32 54A18 18 0 1 1 68 54Z M60 45A5 5 0 1 1 50 45A5 5 0 1 1 60 45Z",
  "M11 50A39 39 0 1 1 50 89L50 77A27 27 0 1 0 23 50V89H11ZM33 50A17 17 0 1 1 50 67V56A6 6 0 1 0 44 50V89H33Z",
  "M4 22 47 41 94 11 64 60 35 89 43 55Z M53 44 73 32 55 54Z",
];
const colors = [
  ["#e1e7ca", "#213e31"],
  ["#292446", "#f8c79c"],
  ["#ac4324", "#fff4cb"],
  ["#ffbe40", "#292311"],
  ["#204ab8", "#ffd3bb"],
  ["#eee9dc", "#c03425"],
];
export function visual(card, large = false) {
  const box = document.createElement("div");
  box.className = "artwork " + card.kind + " " + (large ? "large" : "");
  const i = card.art ?? 0;
  if (card.kind === "method") {
    box.classList.add(
      card.source.startsWith("UI Motion") ? "motion-note" : "design-note",
    );
    const b = document.createElement("strong");
    b.textContent = card.title;
    const small = document.createElement("small");
    small.textContent = card.section;
    box.append(small, b);
    return box;
  }
  box.classList.add("v" + i);
  if (card.kind === "logo") {
    box.innerHTML =
      '<svg viewBox="0 0 100 100" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="' +
      marks[i] +
      '"/></svg>';
  } else {
    const title = document.createElement("strong");
    title.textContent = card.title.split(" · ")[0];
    const caption = document.createElement("small");
    caption.textContent = [
      "LANDSCAPES",
      "暮春　四月",
      "INTO THE LIGHT",
      "JOURNAL　/　06",
      "山野书局",
      "WIND STUDIES",
    ][i];
    box.append(title, caption);
  }
  if (!large) return box;
  const section = document.createElement("section"),
    bar = document.createElement("div");
  bar.className = "inline art-bar";
  if (card.kind === "letter") {
    const input = document.createElement("input");
    input.value = box.querySelector("strong").textContent;
    input.maxLength = 8;
    input.setAttribute("aria-label", "试排文字");
    input.oninput = () =>
      (box.querySelector("strong").textContent = input.value);
    bar.append(input);
  }
  const options =
    card.kind === "logo"
      ? ["原色", "单色", "反白", "小尺寸"]
      : ["原色", "单色", "反白"];
  options.forEach((name, n) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "button button-secondary";
    b.textContent = name;
    b.onclick = () => {
      box.dataset.ink = n;
      bar
        .querySelectorAll("button")
        .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    };
    bar.append(b);
  });
  section.append(box, bar);
  return section;
}
export function usage(c) {
  const intent = {
    logo: "用于图标设计。保留主体特征与负形，先比较轮廓、单色和 32 像素缩略图。",
    letter: "用于中文标题与题字，检查留白、字距、末字和缩小辨识。",
    method: "读取对应方法原文并应用到当前需求。",
    video: "先查看可以访问的片段，区分画面观察和推断，只提取适用的设计规律。",
    reference: "查看来源，按页面任务选择可以复用的层级、材质与状态。",
  };
  return (
    "$ui-design-studio 请用「" +
    c.title +
    "」作为当前页面的参考（设计站 ID " +
    c.id +
    "）。" +
    (c.demoId
      ? "请用 $ui-motion-studio 的 " +
        c.demoId +
        " 处理对应控件，保留中断、撤销与减少动态效果。"
      : intent[c.kind] || "沿用它的构图、留白和配色层次。") +
    "保留我的内容与业务逻辑。先生成可操作初稿，让我挑选各部分，再按定稿实现。"
  );
}
