import { screen } from "./screen.mjs";
const scene = screen();
let painted = null;
window.drawSheet = (s, m) => {
  const key = JSON.stringify([
    s.layout,
    s.heading,
    s.menu,
    s.input,
    s.result,
    s.action,
    s.title,
    s.blocks,
    s.items,
    s.collections,
    s.reference,
    s.blocks.map((_, i) => s["block" + i]),
    m,
  ]);
  scene.render(s, m, painted === key ? "theme" : "all");
  painted = key;
};
addEventListener("pagehide", () => scene.destroy());
