const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const before = $("#before"),
  after = $("#after");
const titles = ["暮色入湖", "远山初雪", "松间来信"];
const notes = ["日落时分 · 湖畔", "清晨六点 · 山谷", "午后两点 · 松林"];
const prints = titles.map((_, i) => landscape(i));
const icons = {
  prev: "M19 12H5m7-7-7 7 7 7",
  next: "M5 12h14m-7-7 7 7-7 7",
  star: "M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z",
  play: "M7 4V20L20 12Z",
  pause: "M8 5V19M16 5V19",
};
const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="' +
  (name === "play" ? "currentColor" : "none") +
  '" stroke="currentColor" stroke-width="' +
  (name === "pause" ? 3 : 1.6) +
  '" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  icons[name] +
  '"/></svg>';
const control = (key, label) =>
  '<button class="round ' +
  key +
  '" aria-label="' +
  label +
  '">' +
  icon(key) +
  "</button>";
const pad = (n) => String(n).padStart(2, "0");
const instructions = [
  [
    "先看画，再读标题",
    "左右拖动画面，松手前试着停一下或快速甩动。右上角可以收藏当前画作。",
    "设计一套三幅风景画的网页画册，保留画名、地点、序号、收藏与上一幅和下一幅。图片铺满舞台，文字避开主景，控制区固定在底部。横拖时画随手走，反向拖动能撤销，切换途中可重新接管，纵向滚动留给页面。提供等效按钮。",
  ],
  [
    "让动效跟着声音走",
    "点击播放，再暂停。唱片会停在当前角度，继续播放时从原处转动。声音由本机合成。",
    "为三首合成乐曲设计播放器。唱片居中，曲目与播放键组成第二层。只有在实际播放时旋转，暂停保留角度，切歌同步封面、曲名、声音，退出停止。减少动态效果时保留播放文字或图标。",
  ],
  [
    "一眼找出骑得最远的一天",
    "点击任意一天，查看里程。切换周次时只更新数值和柱高，刻度保持一致。",
    "设计骑行周报。两周使用相同的纵轴范围。选择一天时只突出对应数据，切换周次保留星期。要能通过键盘找到每一天并读到数值，不用颜色单独表示选中。",
  ],
];
let reduced = false,
  active = 0;
const system = matchMedia("(prefers-reduced-motion: reduce)");
function syncMotion() {
  const off = system.matches || reduced;
  document.body.classList.toggle("reduce", off);
  $("#motion").setAttribute("aria-pressed", off);
  $("#motion").disabled = system.matches;
  if (off)
    document.getAnimations().forEach((a) => {
      if (a === disc) a.pause();
      else a.finish();
    });
  if (!off && playing) disc?.play();
}
$("#motion").onclick = () => {
  reduced = !reduced;
  syncMotion();
};
system.addEventListener("change", syncMotion);
const still = () => document.body.classList.contains("reduce");
if (
  location.protocol === "file:" ||
  location.pathname.includes("/skills/ui-design-studio/showcase/")
)
  $("nav").replaceChildren("离线演示 · 完整工作台请运行 npm start");
let page = 0,
  song = 0;
