import { sections } from "./model.mjs";
import { $, all, node, btn, read, toast } from "./ui.mjs";
import {
  imageURL,
  inspectSource,
  evidenceLabels,
  maxSnapshot,
} from "./inspect.mjs";
import { stateOf, pageOf } from "./project.mjs";

function marks(source) {
  const box = node("div", "", "signals");
  for (const item of evidenceLabels(source)) box.append(node("span", item));
  return box;
}
function picture(image, zoom) {
  const img = node("img");
  img.alt = "原页截图";
  img.src = imageURL(image);
  img.onerror = () =>
    img.replaceWith(
      node("div", "这张截图不在当前资料目录，请重新选择。", "missing"),
    );
  const box = zoom
    ? btn("", zoom, undefined, "original-shot")
    : node("div", "", "shot-full");
  if (zoom) box.title = "查看完整截图";
  box.append(img);
  return box;
}
async function upload(file) {
  if (
    !file ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > maxSnapshot
  )
    throw Error("请选择不超过 8 MB 的 PNG、JPEG 或 WebP 截图。");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const ratio = Math.min(1, 3600 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
  canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const data = canvas.toDataURL("image/jpeg", 0.94).split(",")[1];
  return read("/api/original", { data });
}
export function originalTools(get, apply) {
  const input = (kind) => $(kind + "File").click();
  function show() {
    const p = pageOf(get()),
      panel = $("originDetail");
    panel.replaceChildren();
    if (p.sourceInfo) {
      panel.append(node("strong", p.sourceInfo.file), marks(p.sourceInfo));
      if (p.sourceInfo.sha256)
        panel.append(
          node("small", "SHA-256　" + p.sourceInfo.sha256.slice(0, 16) + "…"),
        );
      panel.append(
        btn("解绑源码", () => apply({ sourceInfo: null }), undefined, "unlink"),
      );
    }
    if (p.image)
      panel.append(
        picture(p.image),
        btn("解绑截图", () => apply({ image: null }), undefined, "unlink"),
      );
    if (!p.image && !p.sourceInfo)
      panel.append(node("p", "可选截图或页面文件，也可以直接粘贴截图。"));
    if (!$("originalInfo").open) $("originalInfo").showModal();
  }
  $("infoMore").onclick = show;
  all("[data-import]").forEach(
    (b) => (b.onclick = () => input(b.dataset.import)),
  );
  let generation = 0;
  async function attach(kind, file) {
    const start = get(),
      tick = ++generation;
    if (!file) return;
    try {
      if (kind === "source" && file.size > 800000)
        throw Error("请选择 800 KB 以内的页面源码。");
      const patch =
        kind === "source"
          ? { sourceInfo: inspectSource(file.name, await file.text()) }
          : { image: await upload(file) };
      if (tick !== generation || get() !== start) {
        toast("页面已切换，请在目标页重新选择文件。");
        return;
      }
      apply(patch);
      $("originalInfo").close();
      toast(
        kind === "source"
          ? "已识别源码线索，可补充需求后生成改稿。"
          : "已加入原页截图，仅保存在本机。",
      );
    } catch (e) {
      toast(e.message);
    }
  }
  for (const kind of ["shot", "source"])
    $(kind + "File").onchange = (e) => {
      attach(kind, e.target.files[0]);
      e.target.value = "";
    };
  document.addEventListener("paste", (e) => {
    if (
      $("evidence").hidden ||
      document.querySelector("dialog:not(#originalInfo)[open]")
    )
      return;
    const shot = Array.from(e.clipboardData.files).find((f) =>
      f.type.startsWith("image/"),
    );
    if (shot) {
      e.preventDefault();
      attach("shot", shot);
    }
  });
  $("original").ondragover = (e) => e.preventDefault();
  $("original").ondrop = (e) => {
    e.preventDefault();
    attach("shot", e.dataTransfer.files[0]);
  };
  return function render(p, showInfo, compare) {
    $("evidence").hidden = !showInfo;
    if ($("originalInfo").open) show();
    const names = $("evidenceFiles");
    names.replaceChildren();
    if (p.sourceInfo)
      names.append(btn(p.sourceInfo.file, show, undefined, "source-link"));
    if (p.image)
      names.append(
        btn(
          p.image.sample ? "内置原页截图" : "已接入本机截图",
          show,
          undefined,
          "source-link",
        ),
      );
    const original = $("original");
    if (!compare) {
      original.replaceChildren();
      return;
    }
    const label = p.image ? "原页截图" : p.sourceInfo ? "源码线索" : "原始页面";
    const line = node("div", "", "frame-tag");
    line.append(node("b", label), btn("查看材料 ↗", show));
    original.replaceChildren(line);
    if (p.image) original.append(picture(p.image, show));
    if (p.sourceInfo) {
      const source = node("div", "", "source-info");
      source.append(node("strong", p.sourceInfo.file), marks(p.sourceInfo));
      if (!p.image)
        source.append(
          node(
            "p",
            "以上是源码中的控件和文案线索。添加截图后，可对比原页外观。",
          ),
        );
      original.append(source);
    }
    if (!p.image) {
      const uploadBox = node("div", "", "upload-box");
      uploadBox.append(
        node("b", "放入原页截图"),
        node("p", "拖放、粘贴或选择文件"),
        btn("选择截图", () => input("shot"), undefined, "lift"),
      );
      if (!p.sourceInfo)
        uploadBox.append(btn("读取页面源码", () => input("source")));
      original.append(uploadBox);
    }
  };
}
export function board(select, chooseDirection, copyPart) {
  const frames = new Map();
  const scale = (entry) => {
    const { slot, frame } = entry,
      width = slot.clientWidth;
    if (!width || !frame.contentDocument?.getElementById("preview")) return;
    const ratio = width / 390;
    const height =
      frame.contentDocument.getElementById("preview").offsetHeight || 500;
    frame.style.height = height + "px";
    frame.style.transform = "scale(" + ratio + ")";
    slot.style.height = Math.ceil(height * ratio) + "px";
  };
  function remove(id) {
    const item = frames.get(id);
    item.observer.disconnect();
    item.wrap.remove();
    frames.delete(id);
  }
  function make(id, slotName) {
    const frame = node("iframe"),
      slot = node("div", "", "sheet-slot"),
      label = node("div", "", "sheet-label");
    const b = btn("", () => item.action(), false, "sheet-card");
    const wrap = node("div", "", "sheet-wrap"),
      parts = node("div", "", "sheet-parts");
    b.dataset.sheet = slotName;
    slot.append(frame);
    b.append(label, slot);
    frame.tabIndex = -1;
    frame.inert = true;
    frame.setAttribute("aria-hidden", "true");
    wrap.append(b, parts);
    const observer = new ResizeObserver(() => scale(item));
    const item = { frame, slot, b, label, observer, wrap, parts };
    frames.set(id, item);
    observer.observe(slot);
    frame.onload = () => {
      if (!frame.contentWindow.drawSheet) return;
      frame.contentWindow.drawSheet(item.state, structuredClone(item.memory));
      observer.observe(frame.contentDocument.getElementById("preview"));
      scale(item);
    };
    frame.src = "sheet.html";
    return item;
  }
  function drawChips(item, index, selected, current) {
    const structure = sections(item.state),
      base = sections(current);
    item.parts.replaceChildren();
    for (const [k, [name, opts]] of Object.entries(structure)) {
      const value = item.state[k];
      const canApply =
        base[k] &&
        Object.hasOwn(base[k][1], value) &&
        base[k][1][value][0] === opts[value][0] &&
        (!k.startsWith("block") ||
          current.blocks[Number(k.slice(5))].variants[Number(value)].html ===
            item.state.blocks[Number(k.slice(5))].variants[Number(value)].html);
      const b = btn(opts[value][0], () => copyPart(index, k));
      b.disabled = selected || !canApply || value === current[k];
      b.title = b.disabled
        ? canApply
          ? "当前方向已使用"
          : "此区域为独立实现，请切换整版查看"
        : "将" + name + "带到选中的方向";
      b.dataset.mix = k;
      item.parts.append(b);
    }
  }
  return (project, memories, mode) => {
    const directions = mode === "directions",
      active = pageOf(project),
      grid = $("overview");
    const cards = directions
      ? active.directions.map((d, i) => ({
          p: active,
          id: "d-" + d.id,
          pick: i,
        }))
      : mode === "overview"
        ? project.pages.map((p) => ({ p, id: "p-" + p.id, pick: p.pick }))
        : [];
    for (const id of frames.keys())
      if (!cards.some((c) => c.id === id)) remove(id);
    $("compareAll").hidden = !directions;
    const old = grid.querySelector(".first-frame");
    if (!directions || !active.image) old?.remove();
    if (directions) {
      const label =
        "ABCDE"[active.pick] + " · " + active.directions[active.pick].label;
      $("comparisonTitle").textContent = active.name + "　/　" + label;
      $("comparisonInfo").textContent =
        cards.length > 1
          ? "点击画面选用该方向。点击下方组件，把它换到当前选中的 " +
            "ABCDE"[active.pick] +
            " 方案。"
          : "当前只有一个方向。进入单页，点方向旁的 ＋ 复制出新方向。";
      if (active.image && old?.dataset.src !== imageURL(active.image)) {
        old?.remove();
        const wrap = node("div", "", "sheet-wrap first-frame");
        wrap.dataset.src = imageURL(active.image);
        const head = node("div", "", "sheet-label");
        head.append(node("b", "原始页面"), node("small", "查看截图 ↗"));
        wrap.append(
          head,
          picture(active.image, () => $("infoMore").click()),
        );
        grid.prepend(wrap);
      }
    }
    for (const [index, { p, id, pick }] of cards.entries()) {
      const item =
        frames.get(id) || make(id, directions ? String(index) : p.id);
      const selected = directions
        ? index === active.pick
        : p.id === project.activeId;
      item.action = directions
        ? () => chooseDirection(index)
        : () => select(p.id);
      item.state = stateOf(project, p, pick);
      item.memory = memories({ ...p, pick });
      item.b.setAttribute("aria-pressed", String(selected));
      const title = directions
        ? "ABCDE"[index] + "　" + p.directions[index].label
        : String(index + 1).padStart(2, "0") + "　" + p.name;
      item.b.setAttribute(
        "aria-label",
        (directions ? "选用 " : "编辑 ") + title,
      );
      item.frame.title = title;
      item.label.replaceChildren(
        node("b", title),
        node(
          "small",
          directions
            ? selected
              ? "✓ 当前"
              : "选用 ↗"
            : p.directions[pick].label + " ↗",
        ),
      );
      const childIndex = index + Number(directions && !!active.image);
      if (grid.children[childIndex] !== item.wrap)
        grid.insertBefore(item.wrap, grid.children[childIndex] || null);
      if (directions) drawChips(item, index, selected, stateOf(project));
      if (item.frame.contentWindow?.drawSheet) {
        item.frame.contentWindow.drawSheet(
          item.state,
          structuredClone(item.memory),
        );
        scale(item);
      }
    }
  };
}
