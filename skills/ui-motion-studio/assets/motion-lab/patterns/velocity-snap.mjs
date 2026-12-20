import { nearestSnap } from "../runtime/motion-tokens.mjs";
import { clamp } from "../runtime/gesture-utils.mjs";
import { demoFrame } from "../runtime/demo-base.mjs";

// px/s, measured at release. The 120 ms projection belongs to this demo.
export function snapDrag({ position, velocity, min, max, points }) {
  return nearestSnap(clamp(position + velocity * 0.12, min, max), points);
}
export function releaseSpeed(samples, now) {
  const last = samples.at(-1);
  if (!last || now - last.t > 75) return 0;
  const first = samples.find((sample) => last.t - sample.t <= 70);
  const dt = last.t - first.t;
  return dt < 5 ? 0 : clamp(((last.x - first.x) * 1000) / dt, -1800, 1800);
}
export function render(container) {
  const view = demoFrame(container, {
    label: "速度吸附",
    description:
      "把滑块推到同一刻度，试试停住再松开和快速甩出。方向键逐格移动，Esc 取消。",
  });
  const rail = document.createElement("div");
  rail.className = "snap-rail";
  rail.innerHTML =
    '<i></i><i></i><i></i><button class="snap-knob" type="button" role="slider" aria-label="停靠位置" aria-valuemin="1" aria-valuemax="3">拖动</button>';
  view.surface.append(rail);
  const knob = rail.querySelector("button");
  let index = 1,
    drag = null;
  const width = () => rail.clientWidth - knob.offsetWidth;
  const place = (x) => knob.style.setProperty("--snap", x + "px");
  function settle(i, speed = 0) {
    index = clamp(i, 0, 2);
    drag = null;
    knob.style.removeProperty("transition");
    place((width() * index) / 2);
    knob.setAttribute("aria-valuenow", String(index + 1));
    view.announce(
      "位置 " + (index + 1) + " / 3　松手速度 " + Math.round(speed) + " px/s",
    );
  }
  knob.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return;
    const x =
      knob.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    drag = {
      id: e.pointerId,
      start: e.clientX,
      offset: x,
      x,
      samples: [{ t: e.timeStamp, x }],
    };
    knob.setPointerCapture(e.pointerId);
    knob.style.transition = "none";
    place(x);
  };
  knob.onpointermove = (e) => {
    if (e.pointerId !== drag?.id) return;
    drag.x = clamp(drag.offset + e.clientX - drag.start, 0, width());
    drag.samples.push({ x: drag.x, t: e.timeStamp });
    if (drag.samples.length > 28) drag.samples.shift();
    place(drag.x);
  };
  knob.onpointerup = (e) => {
    if (e.pointerId !== drag?.id) return;
    const speed = releaseSpeed(drag.samples, e.timeStamp);
    const max = width(),
      points = [0, max / 2, max];
    settle(
      points.indexOf(
        snapDrag({ position: drag.x, velocity: speed, min: 0, max, points }),
      ),
      speed,
    );
  };
  knob.onlostpointercapture = knob.onpointercancel = (e) => {
    if (e.pointerId === drag?.id) settle(index);
  };
  knob.onkeydown = (e) => {
    const keys = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowDown: index - 1,
      Home: 0,
      End: 2,
      Escape: index,
    };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      settle(keys[e.key]);
    }
  };
  const observer = new ResizeObserver(() => {
    if (!drag) place((width() * index) / 2);
  });
  observer.observe(rail);
  settle(index);
  return () => observer.disconnect();
}
