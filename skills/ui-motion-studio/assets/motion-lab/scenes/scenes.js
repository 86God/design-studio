// One implementation for the comparison page and the stand-alone Motion Lab.
// Classic script so opening the repository's index.html also works offline.
(() => {
  const clamp = (n, l = 0, h = 1) => Math.max(l, Math.min(h, n));
  const config = [
    [
      "旅行手账",
      "横向翻页，竖向展开",
      "拖动书页左右翻，向上推到单页。点照片放大，再点一次原位归还。",
      "双页装订相册，翻页只换一组，拉到一半可以反悔。横翻与纵拖先锁定方向，用同一进度驱动纸边、书脊和照片位置。保留选中照片的身份和纸张比例，点击原图从当前位置打开，关闭后归位。",
    ],
    [
      "人像光效",
      "拖动透镜，看清逆光下的细节",
      "拖动照片上的透镜，在底部切换光效，再试右上角的主题按钮。",
      "保持照片、字和触摸区域固定。明暗主题从实际按钮中心揭开。用可拖动的透镜局部放大同一张图，标签指示器按移动距离拉伸再收拢。",
    ],
    [
      "餐食日记",
      "一张卡片，两个入口",
      "左右拖动切餐，点照片看大图，点餐名翻面调整份数。",
      "餐食照片可以横向拖动，每次只交接一张。图片区原位展开，信息区翻面编辑。取消保留原值，保存后只更新本餐。",
    ],
    [
      "训练记录",
      "按住加号，滑到目标后松手",
      "试试快速记一组，再按住删除。松早了会取消，完成后仍可撤销。",
      "用弧形菜单选择一组演示记录，按住拖选和逐项点选都可用。总数、刻度与进度共用数据，删除需要持续按住 900 毫秒，提供撤销和键盘等效路径。",
    ],
  ];
  const labs = [
    ["paper-turn", 0, "书页翻动", "横向拖过书脊，在中途反向。"],
    ["expand-spread", 0, "双页与单页", "向上拖动书本，再从半途拉回。"],
    ["origin-photo", 0, "照片原位展开", "点右页照片，放大后点任意处归还。"],
    ["radial-reveal", 1, "主题圆形扩散", "连续切换深浅主题，观察文字位置。"],
    ["glass-lens", 1, "液态玻璃透镜", "在照片上移动透镜，观察边缘与中心。"],
    ["drop-tabs", 1, "水滴吸附", "按住底部选项滑到另一项再松手。"],
    ["meal-stack", 2, "跟手卡组", "从照片拖出前卡，观察下一张如何接手。"],
    ["flip-editor", 2, "翻面编辑", "点餐名编辑，保存或取消，观察返回位置。"],
    [
      "radial-actions",
      3,
      "弧形快捷菜单",
      "按住加号向上划到选项，或点开后用键盘选择。",
    ],
    ["count-progress", 3, "数字与进度联动", "连续添加两组，观察数字和圆环。"],
    ["hold-undo", 3, "长按删除与撤销", "按住 900 毫秒，或选择二次确认。"],
  ];
  const tile = (i, cls = "") =>
    '<span role="img" aria-label="' +
    [
      "山湖晨光",
      "海岸灯塔",
      "牛油果吐司",
      "莓果酸奶",
      "逆光人像",
      "京都春日",
      "煎鲑鱼饭",
      "山野小径",
    ][i] +
    '" class="tile t' +
    i +
    " " +
    cls +
    '"></span>';
  const glyphs = {
    left: "M14 5l-7 7 7 7",
    right: "M10 5l7 7-7 7",
    plus: "M5 12h14M12 5v14",
    edit: "M4 20l5-1L20 8l-4-4L5 15zM13 7l4 4",
    close: "M6 6l12 12M6 18 18 6",
    up: "M5 14l7-7 7 7",
    down: "M5 10l7 7 7-7",
    trash: "M3 6h18M9 6V3h6v3m-10 0 1.5 15h11L19 6M10 10v7m4-7v7",
  };
  const icon = (k) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    glyphs[k] +
    '"/></svg>';
  const btn = (cls, label, inner = label) =>
    '<button type="button" class="' +
    cls +
    '" aria-label="' +
    label +
    '">' +
    inner +
    "</button>";
  function mount(root, id, plain = null, lab = "", config = {}) {
    // A workspace may keep the settled example state while switching between pages.
    // Omitted by the standalone lab and the before/after gallery.
    const memory = config.memory || {};
    const el = document.createElement("div");
    el.className = "field field-" + id;
    root.replaceChildren(el);
    const $ = (s) => el.querySelector(s),
      $$ = (s) => [...el.querySelectorAll(s)];
    const base = document.createElement("div");
    base.className = "field baseline";
    plain?.replaceChildren(base);
    const left = (s) => base.querySelector(s);
    const reduced = () =>
      document.body.classList.contains("reduce") ||
      document.documentElement.dataset.motion === "reduced" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    const life = new AbortController(),
      signal = life.signal,
      disposals = [],
      jobs = new Map();
    let cancelPreview = () => {};
    const status = document.createElement("div");
    status.className = "field-sr";
    status.setAttribute("role", "status");
    function tween(key, a, b, duration, paint, end = () => {}) {
      stop(key);
      if (reduced() || Math.abs(b - a) < 0.00001) {
        paint(b);
        end();
        return;
      }
      const start = performance.now();
      function frame(now) {
        const t = reduced() ? 1 : clamp((now - start) / duration);
        paint(a + (b - a) * (1 - (1 - t) ** 3));
        if (t < 1) jobs.set(key, requestAnimationFrame(frame));
        else {
          jobs.delete(key);
          end();
        }
      }
      jobs.set(key, requestAnimationFrame(frame));
    }
    function stop(key) {
      cancelAnimationFrame(jobs.get(key));
      jobs.delete(key);
    }
    // One owner per pointer. Lost capture, Esc and app interruption are cancellations.
    function track(
      node,
      { start = () => {}, move = () => {}, end = () => {} },
    ) {
      let p;
      const blur = () => finish(true);
      const escape = (e) => {
        if (e.key === "Escape") finish(true);
      };
      const finish = (cancel) => {
        if (!p) return;
        const old = p;
        p = null;
        window.removeEventListener("blur", blur);
        window.removeEventListener("keydown", escape);
        if (node.hasPointerCapture(old.id)) node.releasePointerCapture(old.id);
        end(old, cancel);
      };
      node.onpointerdown = (e) => {
        if (e.button !== 0 || p || !e.isPrimary) return;
        const data = {
          id: e.pointerId,
          source: e.target,
          x: e.clientX,
          y: e.clientY,
          dx: 0,
          dy: 0,
        };
        if (start(data) === false) return;
        p = data;
        node.setPointerCapture(p.id);
        window.addEventListener("blur", blur, { signal });
        window.addEventListener("keydown", escape, { signal });
      };
      node.onpointermove = (e) => {
        if (p?.id !== e.pointerId) return;
        p.dx = e.clientX - p.x;
        p.dy = e.clientY - p.y;
        if (!p.axis && Math.hypot(p.dx, p.dy) > 6)
          p.axis = Math.abs(p.dx) > Math.abs(p.dy) ? "x" : "y";
        if (p.axis) move(p);
      };
      node.onpointerup = (e) => {
        if (p?.id === e.pointerId) finish(false);
      };
      node.onpointercancel = node.onlostpointercapture = (e) => {
        if (p?.id === e.pointerId) finish(true);
      };
      return () => finish(true);
    }
    function photo(target, index) {
      if ($(".zoom")) return;
      const overlay = document.createElement("button");
      overlay.className = "zoom";
      overlay.setAttribute("aria-label", "返回原图位置");
      overlay.innerHTML = tile(index) + icon("close");
      const source = target.getBoundingClientRect(),
        active = document.activeElement;
      el.append(overlay);
      const tileNode = overlay.querySelector(".tile"),
        dest = tileNode.getBoundingClientRect();
      const from =
        "translate(" +
        (source.left - dest.left) +
        "px," +
        (source.top - dest.top) +
        "px) scale(" +
        source.width / dest.width +
        "," +
        source.height / dest.height +
        ")";
      const opts = {
        duration: reduced() ? 1 : 445,
        easing: "cubic-bezier(.22,.85,.24,1)",
        fill: "both",
      };
      const anim = tileNode.animate(
        [{ transform: from }, { transform: "none" }],
        opts,
      );
      const shade = overlay.animate(
        [
          { backgroundColor: "transparent" },
          { backgroundColor: "rgba(10,15,14,.94)" },
        ],
        opts,
      );
      const original = [...el.children].filter(
        (n) => n !== overlay && !n.inert,
      );
      original.forEach((n) => (n.inert = true));
      target.style.visibility = "hidden";
      overlay.focus({ preventScroll: true });
      let closing = false;
      overlay.onclick = () => {
        if (closing) return;
        closing = true;
        const finish = () => {
          overlay.remove();
          original.forEach((n) => (n.inert = false));
          target.style.visibility = "";
          active?.focus({ preventScroll: true });
        };
        if (reduced() || !anim.currentTime) return finish();
        anim.onfinish = finish;
        anim.oncancel = finish;
        anim.reverse();
        shade.reverse();
      };
      overlay.onkeydown = (e) => {
        if (e.key === "Escape") overlay.click();
      };
    }
    function arrows() {
      return (
        btn("back", "上一页", icon("left")) +
        '<span class="pager"></span>' +
        btn("forward", "下一页", icon("right"))
      );
    }
    function journal() {
      const names = ["山野来信", "沿海公路", "樱花小径", "风的形状"],
        imgs = [0, 1, 5, 7];
      if (config.photos?.length === 4)
        config.photos.forEach(({ name, img }, i) => {
          names[i] = String(name)
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;");
          if (Number.isInteger(img) && img >= 0 && img <= 7) imgs[i] = img;
        });
      el.innerHTML =
        '<div class="jh"><strong>远行手记</strong><span>VOL. 01　/　春</span></div><div class="book-space"><div class="book"></div></div><div class="jf">' +
        arrows() +
        btn("spread", "展开单页", "单页 " + icon("up")) +
        "</div>";
      base.innerHTML =
        '<h3>远行手记</h3><div class="journals">' +
        imgs
          .map((n, i) =>
            btn("listed", names[i], tile(n) + "<span>" + names[i] + "</span>"),
          )
          .join("") +
        '</div><div class="basic-foot">' +
        arrows() +
        btn("spread", "展开单页", "单页") +
        "</div>";
      const book = $(".book"),
        space = $(".book-space");
      let pos = memory.book?.pos ?? 0,
        focus = memory.book?.focus ?? 0,
        amount = memory.book?.full ? 1 : 0,
        full = false,
        turning = false;
      const contents = (i) =>
        btn("shot", names[i], tile(imgs[i])) +
        "<div><b>" +
        names[i] +
        "</b><small>0" +
        (i + 1) +
        "</small></div>";
      const page = (i, side) =>
        '<div class="paper ' + side + '">' + contents(i) + "</div>";
      function update() {
        full = amount === 1;
        memory.book = { pos, focus, full };
        [el, base].forEach((box) => {
          box.querySelector(".pager").textContent =
            (full ? focus + 1 : pos + 1 + " – " + (pos + 2)) + " / 4";
          const b = box.querySelector(".spread");
          b.innerHTML =
            (full ? "双页" : "单页") +
            (box === el ? icon(full ? "down" : "up") : "");
          b.setAttribute("aria-label", full ? "收回双页" : "展开单页");
        });
        base
          .querySelectorAll(".listed")
          .forEach((n, i) =>
            n.setAttribute(
              "aria-pressed",
              full ? i === focus : i >= pos && i <= pos + 1,
            ),
          );
        book.querySelectorAll(".shot").forEach((b, i) => {
          b.tabIndex = full && pos + i !== focus ? -1 : 0;
          b.closest(".paper").inert = b.tabIndex === -1;
        });
        book.style.setProperty(
          "--layers",
          (full ? 3 - focus : 2 - pos) * 2 + "px",
        );
      }
      function morph(t) {
        amount = clamp(t);
        const a = amount,
          side = focus % 2;
        book.style.setProperty("--open", a);
        book.style.setProperty("--hit", a > 0.8 ? "none" : "auto");
        book.style.setProperty("--pivot", side ? "-1" : "1");
        book.style.setProperty("--inactive", 1 - Math.min(1, a * 2));
        book.classList.toggle("odd", !!side);
      }
      function layout() {
        const w = space.clientWidth,
          h = space.clientHeight;
        if (w <= 30 || h <= 42) return;
        const half = Math.min((w - 30) / 2, (h - 42) / 1.28);
        book.style.setProperty("--w", half + "px");
        book.style.setProperty(
          "--scale",
          Math.min((w - 28) / half, (h - 12) / (half * 1.28), 1.55) - 1,
        );
      }
      const observer = new ResizeObserver(layout);
      observer.observe(space);
      disposals.push(() => observer.disconnect());
      function draw() {
        book.innerHTML =
          page(pos, "west") +
          page(pos + 1, "east") +
          '<span class="rings">' +
          "<i></i>".repeat(7) +
          "</span>";
        $$(".shot").forEach((b, i) => {
          b.onclick = (e) => {
            if (e.detail === 0) {
              focus = pos + i;
              photo(b.querySelector(".tile"), imgs[focus]);
            }
          };
        });
        morph(amount);
        update();
        turning = false;
      }
      function expand(to) {
        if (turning || $(".zoom")) return;
        tween("open", amount, to, 480, morph, update);
      }
      // The turning leaf has two printed faces. Under it sits the next still page.
      function prepare(dir) {
        turning = true;
        const start = full ? focus : pos;
        const target = (start + 4 + (full ? dir : dir * 2)) % 4;
        const right = dir > 0;
        const sourceIndex = full ? start : pos + (right ? 1 : 0);
        const next = full ? target : target + (right ? 1 : 0);
        const side = sourceIndex % 2 ? "east" : "west";
        book.querySelector("." + side).innerHTML = contents(next);
        const leaf = document.createElement("div");
        leaf.className = "leaf " + side + (right ? " to-left" : " to-right");
        leaf.innerHTML =
          page(sourceIndex, "front") +
          page(full ? target : target + (right ? 0 : 1), "rear");
        leaf.inert = true;
        book.append(leaf);
        let progress = 0;
        function move(v) {
          progress = v;
          const a = reduced() ? 0 : v;
          leaf.style.transform =
            "rotateY(" + -dir * a * (full ? 109 : 180) + "deg)";
          leaf.style.setProperty("--shade", 0.37 * Math.sin(a * Math.PI));
          if (full) leaf.style.opacity = 1 - a * a;
        }
        move(0);
        return {
          move,
          settle(commit) {
            tween(
              "turn",
              progress,
              commit ? 1 : 0,
              commit ? 590 : 310,
              move,
              () => {
                if (commit) {
                  focus = target;
                  pos = target - (target % 2);
                }
                draw();
              },
            );
          },
        };
      }
      function turn(dir) {
        if (!turning && !jobs.has("open") && !$(".zoom"))
          prepare(dir).settle(true);
      }
      track(space, {
        start(p) {
          if (turning || $(".zoom")) return false;
          stop("open");
          p.old = amount;
          p.shot = p.source.closest(".shot");
          if (p.old === 0 && p.shot)
            focus = pos + (p.shot.closest(".east") ? 1 : 0);
        },
        move(p) {
          if (p.axis === "y") {
            if (!reduced()) morph(p.old - p.dy / 145);
            return;
          }
          if (p.old > 0 && p.old < 1) return;
          if (!p.flip) {
            p.dir = p.dx < 0 ? 1 : -1;
            p.flip = prepare(p.dir);
          }
          p.progress = clamp((-p.dir * p.dx) / (space.clientWidth * 0.53));
          p.flip.move(p.progress);
        },
        end(p, cancel) {
          if (p.flip) return p.flip.settle(!cancel && p.progress > 0.32);
          if (!p.axis && !cancel && p.shot && (p.old === 0 || p.old === 1))
            return photo(p.shot.querySelector(".tile"), imgs[focus]);
          expand(cancel ? +full : +(p.old - p.dy / 145 > 0.5));
        },
      });
      for (const box of [base, el]) {
        box.querySelector(".back").onclick = () => turn(-1);
        box.querySelector(".forward").onclick = () => turn(1);
        box.querySelector(".spread").onclick = () =>
          expand(jobs.has("open") ? +full : +!full);
      }
      base.querySelectorAll(".listed").forEach(
        (b, i) =>
          (b.onclick = () => {
            if (turning || $(".zoom")) return;
            stop("open");
            focus = i;
            pos = i - (i % 2);
            draw();
            expand(1);
          }),
      );
      draw();
      layout();
      if (lab === "paper-turn")
        return [
          [0, () => turn(1)],
          [1080, () => turn(-1)],
        ];
      if (lab === "expand-spread")
        return [
          [0, () => expand(1)],
          [1160, () => expand(0)],
        ];
      if (lab === "origin-photo")
        return [
          [0, () => photo($(".east .tile"), imgs[1])],
          [1170, () => $(".zoom")?.click()],
        ];
      return [
        [0, () => turn(1)],
        [860, () => expand(1)],
        [
          1700,
          () => {
            const n = book.querySelector(
              focus % 2 ? ".east .tile" : ".west .tile",
            );
            photo(n, imgs[focus]);
          },
        ],
        [2660, () => $(".zoom")?.click()],
        [3260, () => expand(0)],
        [4020, () => turn(-1)],
      ];
    }
    function portrait() {
      const colors = ["原片", "暖阳", "柔雾", "黑白"],
        effects = [
          "none",
          "sepia(.34) saturate(1.5) contrast(1.04)",
          "brightness(1.12) saturate(.69) contrast(.8)",
          "grayscale(1) contrast(1.13)",
        ];
      const themes = ["系统", "浅色", "深色"];
      const choices = (labels, cls) =>
        labels.map((label, i) => btn(cls + " " + cls + i, label)).join("");
      base.innerHTML =
        "<h3>人像光效</h3>" +
        tile(4) +
        '<div class="basic-foot">' +
        choices(colors, "look") +
        '</div><div class="basic-foot">' +
        choices(themes, "scheme") +
        "</div>";
      el.innerHTML =
        '<div class="portrait"><div class="studio-bar"><b>人像光效</b><div>' +
        choices(themes, "scheme") +
        '</div></div><div class="subject">' +
        tile(4) +
        '<button aria-label="移动玻璃透镜" class="lens"><span class="optic">' +
        tile(4) +
        '</span><span class="rim">' +
        tile(4) +
        '</span></button><span class="loupe">1.4 ×</span></div><div class="lights"><i></i>' +
        choices(colors, "look") +
        "</div></div>";
      const picture = $(".portrait"),
        sun = $(".subject"),
        lens = $(".lens"),
        rail = $(".lights"),
        dot = $(".lights i");
      let u = memory.lens?.u ?? 0.3,
        v = memory.lens?.v ?? 0.64,
        choice = 0,
        scheme = 0,
        spot = 0;
      const system = matchMedia("(prefers-color-scheme: dark)");
      function theme(n, animate = true) {
        scheme = n;
        memory.scheme = n;
        const dark = n === 2 || (!n && system.matches);
        const origin = $(".scheme" + n).getBoundingClientRect(),
          bounds = picture.getBoundingClientRect();
        const x = origin.left + origin.width / 2 - bounds.left,
          y = origin.top + origin.height / 2 - bounds.top;
        picture.getAnimations().forEach((a) => a.cancel());
        const prev = $(".theme-old");
        prev?.remove();
        if (
          animate &&
          !reduced() &&
          dark !== picture.classList.contains("night")
        ) {
          const clone = picture.cloneNode(true);
          clone.inert = true;
          clone.classList.add("theme-old");
          el.append(clone);
          // Reveal the new surface without scaling the text.
          const r = Math.ceil(
            Math.hypot(
              Math.max(x, bounds.width - x),
              Math.max(y, bounds.height - y),
            ),
          );
          // Use a circular clip on the real new layer. The clone underneath is inert.
          const clip = (t) => "circle(" + t + "px at " + x + "px " + y + "px)";
          const a = picture.animate(
            [{ clipPath: clip(0) }, { clipPath: clip(r) }],
            { duration: 595, easing: "cubic-bezier(.42,0,.15,1)" },
          );
          a.onfinish = a.oncancel = () => clone.remove();
        }
        picture.classList.toggle("night", dark);
        base.classList.toggle("dark-base", dark);
        for (const box of [base, picture])
          box
            .querySelectorAll(".scheme")
            .forEach((b, i) => b.setAttribute("aria-pressed", i === n));
      }
      system.addEventListener("change", () => theme(scheme, false), { signal });
      // Both optical layers sample the identical crop. Bend the perimeter more than the center.
      function adjust(a, b) {
        const w = sun.clientWidth,
          h = sun.clientHeight,
          r = lens.offsetWidth / 2;
        if (!w || !h) return;
        const x = clamp(a * w, r + 1, w - r - 1),
          y = clamp(b * h, r + 1, h - r - 1);
        u = x / w;
        v = y / h;
        memory.lens = { u, v };
        lens.style.left = x + "px";
        lens.style.top = y + "px";
        lens.querySelectorAll(".tile").forEach((n, i) => {
          n.style.width = w + "px";
          n.style.height = h + "px";
          n.style.left = -x + "px";
          n.style.top = -y + "px";
          n.style.transformOrigin = x + "px " + y + "px";
          n.style.transform = "scale(" + (i ? 1.16 : 1.4) + ")";
        });
      }
      function point(x, y) {
        const b = sun.getBoundingClientRect();
        adjust((x - b.left) / b.width, (y - b.top) / b.height);
      }
      track(sun, {
        start(p) {
          stop("lens");
          p.old = [u, v];
          point(p.x, p.y);
        },
        move(p) {
          point(p.x + p.dx, p.y + p.dy);
        },
        end(p, no) {
          if (no) adjust(...p.old);
        },
      });
      lens.onkeydown = (e) => {
        const d = {
          ArrowDown: [0, 0.06],
          ArrowUp: [0, -0.06],
          ArrowLeft: [-0.06, 0],
          ArrowRight: [0.06, 0],
        }[e.key];
        if (d) {
          e.preventDefault();
          stop("lens");
          adjust(u + d[0], v + d[1]);
        }
      };
      function drawSpot(t, stretch) {
        spot = t;
        dot.style.borderRadius =
          stretch > 0.25 ? "53% 47% 47% 53% / 63% 50% 50% 37%" : "24px";
        dot.style.transform =
          "translateX(" +
          t * 100 +
          "%) scale(" +
          (1 + stretch) +
          "," +
          (1 - stretch * 0.4) +
          ")";
      }
      function set(n) {
        const from = spot;
        choice = n;
        memory.choice = n;
        for (const box of [base, picture])
          box
            .querySelectorAll(".look")
            .forEach((b, i) => b.setAttribute("aria-pressed", i === n));
        sun.style.filter = left(".tile").style.filter = effects[n];
        tween("drop", 0, 1, 495, (t) =>
          drawSpot(
            from + (n - from) * t,
            Math.sin(t * Math.PI) * Math.min(0.58, Math.abs(n - from) * 0.4),
          ),
        );
      }
      track(rail, {
        start(p) {
          stop("drop");
          p.i = clamp(
            ((p.x - rail.getBoundingClientRect().left) * 4) / rail.clientWidth -
              0.5,
            0,
            3,
          );
        },
        move(p) {
          p.i = clamp(
            ((p.x + p.dx - rail.getBoundingClientRect().left) * 4) /
              rail.clientWidth -
              0.5,
            0,
            3,
          );
          if (!reduced()) drawSpot(p.i, 0.16);
        },
        end(p, no) {
          set(no ? choice : Math.round(p.i));
        },
      });
      for (const box of [base, picture]) {
        box
          .querySelectorAll(".scheme")
          .forEach((b, i) => (b.onclick = () => theme(i)));
        box.querySelectorAll(".look").forEach(
          (b, i) =>
            (b.onclick = (e) => {
              if (box === base || e.detail === 0) set(i);
            }),
        );
      }
      const resize = new ResizeObserver(() => adjust(u, v));
      resize.observe(sun);
      disposals.push(() => resize.disconnect());
      adjust(u, v);
      set(memory.choice ?? (config.start || 0) % 4);
      theme(memory.scheme ?? 1, false);
      const sweep = (x, y) => {
        const a = u,
          b = v;
        tween("lens", 0, 1, 900, (t) =>
          adjust(a + (x - a) * t, b + (y - b) * t),
        );
      };
      if (lab === "radial-reveal")
        return [
          [0, () => theme(2)],
          [1050, () => theme(1)],
        ];
      if (lab === "glass-lens")
        return [
          [0, () => sweep(0.64, 0.24)],
          [1250, () => sweep(0.3, 0.64)],
        ];
      if (lab === "drop-tabs")
        return [
          [0, () => set(3)],
          [900, () => set(1)],
          [1670, () => set(0)],
        ];
      return [
        [0, () => set(1)],
        [540, () => sweep(0.62, 0.28)],
        [1540, () => theme(2)],
        [2300, () => set(3)],
        [3040, () => sweep(0.27, 0.64)],
        [3690, () => theme(1)],
        [4290, () => set(0)],
      ];
    }
    function meals() {
      const rows = [
        ["牛油果吐司", 2, 385, "早餐"],
        ["莓果酸奶", 3, 210, "加餐"],
        ["煎鲑鱼饭", 6, 530, "午餐"],
      ];
      const portions = (memory.portions ??= [1, 1, 1]);
      let i = memory.meal ?? (config.start || 0) % 3,
        edit = false,
        draft = 1,
        offset = 0;
      el.innerHTML =
        '<div class="meal-header"><b>今日餐食</b><span>示例数据</span></div><div class="deck"></div><div class="meal-nav">' +
        arrows() +
        "</div>";
      base.innerHTML =
        '<h3>今日餐食</h3><div class="meal-list"></div><div class="basic-foot">' +
        arrows() +
        "</div><small>热量为虚构演示值</small>";
      const deck = $(".deck");
      function render() {
        memory.meal = i;
        const [name, t, k, label] = rows[i];
        const portion = portions[i];
        deck.innerHTML = [2, 1, 0]
          .map((d) => {
            const j = (i + d) % 3,
              [title, pic] = rows[j];
            return (
              '<article class="meal m' +
              d +
              '" ' +
              (d ? "inert" : "") +
              '><div class="obverse">' +
              btn("food-photo", "放大" + title, tile(pic)) +
              btn(
                "edit-meal",
                "编辑" + title,
                "<span><b>" +
                  title +
                  "</b><small>" +
                  rows[j][3] +
                  "　·　" +
                  portions[j] +
                  " 份</small></span><strong>" +
                  Math.round(rows[j][2] * portions[j]) +
                  " <small>kcal</small></strong>" +
                  icon("edit"),
              ) +
              "</div>" +
              (d
                ? ""
                : '<div class="reverse" inert><div class="edit-cover">' +
                  tile(t) +
                  "<b>" +
                  name +
                  '</b></div><div class="qty">' +
                  btn("less", "减少半份", "−") +
                  "<output></output>" +
                  btn("more", "增加半份", "+") +
                  '</div><div class="save-row">' +
                  btn("discard", "取消") +
                  btn("confirm", "保存") +
                  "</div></div>") +
              "</article>"
            );
          })
          .join("");
        left(".meal-list").innerHTML = rows
          .map(([n, p, c, l], j) =>
            btn(
              "list-item",
              n,
              tile(p) +
                "<span>" +
                n +
                "<small>" +
                l +
                "　" +
                portions[j] +
                " 份</small></span><b>" +
                Math.round(c * portions[j]) +
                " kcal</b>",
            ),
          )
          .join("");
        base.querySelectorAll(".list-item").forEach((b, j) => {
          b.setAttribute("aria-pressed", i === j);
          b.onclick = () => {
            if (!edit && !$(".zoom")) {
              i = j;
              render();
            }
          };
        });
        [el, base].forEach(
          (box) => (box.querySelector(".pager").textContent = i + 1 + " / 3"),
        );
        const active = $(".m0"),
          photoBtn = $(".m0 .food-photo");
        function pose(n) {
          offset = n;
          active.style.transform =
            "translateX(" + n + "px) rotate(" + n / 22 + "deg)";
          active.style.opacity = clamp(
            1 - (Math.abs(n) / deck.clientWidth - 0.58) * 2,
          );
          const t = clamp(Math.abs(n) / (deck.clientWidth * 0.65));
          const prev = n > 0;
          for (const [j, x] of [
            [1, 1],
            [2, -1],
          ]) {
            const card = $(".m" + j),
              top = prev ? j === 2 : j === 1;
            const left = top ? 1 - t : 1;
            card.style.transform =
              "translate(" +
              left * x * 6 +
              "%," +
              left * -2 +
              "%) rotate(" +
              left * x * 6 +
              "deg) scale(" +
              (0.95 + 0.05 * (1 - left)) +
              ")";
            card.style.zIndex = top ? 2 : 1;
            card.style.filter =
              "brightness(" + (0.84 + 0.16 * (1 - left)) + ")";
          }
        }
        pose(0);
        function change(dir) {
          if (edit || $(".zoom") || jobs.has("toss")) return;
          stop("reset");
          tween(
            "toss",
            offset,
            -dir * deck.clientWidth * 1.12,
            360,
            pose,
            () => {
              i = (i + dir + 3) % 3;
              render();
              status.textContent = rows[i][0];
            },
          );
        }
        for (const box of [el, base]) {
          box.querySelector(".back").onclick = () => change(-1);
          box.querySelector(".forward").onclick = () => change(1);
        }
        track(photoBtn, {
          start(p) {
            if (edit || jobs.has("toss")) return false;
            stop("reset");
            p.start = offset;
          },
          move(p) {
            if (p.axis === "x" && !reduced()) pose(p.start + p.dx);
          },
          end(p, no) {
            if (!no && !p.axis) return photo(photoBtn.firstElementChild, t);
            if (
              !no &&
              p.axis === "x" &&
              Math.abs(p.dx) > deck.clientWidth * 0.22
            )
              return change(-Math.sign(p.dx));
            tween("reset", offset, 0, 360, pose);
          },
        });
        photoBtn.onclick = (e) => {
          if (!e.detail && !edit) photo(photoBtn.firstElementChild, t);
        };
        function count() {
          $(".qty output").textContent = draft + " 份";
          $(".less").disabled = draft <= 0.5;
          $(".more").disabled = draft >= 3;
        }
        function flip(open, save = false) {
          if (jobs.has("toss")) return;
          if (save) {
            portions[i] = draft;
            const kCal = Math.round(k * draft);
            $(".m0 .edit-meal small").textContent =
              label + "　·　" + draft + " 份";
            $(".m0 .edit-meal strong").innerHTML =
              kCal + " <small>kcal</small>";
            const current = base.querySelectorAll(".list-item")[i];
            current.querySelector("b").textContent = kCal + " kcal";
            current.querySelector("small").textContent =
              label + "　" + draft + " 份";
            status.textContent = "已保存" + name + draft + "份";
          }
          if (open) {
            draft = portions[i];
            count();
          }
          edit = open;
          active.classList.toggle("flipped", open);
          active.querySelector(".obverse").inert = open;
          active.querySelector(".reverse").inert = !open;
          $(open ? ".discard" : ".m0 .edit-meal").focus({
            preventScroll: true,
          });
        }
        $(".m0 .edit-meal").onclick = () => flip(true);
        $(".less").onclick = () => {
          draft -= 0.5;
          count();
        };
        $(".more").onclick = () => {
          draft += 0.5;
          count();
        };
        $(".discard").onclick = () => flip(false);
        $(".confirm").onclick = () => flip(false, true);
        active.onkeydown = (e) => {
          if (e.key === "Escape" && edit) flip(false);
        };
      }
      render();
      if (lab === "meal-stack")
        return [
          [0, () => $(".forward").click()],
          [1000, () => $(".back").click()],
        ];
      if (lab === "flip-editor")
        return [
          [0, () => $(".m0 .edit-meal").click()],
          [780, () => $(".more").click()],
          [1550, () => $(".confirm").click()],
        ];
      return [
        [0, () => $(".forward").click()],
        [760, () => $(".m0 .edit-meal").click()],
        [1560, () => $(".more").click()],
        [2280, () => $(".discard").click()],
        [3160, () => $(".back").click()],
      ];
    }
    function training() {
      let history = [
          ["骑行", 18],
          ["慢跑", 12],
          ["步行", 8],
        ],
        undo = null,
        opened = false,
        shown = 38,
        held = false;
      if (config.start) {
        history = history.slice(0, 3 - (config.start % 3));
        shown = history.reduce((sum, [, n]) => sum + n, 0);
      }
      if (memory.training) {
        history = memory.training.history;
        undo = memory.training.undo;
        shown = history.reduce((sum, [, n]) => sum + n, 0);
      }
      const options = [
        ["步行", 5],
        ["骑行", 15],
        ["慢跑", 10],
        ["拉伸", 3],
      ];
      el.innerHTML =
        '<div class="train-title"><b>今日活动</b><small>模拟记录</small></div><div class="meter"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="98" pathLength="100"/><circle cx="110" cy="110" r="98" pathLength="100" class="fill"/></svg><div class="dial"><div class="reading"></div><span>分钟 / 60</span></div></div><div class="log"></div><div class="train-menu">' +
        options
          .map(([name, n], i) =>
            btn(
              "petal p" + i,
              name + n + "分钟",
              name + "<small>+" + n + "</small>",
            ),
          )
          .join("") +
        "</div>" +
        btn("add", "快速添加", icon("plus")) +
        '<span class="add-help">点按或长按</span><div class="confirmation" hidden>移除最近一条？' +
        btn("no", "取消") +
        btn("yes", "移除") +
        "</div>";
      base.innerHTML =
        '<h3>今日活动</h3><div class="total"></div><progress max="60"></progress><div class="records"></div><div class="basic-foot">' +
        options.map(([s, m]) => btn("simple-add", s + " +" + m)).join("") +
        '</div><div class="basic-foot">' +
        btn("simple-delete", "删除最近一条") +
        btn("undo", "撤销删除") +
        "</div>";
      const menu = $(".train-menu"),
        add = $(".add");
      function meter(n) {
        shown = n;
        $(".fill").style.strokeDasharray = clamp(n / 60) * 100 + " 100";
        const value = Math.floor(n + 0.00001);
        const digits = String(value).split("");
        const box = $(".reading");
        if (box.children.length !== digits.length)
          box.innerHTML = "<span><i></i></span>".repeat(digits.length);
        box.style.fontSize = digits.length > 3 ? "36px" : "60px";
        digits.forEach((d, j) => {
          const it = box.children[j].firstChild;
          const place = 10 ** (digits.length - j - 1);
          const f = Math.floor(n / place),
            frac = clamp(n - (f + 1) * place + 1);
          it.style.transform = "translateY(" + -frac * 50 + "%)";
          it.textContent = d + "\n" + ((Number(d) + 1) % 10);
        });
        box.setAttribute("aria-label", value + "分钟");
      }
      function toggle(show) {
        opened = show;
        el.classList.toggle("opened", show);
        menu.inert = !show;
        add.setAttribute("aria-expanded", show);
        $$(".petal").forEach((b) => b.classList.remove("hot"));
      }
      function record(entry) {
        if (held || !$(".confirmation").hidden) return;
        toggle(false);
        history.push(entry);
        undo = null;
        refresh();
      }
      function remove() {
        held = false;
        stop("hold");
        $(".confirmation").hidden = true;
        if (history.length) {
          undo = history.pop();
          refresh();
        }
      }
      function restore() {
        if (undo) {
          history.push(undo);
          undo = null;
          refresh();
        }
      }
      let previewHold;
      function refresh() {
        memory.training = { history, undo };
        const last = history.at(-1);
        const total = history.reduce((v, r) => v + r[1], 0);
        left(".total").textContent = total + " / 60 分钟";
        left("progress").value = total;
        left(".records").innerHTML =
          history
            .slice(-3)
            .map(([s, m]) => "<p>" + s + "<b>" + m + " 分钟</b></p>")
            .join("") || "尚未记录";
        left(".undo").hidden = !undo;
        left(".simple-delete").disabled = !history.length;
        $(".log").innerHTML = undo
          ? "<span>已移除 " +
            undo[0] +
            "</span>" +
            btn("undo", "撤销删除", "撤销")
          : last
            ? "<span>" +
              last[0] +
              "　" +
              last[1] +
              " 分钟</span>" +
              btn("hold", "按住删除最近一条", icon("trash") + " 按住删除")
            : "暂无记录";
        tween("meter", shown, total, 740, meter);
        status.textContent = "合计 " + total + " 分钟";
        if (undo) {
          $(".undo").onclick = restore;
          return;
        }
        if (!last) return;
        const hold = $(".hold");
        function abort() {
          held = false;
          stop("hold");
          hold.style.setProperty("--hold", "0%");
        }
        function beginHold() {
          held = true;
          const start = performance.now();
          function tick(now) {
            if (!held) return;
            const f = clamp((now - start) / 900);
            hold.style.setProperty("--hold", 100 * f + "%");
            if (f >= 1) {
              remove();
              return;
            }
            jobs.set("hold", requestAnimationFrame(tick));
          }
          jobs.set("hold", requestAnimationFrame(tick));
        }
        previewHold = () => {
          beginHold();
          cancelPreview = abort;
        };
        track(hold, {
          start: beginHold,
          move(p) {
            if (Math.hypot(p.dx, p.dy) > 26) abort();
          },
          end() {
            abort();
          },
        });
        hold.onclick = (e) => {
          if (!e.detail) confirmDelete();
        };
      }
      function confirmDelete() {
        if (held) return;
        toggle(false);
        $(".confirmation").hidden = false;
        $(".no").focus({ preventScroll: true });
      }
      $(".yes").onclick = remove;
      $(".no").onclick = () => {
        $(".confirmation").hidden = true;
        add.focus({ preventScroll: true });
      };
      left(".simple-delete").onclick = confirmDelete;
      left(".undo").onclick = restore;
      const petals = $$(".petal");
      const hit = (x, y) =>
        petals.findIndex((n) => {
          const b = n.getBoundingClientRect();
          return (
            Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2) < 33
          );
        });
      track(add, {
        start(p) {
          if (held || !$(".confirmation").hidden) return false;
          p.was = opened;
          p.timer = setTimeout(() => {
            p.long = true;
            toggle(true);
          }, 185);
          disposals.push(() => clearTimeout(p.timer));
        },
        move(p) {
          if (!opened) toggle(true);
          const i = hit(p.x + p.dx, p.y + p.dy);
          petals.forEach((b, j) => b.classList.toggle("hot", i === j));
        },
        end(p, no) {
          clearTimeout(p.timer);
          if (no) return toggle(false);
          const i = hit(p.x + p.dx, p.y + p.dy);
          if (p.axis && i >= 0) return record(options[i]);
          toggle(!p.axis && (p.long || !p.was));
        },
      });
      add.onclick = (e) => {
        if (!e.detail) {
          toggle(!opened);
          if (opened) petals[0].focus({ preventScroll: true });
        }
      };
      petals.forEach(
        (b, i) =>
          (b.onclick = () => {
            record(options[i]);
            add.focus({ preventScroll: true });
          }),
      );
      base
        .querySelectorAll(".simple-add")
        .forEach((b, i) => (b.onclick = () => record(options[i])));
      el.onkeydown = (e) => {
        if (e.key === "Escape") {
          $(".confirmation").hidden = true;
          toggle(false);
          add.focus({ preventScroll: true });
        }
      };
      toggle(false);
      refresh();
      const choose = [
        [0, () => toggle(true)],
        [600, () => petals[1].classList.add("hot")],
        [1000, () => record(options[1])],
      ];
      if (lab === "radial-actions") return choose;
      if (lab === "count-progress")
        return [
          [0, () => record(options[1])],
          [950, () => record(options[0])],
        ];
      if (lab === "hold-undo")
        return [
          [0, () => previewHold()],
          [1740, restore],
        ];
      return [...choose, [2080, () => previewHold()], [3900, restore]];
    }
    const sequence = [journal, portrait, meals, training][id]();
    el.append(status);
    let timers = [];
    function pause() {
      timers.forEach(clearTimeout);
      timers = [];
      cancelPreview();
      cancelPreview = () => {};
    }
    for (const node of [base, el])
      for (const ev of ["pointerdown", "keydown"])
        node.addEventListener(ev, pause, { capture: true, signal });
    return {
      play(done) {
        pause();
        timers = sequence.map(([time, fn]) => setTimeout(fn, time));
        timers.push(setTimeout(done, sequence.at(-1)[0] + 670));
      },
      pause,
      destroy() {
        pause();
        life.abort();
        disposals.forEach((fn) => fn());
        jobs.forEach(cancelAnimationFrame);
        el.remove();
        base.remove();
      },
    };
  }
  window.StudioScenes = { config, labs, mount };
})();
