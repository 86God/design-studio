import { sessions } from "../preview/data.mjs";
import { typeOfLayout } from "./patterns.mjs";
import { button, el, image, show } from "./widgets.mjs";

function group(cls, ...items) {
  const div = el("div", "", cls);
  div.append(...items);
  return div;
}

function story(box, s, m, change) {
  const i = m.collection % s.items.length,
    id = [0, 1, 5, 7][i % 4];
  const stories = [
    "沿松林的尽头往上走，风吹开云层，日光刚好落在雪线上。",
    "沿着海岸一路向南，等灯塔亮起再返回小镇。",
    "花瓣落在木阶上，转过这条小径就能看到屋檐。",
    "在风停下前走过长坡，记住午后麦田的光。",
  ];
  const pic = button("", () => show(id, s.items[i]), "story-image");
  pic.setAttribute("aria-label", "放大 " + s.items[i]);
  pic.append(image(id));
  const note = group(
    "story-text",
    el("small", "NO. 0" + (i + 1) + "　 /　 FIELD NOTES"),
    el("strong", s.items[i]),
    el("p", s.details[i] || stories[i % 4]),
  );
  if (s.layout === "postcard") {
    const card = button(
      "",
      () => {
        m.flipped = !m.flipped;
        card.classList.toggle("flipped", m.flipped);
        card.setAttribute("aria-pressed", String(m.flipped));
      },
      "postcard-flip",
    );
    card.setAttribute("aria-label", "翻看明信片");
    card.setAttribute("aria-pressed", String(!!m.flipped));
    card.classList.toggle("flipped", !!m.flipped);
    card.append(group("front", image(id), el("span", "翻到背面 ↗")), note);
    box.append(card);
  } else box.append(group("story-row", pic, note));
  const move = (d) => {
    m.flipped = false;
    change((i + d + s.collections.length) % s.collections.length);
  };
  const prev = button("←", () => move(-1), "icon-key"),
    next = button("→", () => move(1), "icon-key");
  prev.setAttribute("aria-label", "上一张照片");
  next.setAttribute("aria-label", "下一张照片");
  box.append(
    group(
      "story-page",
      prev,
      el(
        "small",
        String(i + 1).padStart(2, "0") +
          "　/　" +
          String(s.collections.length).padStart(2, "0"),
      ),
      next,
    ),
  );
  return {
    play(done) {
      move(1);
      done();
    },
  };
}
function settings(box, s, m) {
  m.checked ||= s.items.map((_, i) => i !== 1 && i !== 4);
  const groups =
    s.layout === "inline"
      ? [s.items]
      : Array.from({ length: Math.ceil(s.items.length / 2) }, (_, i) =>
          s.items.slice(i * 2, i * 2 + 2),
        );
  const summary = el("span"),
    refresh = () => {
      summary.textContent =
        m.checked.filter(Boolean).length + " / " + s.items.length + " 项已开启";
    };
  refresh();
  const head = group(
    "prefs-head",
    el("i", "Aa"),
    group("", el("b", "按你的习惯阅读"), summary),
  );
  box.append(head);
  const controls = [];
  groups.forEach((items, idx) => {
    const groupTitle =
      s.details[idx] || ["画面显示", "浏览方式", "动效与同步", "其他"][idx];
    const fold = s.layout === "fold",
      section = el(fold ? "details" : "section", "", "prefs-group");
    if (fold) {
      section.open = m["open" + idx] ?? idx === 0;
      section.ontoggle = () => (m["open" + idx] = section.open);
    }
    if (s.layout !== "inline")
      section.append(el(fold ? "summary" : "h3", groupTitle));
    items.forEach((label, j) => {
      const i = idx * 2 + j,
        item = group("pref-row", el("span", label));
      const control = button("", toggle, "pref-" + s.input);
      control.setAttribute("aria-label", label);
      control.setAttribute("role", s.input === "check" ? "checkbox" : "switch");
      function paint() {
        control.setAttribute("aria-checked", String(!!m.checked[i]));
        if (s.input === "select")
          control.replaceChildren(el("span", "关"), el("span", "开"));
        else
          control.textContent = s.input === "check" && m.checked[i] ? "✓" : "";
      }
      function toggle() {
        m.checked[i] = !m.checked[i];
        paint();
        refresh();
      }
      controls.push(control);
      paint();
      item.append(control);
      item.onclick = (e) => {
        if (!control.contains(e.target)) control.click();
      };
      section.append(item);
    });
    box.append(section);
  });
  return {
    play(done) {
      controls[0]?.click();
      done();
    },
  };
}
function booking(box, s, m) {
  const choices = sessions
    .map((entry, i) => ({ ...entry, title: s.items[i] || entry.title }))
    .filter((x) => !m.collection || x.day === s.collections[m.collection]);

  if (!choices.some((x) => x.id === m.id)) {
    m.id = null;
    m.status = "idle";
  }
  const listing = group("sessions"),
    status = group("sample-response"),
    input = el("input");
  status.setAttribute("aria-live", "polite");
  const contact = el("label", "怎么称呼你");
  input.setAttribute("aria-label", "怎么称呼你");
  input.placeholder = "例如 林若安";
  input.autocomplete = "off";
  input.value = m.contact || "";
  input.maxLength = 36;
  input.oninput = () => (m.contact = input.value);
  contact.append(input);
  const primary = button(
    "确认演示预约",
    () => {
      m.status = "pending";
      update();
      status.querySelector("button")?.focus({ preventScroll: true });
    },
    "sample-primary",
  );
  const form = group("sample-form", contact, primary);
  function select(entry) {
    m.id = entry.id;
    m.status = "idle";
    update();
  }
  function update() {
    const entry = choices.find((x) => x.id === m.id);
    const done = m.status === "success",
      pending = m.status === "pending";
    input.disabled = pending;
    primary.disabled = !entry;
    primary.textContent = m.status === "error" ? "重试预约" : "确认演示预约";
    primary.hidden = pending;
    form.hidden = done;
    const again = () => {
      m.status = "idle";
      update();
      listing.querySelector('[aria-pressed="true"]')?.focus();
    };
    const current = entry
      ? entry.title + "　" + entry.day + " " + entry.time
      : "";
    status.replaceChildren();
    if (pending) {
      const finish = (ok) => {
        m.status = ok ? "success" : "error";
        update();
        (ok ? status.querySelector("button") : primary).focus({
          preventScroll: true,
        });
      };
      status.append(
        el("strong", "正在模拟提交"),
        group(
          "sim",
          button("模拟失败", () => finish(false)),
          button("模拟成功", () => finish(true)),
        ),
      );
    } else if (done) {
      status.append(
        el("strong", "✓ 演示预约成功"),
        el("p", current + (m.contact ? " · " + m.contact : "")),
        button("更换场次", again, "text-button"),
      );
    } else if (m.status === "error") {
      status.append(el("strong", "模拟提交失败，已保留原有选择"));
    }
    status.className = "sample-response " + s.result + " " + m.status;
    listing.querySelectorAll("[data-session]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.session === m.id));
      b.disabled = pending || done;
    });
    if (s.layout === "spotlight") {
      const v = entry || choices[0];
      const poster = listing.querySelector(".event-poster");
      if (v)
        poster.replaceChildren(
          el("small", v.day + "　 /　 " + v.time),
          el("strong", v.title),
          el("span", v.audience + " · 余 " + v.remaining + " 位"),
        );
    }
  }
  if (s.layout === "spotlight") listing.append(group("event-poster"));
  for (const entry of choices) {
    const b = button("", () => select(entry), "ticket");
    b.dataset.session = entry.id;
    const date = group(
      "event-date",
      el("small", entry.day),
      el("b", entry.time),
    );
    const label = group(
      "event-text",
      el("strong", entry.title),
      el("small", entry.audience),
    );
    b.append(date, label, el("span", "余 " + entry.remaining));
    listing.append(b);
  }
  box.append(
    listing,
    form,
    status,
    el("small", "仅做交互预览，不会发送预约。", "sample-disclaimer"),
  );
  update();
  return {
    play(done) {
      listing.querySelector("button:enabled")?.click();
      done();
    },
  };
}
function capture(box, s, m) {
  const prompt = s.details[0] || "粘贴链接，整理成笔记和知识卡片";
  const hint = el("p", prompt, "sample-intro");
  m.urls ??= s.items.filter((x) => /^https?:\/\//i.test(x));
  m.failures ??= [];
  const editor = el("textarea");
  editor.rows = s.layout === "inbox" ? 4 : 2;
  editor.placeholder = s.details[1] || "在这里粘贴链接，每行一条";
  editor.setAttribute("aria-label", "粘贴链接");
  const incoming = () =>
    [
      ...new Set(editor.value.match(/https?:\/\/[^\s，。；、"'<>]+/gi) || []),
    ].slice(0, 30);
  const single = s.layout === "composer";
  editor.value = single ? m.singleDraft || "" : (m.draft ?? m.urls.join("\n"));
  const list = group("link-list"),
    counter = el("span", "", "link-count"),
    status = group("sample-response");
  status.setAttribute("aria-live", "polite");
  const reset = () => {
    m.status = "idle";
    m.failures = [];
  };
  function remove(i) {
    m.urls.splice(i, 1);
    m.draft = m.urls.join("\n");
    if (!single) editor.value = m.draft;
    reset();
    paint();
  }
  const add = button(
    "加入清单",
    () => {
      m.urls = [...new Set([...m.urls, ...incoming()])].slice(0, 30);
      m.draft = m.urls.join("\n");
      m.singleDraft = editor.value = "";
      reset();
      paint();
      editor.focus();
    },
    "link-add",
  );
  const submit = button(
    "开始导入",
    () => {
      m.status = "pending";
      paint();
      status.querySelector("button")?.focus({ preventScroll: true });
    },
    "sample-primary",
  );
  const history = el("details", "", "link-history");
  history.append(el("summary", "导入历史"), el("small", "暂无演示记录"));
  editor.oninput = () => {
    if (single) m.singleDraft = editor.value;
    else {
      m.draft = editor.value;
      m.urls = incoming();
      reset();
    }
    paint();
  };
  function paint() {
    const pending = m.status === "pending",
      failed = m.status === "error",
      done = m.status === "success";
    list.replaceChildren();
    m.urls.forEach((v, i) => {
      const trash = button("×", () => remove(i));
      trash.setAttribute("aria-label", "移除第 " + (i + 1) + " 条");
      trash.disabled = pending;
      const result = m.failures.includes(v)
        ? pending
          ? "重试中"
          : "待重试"
        : done || failed || (pending && m.failures.length)
          ? "已完成"
          : pending
            ? "处理中"
            : "待处理";
      const row = group(
        "link-line",
        el("small", String(i + 1).padStart(2, "0")),
        el("span", v),
        el("b", result),
        trash,
      );
      row.children[1].title = v;
      list.append(row);
    });
    counter.textContent = "已识别 " + m.urls.length + " 条";
    add.disabled =
      pending ||
      m.urls.length >= 30 ||
      !incoming().some((v) => !m.urls.includes(v));
    editor.disabled = pending;
    submit.disabled = !m.urls.length || pending;
    submit.textContent = failed
      ? "重试失败项"
      : pending
        ? "模拟导入中…"
        : done
          ? "继续导入"
          : "开始导入";
    submit.hidden = done;
    status.className = "sample-response " + s.result + " " + m.status;
    status.replaceChildren();
    if (pending) {
      function finish(ok) {
        m.status = ok ? "success" : "error";
        m.failures = ok ? [] : [m.urls.at(-1)];
        paint();
        (ok ? status.querySelector("button") : submit).focus({
          preventScroll: true,
        });
      }
      status.append(
        el("strong", "预览本次导入的结果"),
        group(
          "sim",
          button("模拟失败", () => finish(false)),
          button("模拟成功", () => finish(true)),
        ),
      );
    } else if (failed)
      status.append(el("strong", "1 条模拟失败，其余条目已保留。"));
    else if (done) {
      m.history = [...m.urls];
      status.append(
        el("strong", "✓ 已完成 " + m.urls.length + " 条模拟导入"),
        button(
          "再试一次",
          () => {
            m.urls = [];
            m.singleDraft = m.draft = editor.value = "";
            reset();
            paint();
            editor.focus();
          },
          "text-button",
        ),
      );
    }
    if (m.history)
      history.replaceChildren(
        el("summary", "导入历史（" + m.history.length + "）"),
        ...m.history.map((url) => el("p", url)),
      );
  }
  const control = group("input-status", counter);
  if (s.layout === "composer") control.append(add);
  const input = group("link-editor", editor, control);
  if (s.layout === "queue") box.append(hint, list, input);
  else box.append(hint, input, list);
  box.append(
    submit,
    status,
    history,
    el("small", "仅模拟处理，链接不会发往外部。", "sample-disclaimer"),
  );
  paint();
  return {
    play(done) {
      editor.focus();
      done();
    },
  };
}
function records(box, s, m) {
  const completed = (m.completed ??= s.items.map(
    (_, i) => i === s.items.length - 1,
  ));
  function draw() {
    box.replaceChildren();
    s.items.forEach((name, i) => {
      if (
        (m.collection === 1 && completed[i]) ||
        (m.collection === 2 && !completed[i])
      )
        return;
      const entry = el("details", "", "record");
      const summary = el("summary");
      summary.append(
        el("small", String(i + 1).padStart(2, "0")),
        el("b", name),
        el("span", completed[i] ? "✓" : "＋"),
      );
      entry.append(
        summary,
        el(
          "p",
          s.details[i] || name + " · " + (completed[i] ? "已完成" : "进行中"),
        ),
        button(
          completed[i] ? "恢复到进行中" : "标记完成",
          () => {
            completed[i] = !completed[i];
            draw();
          },
          "text-button",
        ),
      );
      box.append(entry);
    });
    if (!box.childElementCount) box.append(el("p", "当前筛选下暂无项目。"));
  }
  draw();
  return {
    play(done) {
      const first = box.querySelector("details");
      if (first) first.open = !first.open;
      done();
    },
  };
}
function form(box, s, m) {
  m.values ??= s.items.map(() => "");
  m.step = Math.max(0, Math.min(m.step || 0, s.items.length - 1));
  const wizard = s.layout === "wizard";
  function draw(focus = false) {
    box.replaceChildren();
    const fields = group("draft-fields"),
      response = group("sample-response " + s.result);
    response.setAttribute("aria-live", "polite");
    if (m.status === "success") {
      response.append(
        el("strong", "✓ 模拟提交完成"),
        button(
          "返回修改",
          () => {
            m.status = "idle";
            draw(true);
          },
          "text-button",
        ),
      );
      box.append(response);
      return;
    }
    if (wizard) {
      const steps = group("steps-preview");
      s.items.forEach((title, i) => {
        const step = button(String(i + 1), () => {
          m.step = i;
          draw(true);
        });
        step.disabled = m.status === "pending";
        step.setAttribute("aria-pressed", String(i === m.step));
        step.setAttribute("aria-label", "第 " + (i + 1) + " 步 " + title);
        steps.append(step);
      });
      box.append(steps);
    }
    for (const [i, name] of s.items.entries()) {
      if (wizard && m.step !== i) continue;
      const label = el("label", name);
      const input = el("input");
      input.value = m.values[i] || "";
      input.autocomplete = "off";
      input.maxLength = 90;
      input.placeholder = "输入示例文字";
      input.setAttribute("aria-label", name);
      if (/密码|密钥|验证码|口令|password|pin code|secret/i.test(name)) {
        input.disabled = true;
        input.placeholder = "敏感字段只作展示";
      }
      input.oninput = () => {
        m.values[i] = input.value;
        if (s.layout === "review")
          item.querySelector("summary").textContent =
            name + (input.value ? " · " + input.value : "");
      };
      label.append(input);
      const item = el(s.layout === "review" ? "details" : "div");
      if (s.layout === "review") {
        item.open = m.step === i;
        item.append(
          el("summary", name + (input.value ? " · " + input.value : "")),
        );
        item.ontoggle = () => {
          if (item.open) m.step = i;
        };
      }
      item.append(label);
      fields.append(item);
    }
    const row = group("submit-row");
    const more = wizard && m.step < s.items.length - 1;
    const submit = button(
      more
        ? "下一步"
        : m.status === "error"
          ? "重试提交"
          : "模拟" + s.submitLabel,
      () => {
        if (more) m.step++;
        else m.status = "pending";
        draw(true);
      },
      "sample-primary",
    );
    if (wizard && m.step > 0)
      row.append(
        button(
          "上一步",
          () => {
            m.step--;
            draw(true);
          },
          "step-back",
        ),
      );
    row.append(submit);
    if (m.status === "error")
      response.append(el("strong", "本次模拟失败，输入已保留。"));
    if (m.status === "pending") {
      const finish = (ok) => {
        m.status = ok ? "success" : "error";
        draw(true);
      };
      row.hidden = true;
      fields.inert = true;
      response.append(
        el("strong", "正在模拟提交"),
        group(
          "sim",
          button("模拟失败", () => finish(false)),
          button("模拟成功", () => finish(true)),
        ),
      );
    }
    box.append(
      fields,
      row,
      response,
      el("small", "仅供试稿，请使用模拟数据。", "sample-disclaimer"),
    );
    if (focus)
      (m.status === "pending"
        ? response.querySelector("button")
        : fields.querySelector("input:enabled")
      )?.focus({ preventScroll: true });
  }
  draw();
  return {
    play(done) {
      if (wizard) {
        m.step = (m.step + 1) % s.items.length;
        draw();
      } else box.querySelector("input:enabled")?.focus();
      done();
    },
  };
}
export function renderSample(root, s, m, change) {
  const family = typeOfLayout(s.layout),
    render = { story, settings, booking, capture, records, form }[family];
  const box = group("example " + family + " " + s.layout);
  if (family === "story") box.classList.add("field");
  root.append(box);
  return render(box, s, m, change);
}
