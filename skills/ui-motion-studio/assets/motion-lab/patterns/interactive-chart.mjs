import { demoFrame, button } from "../runtime/demo-base.mjs";
export function chartSummary(values) {
  return `最低值 ${Math.min(...values)}，最高值 ${Math.max(...values)}，最新值 ${values.at(-1)}`;
}
export function render(container) {
  const series = [
    [22, 38, 31, 52, 46, 68],
    [34, 28, 49, 43, 61, 57],
  ];
  let selected = 0;
  const view = demoFrame(container, {
    label: "交互式图表",
    description: "过渡动画可以关闭，数值与趋势仍然以文字清楚呈现。",
  });
  const figure = document.createElement("figure");
  figure.className = "chart";
  function paint() {
    const values = series[selected];
    figure.innerHTML = `<svg viewBox="0 0 320 120" role="img" aria-label="${chartSummary(values)}"><polyline points="${values.map((v, i) => [i * 64, 120 - v * 1.5].join(",")).join(" ")}"/></svg><figcaption>${chartSummary(values)}。趋势：${selected ? "波动" : "上升"}。</figcaption>`;
  }
  const action = button("对比时间段", () => {
    selected = selected ? 0 : 1;
    paint();
    view.announce(`当前显示：${selected ? "对比" : "当前"}时间段`);
  });
  paint();
  view.surface.append(figure, action);
}
