import { scenes } from "./model.mjs";
export function el(tag, text = "", cls = "") {
  const x = document.createElement(tag);
  x.className = cls;
  x.textContent = text;
  return x;
}
export function button(label, fn, cls = "") {
  const x = el("button", label, cls);
  x.type = "button";
  x.onclick = fn;
  return x;
}
export const reduced = () =>
  document.body.classList.contains("reduce") ||
  matchMedia("(prefers-reduced-motion:reduce)").matches;
export function renderMenu(root, s, current, choose) {
  root.dispose?.();
  const choices = s.collections;
  root.replaceChildren();
  if (s.menu === "native") {
    const select = el("select");
    select.setAttribute("aria-label", "筛选内容");
    choices.forEach((v, i) =>
      select.add(new Option(v, i, false, current === i)),
    );
    select.onchange = () => choose(select.selectedIndex);
    root.append(select);
    return;
  }
  function options(cls) {
    const box = el("div", "", cls);
    choices.forEach((v, i) => {
      const b = button(
        v,
        () => {
          close();
          choose(i);
          root
            .querySelector(".trigger, [aria-pressed=true]")
            ?.focus({ preventScroll: true });
        },
        cls === "segments" ? "pill" : "",
      );
      if (i === current && cls !== "segments") b.append(" ✓");
      b.setAttribute("aria-pressed", String(i === current));
      box.append(b);
    });
    return box;
  }
  let pop = null;
  root.dispose = close;
  function close() {
    pop?.remove();
    pop = null;
    root.firstChild?.setAttribute("aria-expanded", "false");
    document.removeEventListener("pointerdown", outside);
    document.removeEventListener("keydown", escape);
  }
  const outside = (e) => {
    if (!root.contains(e.target)) close();
  };
  const escape = (e) => {
    if (e.key === "Escape") {
      close();
      root.firstChild?.focus();
    }
  };
  if (s.menu === "segments") {
    root.append(options("segments"));
    return;
  }
  const toggle = button(
    choices[current],
    () => {
      if (pop) return close();
      const list = options("options");
      if (s.menu === "sheet") {
        pop = el("div", "", "sheet");
        pop.append(list);
        pop.onclick = (e) => {
          if (e.target === pop) close();
        };
      } else pop = list;
      root.append(pop);
      toggle.setAttribute("aria-expanded", "true");
      document.addEventListener("pointerdown", outside);
      document.addEventListener("keydown", escape);
      list.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
    },
    "trigger",
  );
  toggle.setAttribute("aria-expanded", "false");
  toggle.append(el("span", "⌄"));
  root.append(toggle);
}
export function image(id) {
  return el("span", "", "tile t" + id);
}
export function show(id, title) {
  const dlg = document.querySelector("#photo");
  const box = dlg.querySelector("div");
  box.className = "field";
  box.replaceChildren(image(id), el("strong", title));
  dlg.showModal();
  if (!reduced())
    box.animate(
      [
        { opacity: 0.5, transform: "scale(.91)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      300,
    );
  dlg.onclick = () => dlg.close();
}
export function renderBody(root, s, collection, memory = {}) {
  if (s.layout === "custom") return;
  if (s.layout === "lab") {
    const frame = document.createElement("iframe");
    frame.title = s.refTitle;
    frame.src = "/motion/?embed=1&pattern=" + encodeURIComponent(s.demoId);
    frame.className = "lab";
    root.append(frame);
    return;
  }
  const scene = scenes.indexOf(s.layout);
  const images =
    s.basedOn === "meals"
      ? [2, 3, 6, 2]
      : s.basedOn === "portrait"
        ? [4, 0, 1, 5]
        : [0, 1, 5, 7];
  const related = {
    training: ["骑行 18 分钟", "慢跑 12 分钟", "步行 8 分钟", "拉伸 3 分钟"],
    meals: ["牛油果吐司", "莓果酸奶", "煎鲑鱼饭", "今日早餐"],
    portrait: ["逆光人像", "山野来信", "沿海公路", "樱花小径"],
  }[s.basedOn];
  const items = (related || s.items).map((name, i) => ({
    name,
    img: images[i % 4],
  }));
  if (scene >= 0) {
    const photos = Array.from(
      { length: 4 },
      (_, i) => items[(collection + i) % items.length],
    );
    const v = window.StudioScenes.mount(
      root,
      scene,
      null,
      s.focusMotion || "",
      { photos, start: collection, memory },
    );

    return v;
  }
  const zone = el("div", "", "field alt " + s.layout);
  root.append(zone);
  let pos = (memory.position || 0) % items.length;
  const pick = (n) => items[(n + collection + items.length) % items.length];
  function tile(i) {
    const item = pick(i),
      b = button("", () => show(item.img, item.name), "sample");
    b.setAttribute("aria-label", item.name);
    b.append(image(item.img), el("strong", item.name));
    return b;
  }
  if (s.layout === "grid") {
    items.forEach((_, i) => zone.append(tile(i)));
    return {
      play(done) {
        if (!reduced())
          Array.from(zone.children).forEach((n, i) =>
            n.animate(
              [
                { opacity: 0, transform: "translateY(12px)" },
                { opacity: 1, transform: "none" },
              ],
              { duration: 300, delay: i * 70, fill: "backwards" },
            ),
          );
        done();
      },
    };
  }
  if (s.layout === "list") {
    items.forEach((_, i) => {
      const entry = pick(i),
        box = el("details"),
        summary = el("summary");
      summary.append(image(entry.img), el("b", entry.name), el("span", "＋"));
      const action = button(
        "选择",
        () => {
          action.textContent =
            action.textContent === "选择" ? "已选 ✓" : "选择";
        },
        "pill",
      );
      box.append(
        summary,
        el("span", s.collections[collection] + "　/　0" + (i + 1)),
        action,
      );
      zone.append(box);
    });
    return {
      play(done) {
        zone.firstChild.open = true;
        done();
      },
    };
  }
  const stage = el("div", "", "stage"),
    rail = el("div", "", "rail");
  zone.append(stage, rail);
  let busy = false;
  function draw() {
    stage.replaceChildren();
    rail.replaceChildren();
    const idx = pos;
    if (s.layout === "stack")
      for (let j = 2; j >= 1; j--) {
        const under = tile(pos + j);
        under.inert = true;
        under.style.transform = "rotate(" + (j === 2 ? -8 : 6) + "deg)";
        stage.append(under);
      }
    const top = tile(pos);
    stage.append(top);
    const prev = button("‹", () => move(-1), "prev");
    prev.setAttribute("aria-label", "上一张");
    rail.append(prev);
    for (let i = 0; i < items.length; i++) {
      const b = button("", () => jump(i));
      b.append(image(pick(i).img));
      b.setAttribute("aria-label", pick(i).name);
      b.setAttribute("aria-pressed", String(i === idx));
      rail.append(b);
    }
    const next = button("›", () => move(1), "next");
    next.setAttribute("aria-label", "下一张");
    rail.append(next);
    let start = null,
      dx = 0;
    top.onpointerdown = (e) => {
      if (busy || !e.isPrimary) return;
      dx = 0;
      start = e.clientX;
      top.setPointerCapture(e.pointerId);
    };
    top.onpointermove = (e) => {
      if (start == null) return;
      dx = e.clientX - start;
      if (!reduced())
        top.style.transform =
          "translateX(" +
          dx +
          "px) rotate(" +
          (s.layout === "stack" ? dx / 18 : 0) +
          "deg)";
    };
    top.onclick = () => {
      if (!busy && Math.abs(dx) < 6) show(pick(pos).img, pick(pos).name);
    };
    top.onpointerup = () => {
      if (start == null) return;
      start = null;
      if (Math.abs(dx) > 46) move(dx < 0 ? 1 : -1);
      else reset();
    };
    top.onpointercancel = top.onlostpointercapture = () => {
      if (start != null) {
        start = null;
        reset();
      }
    };
    function reset() {
      if (!reduced())
        top.animate(
          [{ transform: top.style.transform || "none" }, { transform: "none" }],
          220,
        );
      top.style.transform = "";
    }
  }
  function jump(i) {
    if (!busy && i !== pos) move(i - pos);
  }
  function move(delta) {
    if (busy) return;
    busy = true;
    const top = stage.lastChild;
    const finish = () => {
      pos = (pos + delta + items.length) % items.length;
      memory.position = pos;
      busy = false;
      draw();
    };
    if (reduced()) return finish();
    const way = -Math.sign(delta);
    top.animate(
      [
        { transform: top.style.transform || "none", opacity: 1 },
        {
          transform:
            "translateX(" +
            way * 97 +
            "%) rotate(" +
            (s.layout === "stack" ? way * 11 : 0) +
            "deg)",
          opacity: 0,
        },
      ],
      { duration: 335, easing: "cubic-bezier(.23,.57,.25,1)" },
    ).onfinish = finish;
  }
  draw();
  return {
    play(done) {
      move(1);
      done();
    },
  };
}
export function renderAction(root, s, m = {}) {
  root.dispose?.();
  let selected = !!m.saved;
  function commit() {
    m.saved = selected = !selected;
    btn.setAttribute("aria-pressed", String(selected));
    btn.textContent = selected ? "✓ 已收藏" : label;
    if (s.action === "pulse" && !reduced())
      btn.animate([{ scale: 1 }, { scale: 1.11 }, { scale: 1 }], 350);
  }
  const label = s.action === "hold" ? "按住收藏" : "♡　收藏";
  const btn = button(label, (e) => {
    if (!e.detail || s.action !== "hold") commit();
  });
  btn.setAttribute("aria-pressed", String(selected));
  if (selected) btn.textContent = "✓ 已收藏";
  if (s.action === "hold") {
    let timer;
    const cancel = () => {
      clearTimeout(timer);
      btn.classList.remove("holding");
    };
    root.dispose = cancel;
    btn.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      cancel();
      btn.classList.add("holding");
      timer = setTimeout(() => {
        cancel();
        commit();
      }, 900);
    };
    btn.onpointercancel = btn.onpointerup = btn.onpointerleave = cancel;
  }
  root.replaceChildren(
    el(
      "small",
      s.mode === "redesign" ? "REVISION　 /　 01" : "COLLECTION　 /　 01",
    ),
    btn,
  );
}
export function renderBlocks(root, s, part) {
  const [tone, fg, accent] = ["--tone", "--text", "--accent"].map((k) =>
    document.getElementById("preview").style.getPropertyValue(k),
  );
  const theme = [tone, fg, accent].every((v) => /^#[0-9a-f]{6}$/i.test(v))
    ? ":root{--surface:" + tone + ";--ink:" + fg + ";--accent:" + accent + "}"
    : "";

  if (part === "all") root.replaceChildren();
  for (const [i, block] of s.blocks.entries()) {
    if (part !== "all" && part !== "palette" && part !== "block" + i) continue;
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "");
    frame.title = block.title;
    frame.dataset.part = "block" + i;
    frame.height = Math.min(520, Math.max(60, Number(block.height) || 114));
    // Build a local presentation fragment, keeping interactive native controls.
    const template = document.createElement("template");
    template.innerHTML = block.variants[Number(s["block" + i])].html;
    for (const e of template.content.querySelectorAll("*")) {
      if (
        !/^(STYLE|DIV|P|SPAN|B|I|SMALL|STRONG|EM|BR|SUMMARY|DETAILS|H[1-6]|LABEL|INPUT|SELECT|OPTION|BUTTON|ARTICLE|SECTION|HEADER|FOOTER|UL|LI|OL|TIME|PROGRESS|OUTPUT|TEXTAREA|HR)$/.test(
          e.tagName,
        )
      ) {
        e.remove();
        continue;
      }
      for (const a of [...e.attributes])
        if (
          !/^(id|class|style|checked|name|open|type|for|value|placeholder|aria-label|selected|min|max|step|disabled)$/.test(
            a.name,
          )
        )
          e.removeAttribute(a.name);
    }

    frame.srcdoc =
      "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\"><style>" +
      theme +
      "body{font:15px/1.65 " +
      (s.type === "serif" ? "serif" : "system-ui") +
      ";background:var(--surface,#f9f8f0);color:var(--ink,#20332a);padding:" +
      (s.density === "compact"
        ? "9px"
        : s.density === "roomy"
          ? "18px"
          : "14px") +
      ";margin:0}summary{cursor:pointer}input{accent-color:var(--accent)}:root{--radius:" +
      (s.radius === "square" ? "3px" : s.radius === "round" ? "22px" : "12px") +
      "}</style>" +
      template.innerHTML +
      (reduced()
        ? "<style>*{animation:none!important;transition:none!important}</style>"
        : "");
    if (part === "all") root.append(frame);
    else root.children[i].replaceWith(frame);
  }
}
