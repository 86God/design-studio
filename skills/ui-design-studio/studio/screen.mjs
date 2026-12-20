import { visual } from "/visuals.mjs";
import {
  renderBody,
  renderMenu,
  renderAction,
  renderBlocks,
  el,
} from "./widgets.mjs";
import { renderSample } from "./samples.mjs";
import { typeOfLayout } from "./patterns.mjs";
import { colors, sections } from "./model.mjs";

const $ = (id) => document.getElementById(id);
export function paintTheme(s) {
  const [, surface, ink, accent] = colors(s);
  const target = $("preview");
  for (const [prop, val] of Object.entries({
    tone: surface,
    text: ink,
    accent,
    "accent-ink": colors({ palette: "custom", color: accent })[2],
  }))
    target.style.setProperty("--" + prop, val);
  for (const prop of ["type", "radius", "density"])
    target.dataset[prop] = s[prop] || "";
}
export function screen() {
  let view = null,
    current = null,
    memory = null;
  const menu = () => {
    if (!sections(current).menu) {
      $("chooser").dispose?.();
      $("chooser").replaceChildren();
      return;
    }
    renderMenu($("chooser"), current, memory.collection, select);
  };
  const select = (index) => {
    memory.collection = index;
    menu();
    body();
  };
  function body() {
    view?.destroy?.();
    view = null;
    const root = $("content");
    root.replaceChildren();
    const s = current;
    if (s.layout === "art")
      root.append(
        visual({ kind: s.artKind, title: s.refTitle, art: s.art }, true),
      );
    else if (
      ["story", "booking", "capture", "settings", "records", "form"].includes(
        typeOfLayout(s.layout),
      )
    )
      view = renderSample(root, s, memory, select);
    else {
      memory.scenes ??= {};
      const cache = (memory.scenes[memory.collection] ??= {});
      view = renderBody(root, s, memory.collection, cache);
    }
  }
  function render(s, m, which = "all") {
    memory = m;
    current = s;
    if (!Number.isInteger(m.collection) || m.collection >= s.collections.length)
      m.collection = 0;
    const all = sections(s);
    paintTheme(s);
    for (const id of ["panel", "content"]) $(id).hidden = s.layout === "custom";
    $("chooser").hidden = !all.menu;
    $("foot").hidden = !all.action;
    if (which === "all" || which === "heading") {
      $("hero").className = s.heading;
      $("hero").replaceChildren(
        el(
          "small",
          s.heading === "vertical"
            ? "VOL. 01"
            : s.eyebrow ||
                (s.basedOn === "book"
                  ? "FIELD NOTES　 /　 VOL. 01"
                  : "STUDIO　 /　 01"),
        ),
        el("b", s.title),
      );
    }
    if (which === "all" || which === "menu") menu();
    if (["all", "layout", "input", "result"].includes(which)) body();
    if (which === "all" || which === "theme" || which.startsWith("block"))
      renderBlocks($("custom"), s, which === "theme" ? "palette" : which);
    if (which === "all" || which === "action") {
      if (all.action) renderAction($("foot"), s, memory);
      else {
        $("foot").dispose?.();
        $("foot").replaceChildren();
      }
    }
    return view;
  }
  return {
    render,
    play(done) {
      body();
      if (view?.play) view.play(done);
      else done();
    },
    pause() {
      view?.pause?.();
    },
    stop() {
      body();
    },
    destroy() {
      view?.destroy?.();
      $("chooser").dispose?.();
      $("foot").dispose?.();
    },
  };
}