const saved = new Set();
const slides = ["prev", "next"];
function gallery() {
  before.innerHTML =
    '<div class="row"><h3>风景画册</h3><p class="counter"></p></div><img alt=""><div><b></b><p class="meta"></p></div><div class="controls"><button class="prev">上一幅</button><button class="next">下一幅</button><button class="primary star"></button></div>';
  after.innerHTML =
    '<div class="art"></div><div class="eyebrow row">FIELD NOTES　/　山野集' +
    control("star", "收藏") +
    '</div><div class="caption" aria-live="polite"><h3></h3><p></p></div><div class="folio row"><div class="ticks"><span></span><i></i>03</div><div class="row">' +
    control("prev", "上一幅") +
    control("next", "下一幅") +
    "</div></div>";
  const art = $(".art");
  const images = prints.map((src, i) => {
    const img = new Image();
    img.src = src;
    img.alt = titles[i];
    img.draggable = false;
    art.append(img);
    return img;
  });
  let drag = null;
  function paint(direction = 0, animate = true) {
    images.forEach((im, i) => {
      const dx = ((i - page + 4) % 3) - 1;
      im.setAttribute("aria-hidden", dx !== 0);
      im.style.zIndex = dx === 0 ? 2 : 1;
      if (Math.abs(direction) && dx === direction) im.style.transition = "none";
      else
        im.style.transition = animate
          ? "transform .55s cubic-bezier(.18,.83,.23,1)"
          : "none";
      im.style.transform = "translateX(" + dx * 100 + "%)";
    });
    $("#before img").src = prints[page];
    $("#before img").alt = titles[page];
    $(".counter").textContent = page + 1 + " / 3";
    $(".ticks span").textContent = pad(page + 1);
    $(".ticks i").style.setProperty("--x", page * 100 + "%");
    $("#before b").textContent = $(".caption h3").textContent = titles[page];
    $(".meta").textContent = $(".caption p").textContent = notes[page];
    if (animate && !still())
      $(".caption").animate(
        [
          { opacity: 0, transform: "translateY(10px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 380, easing: "ease-out" },
      );
    bookmark();
  }
  function bookmark() {
    $$(".star").forEach((b) => b.setAttribute("aria-pressed", saved.has(page)));
    $("#before .star").textContent = saved.has(page) ? "已收藏" : "收藏";
    $("#after .star").classList.toggle("saved", saved.has(page));
  }
  function step(n) {
    page = (page + n + 3) % 3;
    paint(n);
  }
  slides.forEach((key, i) =>
    $$("." + key).forEach(
      (b) =>
        (b.onclick = () => {
          if (!drag) step(i * 2 - 1);
        }),
    ),
  );
  $$(".star").forEach(
    (b) =>
      (b.onclick = () => {
        if (saved.has(page)) saved.delete(page);
        else saved.add(page);
        bookmark();
      }),
  );
  art.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return;
    const offset =
      images[page].getBoundingClientRect().left -
      art.getBoundingClientRect().left;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      last: e.clientX,
      t: e.timeStamp,
      v: 0,
      offset,
      delta: 0,
    };
    art.setPointerCapture(e.pointerId);
    // Hold the exact presented position, including a transition in progress.
    const positions = images.map(
      (im) =>
        im.getBoundingClientRect().left - art.getBoundingClientRect().left,
    );
    images.forEach((im, i) => {
      im.style.transition = "none";
      im.style.transform = "translateX(" + positions[i] + "px)";
    });
  };
  art.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (
      !drag.locked &&
      (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - drag.y))
    )
      return;
    drag.locked = true;
    const dt = e.timeStamp - drag.t;
    if (dt >= 6) {
      drag.v = (e.clientX - drag.last) / dt;
      drag.t = e.timeStamp;
      drag.last = e.clientX;
    }
    const w = art.clientWidth;
    drag.delta = Math.max(-w, Math.min(w, dx + drag.offset));
    if (!still())
      images.forEach(
        (im, i) =>
          (im.style.transform =
            "translateX(" +
            ((((i - page + 4) % 3) - 1) * w + drag.delta) +
            "px)"),
      );
  };
  function release(e, cancel) {
    if (drag?.id !== e.pointerId) return;
    const { delta, t, v, locked } = drag;
    drag = null;
    const projected = delta + (e.timeStamp - t > 80 ? 0 : v * 130);
    const go =
      !cancel && locked && Math.abs(projected) > art.clientWidth * 0.26;
    step(go ? -Math.sign(projected) : 0);
  }
  art.onpointerup = (e) => release(e, false);
  art.onpointercancel = art.onlostpointercapture = (e) => release(e, true);
  paint(0, false);
}
let audio,
  loop,
  voice,
  disc,
  playing = false,
  beat = 0;
function tone() {
  const notes = [
    [60, 64, 67, 74, 72, 67, 64, 62],
    [58, 62, 65, 69, 74, 69, 65, 62],
    [57, 64, 67, 71, 72, 71, 67, 64],
  ][song];
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime;
  osc.frequency.value = 440 * 2 ** ((notes[beat++ % 8] - 69) / 12);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.085, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
  osc.connect(gain).connect(voice);
  osc.start();
  osc.stop(now + 1.31);
}
function stop() {
  clearInterval(loop);
  voice?.disconnect();
  disc?.pause();
  playing = false;
}
function music() {
  before.innerHTML =
    '<h3>音乐播放</h3><img class="music" alt=""><div><b></b><p>山野集 · 原创合成音</p></div><div class="controls"><button class="prev">上一首</button><button class="play primary">播放</button><button class="next">下一首</button></div>';
  after.innerHTML =
    '<div class="player"><div class="vinyl"><img alt=""></div><div><h3></h3><p>山野集 · 原创合成音</p></div><div class="row">' +
    control("prev", "上一首") +
    control("play", "播放") +
    control("next", "下一首") +
    "</div></div>";
  disc = $(".vinyl").animate(
    [{ transform: "rotate(0turn)" }, { transform: "rotate(1turn)" }],
    { duration: 9000, iterations: Infinity },
  );
  disc.pause();
  function paint() {
    $("#before b").textContent = $(".player h3").textContent = titles[song];
    $$(".frame img").forEach((img) => (img.src = prints[song]));
    const text = playing ? "暂停" : "播放";
    $("#before .play").textContent = text;
    $("#after .play").setAttribute("aria-label", text);
    $("#after .play").innerHTML = icon(playing ? "pause" : "play");
  }
  function start() {
    audio ??= new AudioContext();
    audio.resume();
    voice = audio.createGain();
    voice.connect(audio.destination);
    playing = true;
    tone();
    loop = setInterval(tone, 460);
    if (!still()) disc.play();
  }
  $$(".play").forEach(
    (b) =>
      (b.onclick = () => {
        if (playing) stop();
        else start();
        paint();
      }),
  );
  slides.forEach((k, i) =>
    $$("." + k).forEach(
      (b) =>
        (b.onclick = () => {
          song = (song + 2 + i * 2) % 3;
          beat = 0;
          if (playing) {
            stop();
            start();
          }
          paint();
        }),
    ),
  );
  paint();
}
function report() {
  let week = 0,
    day = 5;
  const values = [
    [12.5, 24.2, 8.7, 32, 15.6, 47.8, 22.5],
    [26.3, 10, 21, 41.2, 13.6, 22.9, 30.7],
  ];
  const days = [..."一二三四五六日"];
  before.innerHTML =
    '<div class="row"><h3>骑行周报</h3><button class="week"></button></div><p></p><div class="days"></div>';
  after.innerHTML =
    '<div class="report"><div class="row"><small class="tone">骑行周报　/　WEEKLY</small><button class="week"></button></div><div><p></p><strong></strong>　公里</div><div class="chart"></div></div>';
  days.forEach((name, i) => {
    [".days", ".chart"].forEach((sel) => {
      const b = document.createElement("button");
      b.className = "day";
      b.innerHTML =
        sel === ".days"
          ? "<span>周" + name + "</span><b></b>"
          : "<i></i>周" + name;
      b.onclick = () => {
        day = i;
        paint();
      };
      $(sel).append(b);
    });
  });
  function paint() {
    const row = values[week],
      title = week ? "上周" : "本周";
    $$(".week").forEach(
      (b) => (b.textContent = week ? "切到本周 ↗" : "切到上周 ↗"),
    );
    $(".report strong").textContent = row[day].toFixed(1);
    $("#before p").textContent = $(".report p").textContent =
      title + " · 周" + days[day];
    $$(".days b").forEach(
      (b, i) => (b.textContent = row[i].toFixed(1) + " 公里"),
    );
    $$(".chart i").forEach(
      (bar, i) => (bar.style.height = row[i] * 1.58 + "%"),
    );
    $$(".day").forEach((b, i) => {
      b.setAttribute("aria-pressed", day === i % 7);
      b.setAttribute(
        "aria-label",
        "周" + days[i % 7] + " " + row[i % 7] + "公里",
      );
    });
  }
  $$(".week").forEach(
    (b) =>
      (b.onclick = () => {
        week = 1 - week;
        paint();
      }),
  );
  paint();
}
let example;
const run = $("#run");
const advanced = window.StudioScenes;
if (advanced) {
  instructions.push(...advanced.config.map((r) => r.slice(1)));
  for (const [i, [name]] of advanced.config.entries()) {
    const button = document.createElement("button");
    button.textContent = name;
    button.style.order = i - 4;
    $(".switch").append(button);
  }
  document.body.classList.add("expanded");
}
function resetDemo() {
  example?.pause();
  run.textContent = "▶ 演示一遍";
  run.removeAttribute("data-playing");
}
run.onclick = () => {
  if (run.dataset.playing) {
    resetDemo();
    select(active);
    return;
  }
  select(active);
  run.dataset.playing = "true";
  run.textContent = "■ 停止演示";
  example.play(resetDemo);
};
for (const name of ["pointerdown", "keydown"])
  $(".pair").addEventListener(name, resetDemo, true);
const contrasts = [
  ["按张浏览", "拖动翻页，放大后回到原页"],
  ["切换滤镜", "拖动透镜，局部检查光影"],
  ["列表选餐", "滑动切餐，翻面编辑份量"],
  ["按钮逐项记录", "一划添加，长按删除可撤销"],
];
function select(i) {
  resetDemo();
  example?.destroy();
  example = null;
  document.body.classList.toggle("practical", i >= 3);
  run.hidden = i < 3;
  stop();
  disc?.cancel();
  disc = null;
  active = i;
  if (document.getElementById("openTrial"))
    document.getElementById("openTrial").href =
      i === 3
        ? "/studio/?example=travel&view=directions"
        : "/studio/?from=" +
          encodeURIComponent(
            "studio:web/" +
              [
                "01-editorial",
                "02-dark",
                "03-data",
                "04-journal",
                "05-portrait",
                "06-meals",
                "07-training",
              ][i],
          );
  $(".switch").style.setProperty("--x", 100 * i + "%");
  $$(".switch button").forEach((b, j) =>
    b.setAttribute("aria-pressed", j === i),
  );
  if (i < 3) [gallery, music, report][i]();
  else example = advanced.mount(after, i - 3, before);
  const url = new URL(location.href);
  url.searchParams.set("case", i);
  if (location.protocol !== "file:") history.replaceState(null, "", url);
  $$(".pair h2 small").forEach((label, j) => {
    label.textContent = contrasts[i - 3]?.[j] ?? ["BEFORE", "AFTER"][j];
  });
  $("#headline").textContent = instructions[i][0];
  $("#detail").textContent = instructions[i][1];
  $("#prompt").textContent =
    "$ui-design-studio " +
    instructions[i][2] +
    "\n\n$ui-motion-studio 在同一方案上检查打断、反向、键盘与减少动态效果。保留原稿，给出可操作的改稿和验证结果。";
}
$$(".switch button").forEach(
  (b, i) =>
    (b.onclick = () => {
      if (i !== active) select(i);
    }),
);
$("#show").onclick = () => {
  $("#copy").textContent = "复制指令";
  $("dialog").showModal();
};
$(".close").onclick = () => $("dialog").close();
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#prompt").textContent);
    $("#copy").textContent = "已复制";
  } catch {
    const r = document.createRange();
    r.selectNodeContents($("#prompt"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    $("#copy").textContent = "已选中，请手动复制";
  }
};
window.addEventListener("pagehide", stop);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) select(active);
});
syncMotion();
const q = new URLSearchParams(location.search).get("case");
select(q !== null && instructions[Number(q)] ? Number(q) : advanced ? 3 : 0);
