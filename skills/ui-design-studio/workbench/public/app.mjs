import { visual, usage } from "./visuals.mjs";
const $ = (id) => document.getElementById(id);
const byId = new Map();
const query = new URLSearchParams(location.search);
const kindLabels = {
  "": "全部",
  style: "风格样张",
  component: "组件",
  motion: "可操作动效",
  logo: "Logo 与图标",
  letter: "文字与排版",
  video: "视频与来源",
  reference: "学习拆解",
  method: "Skill 方法",
  external: "外站资源",
};
const fields = {
  style: ["风格", "styles"],
  platform: ["平台", "platforms"],
  component: ["组件", "components"],
  state: ["交互状态", "states"],
};
const criteria = {
  section: query.get("section") || "",
  kind: Object.hasOwn(kindLabels, query.get("kind")) ? query.get("kind") : "",
  query: query.get("q") || "",
};
let catalog = [];
let projects = [];
let projectId =
  query.get("project") || localStorage.getItem("design-exhibit-project") || "";
let page = query.get("view") === "project" ? "project" : "library";
let limit = 24;
let editingReference;
let pendingCase;
let currentCase;
let selectedBusy = false;
let toastTimer;

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "click") node.addEventListener("click", value);
    else if (key === "change") node.addEventListener("change", value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.filter((x) => x != null));
  return node;
}
function button(label, click, style = "button-secondary", extra = {}) {
  return el("button", {
    type: "button",
    class: "button " + style,
    text: label,
    click,
    ...extra,
  });
}
function option(value, text) {
  return el("option", { value, text });
}
function notice(message) {
  clearTimeout(toastTimer);
  const node = $("notice");
  node.textContent = message;
  node.hidden = false;
  toastTimer = setTimeout(() => {
    node.hidden = true;
  }, 4000);
}
async function api(path, payload) {
  const res = await fetch(
    path,
    payload === undefined
      ? undefined
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
  );
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "操作失败，请重试。");
  return data;
}
const project = () => projects.find((candidate) => candidate.id === projectId);
const caseLink = (id) => "/api/card/" + encodeURIComponent(id);
function projectName() {
  return project()?.name || "";
}

function updateUrl() {
  const params = new URLSearchParams();
  if (projectId) params.set("project", projectId);
  if (page === "project") params.set("view", "project");
  if (criteria.kind) params.set("kind", criteria.kind);
  if (criteria.section) params.set("section", criteria.section);
  if (criteria.query) params.set("q", criteria.query);
  if (currentCase) params.set("case", currentCase.id);
  history.replaceState({}, "", "/" + (params.size ? "?" + params : ""));
}
function thumbnail(card) {
  const thumb = card.media.find((m) => m.type === "image");
  const node = el("span", {
    class: "thumb is-" + card.kind + (card.kind === "style" ? " is-style" : ""),
  });
  if (card.art != null || card.kind === "method") node.append(visual(card));
  else if (thumb)
    node.append(
      el("img", {
        src: thumb.url,
        alt: card.title + "的参考画面",
        loading: "lazy",
        decoding: "async",
      }),
    );
  else
    node.append(
      el(
        "span",
        { class: "thumb-empty" + (card.demoId ? " is-motion" : "") },
        el("strong", {
          text: card.demoId
            ? card.title
            : card.kind === "external"
              ? "外站资源"
              : "原片参考",
        }),
      ),
    );
  if (card.demoId || card.videoCount || card.kind === "video")
    node.append(
      el("span", {
        class: "media-count",
        text: card.demoId
          ? "可操作"
          : card.videoCount
            ? card.videoCount + " 段视频"
            : card.section,
      }),
    );
  return node;
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    notice("已复制，可粘贴到 AI 对话中");
  } catch {
    window.prompt("请复制下面的内容", text);
  }
}
function cardNode(card, reason) {
  const selected = project()?.selected.includes(card.id) || false;
  const badges = el(
    "div",
    { class: "card-meta" },
    el("span", { text: card.source }),
  );
  if (card.userSelected)
    badges.append(el("span", { class: "badge", text: "用户精选参考" }));
  const chips = el(
    "div",
    { class: "chips" },
    ...[...card.platforms, ...card.styles, ...card.components]
      .filter((x) => x !== "未标注")
      .slice(0, 3)
      .map((x) => el("span", { class: "chip", text: x })),
  );
  const summary = el(
    "div",
    { class: "card-main" },
    badges,
    el("h3", { text: card.title }),
    chips,
  );
  const open = el(
    "button",
    {
      type: "button",
      class: "card-open",
      click: () => openCase(card.id),
      "aria-label": "查看 " + card.title,
    },
    thumbnail(card),
    summary,
  );
  const selectedButton = button(
    selected ? "已选入" : "选入项目",
    () => select(card.id),
    selected ? "chosen" : "button-secondary",
    {
      "aria-pressed": selected ? "true" : "false",
      "aria-label": selected
        ? "从项目移出 " + card.title
        : "选入项目 " + card.title,
    },
  );
  return el(
    "article",
    { class: "card" },
    open,
    reason ? el("p", { class: "reason", text: reason }) : null,
    el(
      "div",
      { class: "card-footer" },
      el("span", {
        class: "subtle",
        text: kindLabels[card.kind] || card.section,
      }),
      button("复制指令", () => copy(usage(card)), "text-button"),
      selectedButton,
    ),
  );
}
function hero() {
  $("visibility").textContent = catalog.some((c) => c.local)
    ? "本机资料已连接 · 录屏请用公开演示模式"
    : "Design Studio　/　参考库";
  const picks = [3, 4, 5]
    .map((i) => catalog.find((c) => c.kind === "style" && c.scene === i))
    .filter(Boolean);
  if (!picks.length)
    picks.push(...catalog.filter((card) => card.media[0]).slice(0, 3));
  $("hero-media").replaceChildren(
    ...picks.map((card) =>
      el(
        "figure",
        { class: "hero-image" },
        el("img", { src: card.media[0].url, alt: card.title }),
      ),
    ),
  );
}
function buildFacets() {
  $("facet-selects").replaceChildren(
    ...Object.entries(fields).map(([key, [label, bucket]]) => {
      const select = el(
        "select",
        {
          id: "facet-" + key,
          change: (event) => {
            criteria[key] = event.target.value;
            limit = 24;
            renderLibrary();
          },
        },
        option("", "全部" + label),
        ...[...new Set(catalog.flatMap((card) => card[bucket]))]
          .sort((a, b) => a.localeCompare(b, "zh-CN"))
          .map((value) => option(value, value)),
      );
      select.value = criteria[key] || "";
      return el("label", { for: select.id }, label, select);
    }),
  );
}
function matching() {
  const terms = criteria.query
    .trim()
    .toLowerCase()
    .split(/[\s、，,]+/)
    .filter(Boolean);
  const priority = (card) => {
    if (!criteria.kind) {
      if (card.kind === "style")
        return [11, 12, 13, 0, 3, 7, 8][card.scene] ?? 10;
      if (card.id === "logo:0") return 1;
      if (card.id === "letter:1") return 2;
      if (card.demoId === "radial-actions") return 4;
      if (card.id === "film:2") return 5;
      if (card.local && card.kind === "video" && card.videoCount) return 6;
    }
    if (card.kind === "video" && card.local && card.videoCount) return 16;
    if (card.kind === criteria.kind && card.art != null) return 12;
    if (card.kind === criteria.kind && card.local && card.media.length)
      return 18;
    if (card.kind === criteria.kind) return 22;
    if (criteria.kind === "style" && card.kind === "collection") return 23;
    return card.media.length ? 32 : 42;
  };
  return catalog
    .filter((card) => {
      if (!criteria.kind && card.kind === "component") return false;
      if (
        criteria.kind &&
        !(card.channels || [card.kind]).includes(criteria.kind)
      )
        return false;
      if (criteria.section && card.section !== criteria.section) return false;
      if (criteria.featured && !card.userSelected) return false;
      for (const [key, [, bucket]] of Object.entries(fields))
        if (criteria[key] && !card[bucket].includes(criteria[key]))
          return false;
      if (!terms.length) return true;
      const words = [
        card.id,
        card.originalTitle,
        card.section,
        ...(card.topics || []),
        card.title,
        card.source,
        card.description,
        ...card.styles,
        ...card.platforms,
        ...card.components,
        ...card.states,
        ...card.pageCues,
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((word) => words.includes(word));
    })
    .sort((a, b) => priority(a) - priority(b));
}
function renderLibrary() {
  const current = matching();
  $("result-count").textContent = "找到 " + current.length + " 项";
  $("kind-tabs").replaceChildren(
    ...Object.entries(kindLabels).map(([id, label]) =>
      el("button", {
        type: "button",
        text: label,
        "aria-pressed": String(criteria.kind === id),
        click: (e) => {
          criteria.kind = id;
          criteria.section = "";
          limit = 24;
          renderLibrary();
          if (!e.detail)
            $("kind-tabs").querySelector("[aria-pressed=true]").focus();
        },
      }),
    ),
  );
  const buckets = new Map();
  if (criteria.kind)
    for (const card of catalog)
      if (
        (card.channels || [card.kind]).includes(criteria.kind) &&
        card.section
      )
        buckets.set(card.section, 1 + (buckets.get(card.section) || 0));
  $("shelves").replaceChildren(
    ...(buckets.size > 1
      ? [
          ["", "全部系列"],
          ...[...buckets].map(([k, n]) => [k, k + " " + n]),
        ].map(([v, name]) =>
          button(
            name,
            () => {
              criteria.section = v;
              limit = 24;
              renderLibrary();
            },
            "shelf",
            { "aria-pressed": String(criteria.section === v) },
          ),
        )
      : []),
  );
  $("results").replaceChildren(
    ...(current.length
      ? current.slice(0, limit).map((card) => cardNode(card))
      : [
          el("div", {
            class: "empty",
            text: "没有符合条件的案例，试试调整搜索词或筛选项。",
          }),
        ]),
  );
  $("more").hidden = current.length <= limit;
  updateUrl();
}
function renderProject() {
  const item = project();
  $("project-title").textContent = item
    ? item.name + " · 项目参考"
    : "项目参考";
  $("project-brief").textContent = item?.brief || "";
  $("edit-project").hidden = !item;
  $("project-switcher").replaceChildren(
    ...projects.map((p) =>
      button(
        p.name,
        () => switchProject(p.id),
        p.id === projectId ? "chosen" : "button-secondary",
        { "aria-pressed": p.id === projectId ? "true" : "false" },
      ),
    ),
  );
  const box = $("project-content");
  if (!item) {
    box.replaceChildren(
      el("div", {
        class: "empty",
        text: "添加一个项目，把你选中的案例和 Codex 整理的候选放在一起。",
      }),
    );
    return;
  }
  const selected = item.selected.map((id) => byId.get(id)).filter(Boolean);
  const candidates = item.candidates
    .map((row) => ({ ...row, card: byId.get(row.id) }))
    .filter((row) => row.card);
  const chosenHeading = el(
    "div",
    { class: "project-toolbar" },
    el(
      "div",
      {},
      el("h2", { text: "已选参考" }),
      el("p", {
        class: "subtle",
        text: selected.length + " 个案例 · 供设计 Skill 读取",
      }),
    ),
    el(
      "div",
      { class: "inline" },
      el("a", {
        href: "/studio/?project=" + encodeURIComponent(item.id),
        class: "button button-accent",
        text: "用已选参考试稿",
      }),
      button("复制给 Codex", copyForCodex),
    ),
  );
  const candidateHeading = el(
    "div",
    { class: "project-toolbar" },
    el(
      "div",
      {},
      el("h2", { text: "候选案例" }),
      el("p", {
        class: "subtle",
        text: candidates.length + " 个案例 · 打开查看后可选入项目",
      }),
    ),
    button("用当前筛选填入候选", suggest),
  );
  box.replaceChildren(
    el(
      "section",
      { class: "project-board" },
      chosenHeading,
      selected.length
        ? el(
            "div",
            { class: "gallery" },
            ...selected.map((card) => cardNode(card)),
          )
        : el("p", {
            class: "project-hint",
            text: "从参考库或下方候选里选择。",
          }),
    ),
    el(
      "section",
      { class: "project-board" },
      candidateHeading,
      candidates.length
        ? el(
            "div",
            { class: "gallery" },
            ...candidates.map(({ card, reason }) => cardNode(card, reason)),
          )
        : el("p", {
            class: "project-hint",
            text: "告诉 Codex 你的任务，让它先筛选、看原素材并把理由写到这里。",
          }),
    ),
  );
}
function draw() {
  const library = page === "library";
  $("hero").hidden = $("library").hidden = !library;
  $("project-view").hidden = library;
  $("library-tab").setAttribute("aria-current", library ? "page" : "false");
  $("project-tab").setAttribute("aria-current", library ? "false" : "page");
  $("project-select").replaceChildren(
    option("", "选择项目"),
    ...projects.map((p) => option(p.id, p.name)),
    option("+", "添加项目…"),
  );
  $("project-select").value = projectId;
  $("top-picked").textContent = project()?.selected.length || 0;
  $("top-picked").hidden = !project()?.selected.length;
  if (library) renderLibrary();
  else renderProject();
  updateUrl();
}
function switchProject(id) {
  if (id === "+") {
    editProject();
    draw();
    return;
  }
  projectId = id;
  localStorage.setItem("design-exhibit-project", id);
  draw();
}
function replaceProject(updated) {
  const index = projects.findIndex((p) => p.id === updated.id);
  if (index < 0) projects.push(updated);
  else projects[index] = updated;
}
async function select(id) {
  if (selectedBusy) return;
  const item = project();
  if (!item) {
    pendingCase = id;
    return editProject();
  }
  const had = item.selected.includes(id);
  try {
    selectedBusy = true;
    replaceProject(
      await api("/api/selection", { project: item.id, id, selected: !had }),
    );
    draw();
    updateCaseSelection();
    notice(
      had
        ? "已从「" + item.name + "」移出"
        : "已放入「" + item.name + "」的项目参考",
    );
  } catch (e) {
    notice(e.message);
  } finally {
    selectedBusy = false;
  }
}
async function suggest() {
  const item = project();
  if (!item) return;
  try {
    replaceProject(
      await api("/api/suggest", { project: item.id, filters: criteria }),
    );
    renderProject();
    notice("候选清单已更新");
  } catch (e) {
    notice(e.message);
  }
}
async function copyForCodex() {
  const item = project();
  if (!item) return;
  const text =
    "请用 $ui-design-studio 继续当前项目。项目目录：" +
    item.root +
    "。请先读取我在设计展选好的项目参考，实际查看相关图片、视频或演示，再把用到的案例 ID 与借鉴理由留在项目设计记录。";
  try {
    await navigator.clipboard.writeText(text);
    notice("已复制项目提示，可粘贴到 Codex");
  } catch (e) {
    notice("无法写入剪贴板，请从当前项目调用设计技能。");
  }
}
function editProject(item) {
  const dialog = $("project-dialog");
  const form = $("project-form");
  form.reset();
  form.elements.root.value = item?.root || "";
  form.elements.root.readOnly = Boolean(item);
  form.elements.name.value = item?.name || "";
  form.elements.brief.value = item?.brief || "";
  $("project-form-title").textContent = item ? "编辑项目" : "添加项目";
  form.querySelector(".form-error").textContent = "";
  if (!dialog.open) dialog.showModal();
}
function editReference(item) {
  editingReference = item;
  const form = $("reference-form");
  form.reset();
  $("reference-form-title").textContent = item ? "编辑素材" : "录入素材";
  if (item) {
    form.elements.title.value = item.title;
    form.elements.url.value = item.sourceUrl;
    form.elements.style.value = item.styles.join("、");
    form.elements.platform.value = item.platforms[0];
    form.elements.component.value = item.components.join("、");
    form.elements.state.value = item.states.join("、");
    form.elements.note.value = item.description;
  }
  form.querySelector(".form-error").textContent = "";
  $("reference-dialog").showModal();
}
function displayText(value) {
  return typeof value === "string"
    ? value
    : typeof value === "object" && value
      ? JSON.stringify(value)
      : String(value ?? "");
}
function article(value) {
  const box = el("article", { class: "readable" });
  let code = null;
  for (const row of value.replace(/^---[\s\S]*?\n---/, "").split("\n")) {
    if (row.startsWith("```")) {
      if (code) code = null;
      else {
        code = el("pre", {});
        box.append(code);
      }
      continue;
    }
    if (code) {
      code.textContent += row + "\n";
      continue;
    }
    const t = row
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replaceAll("**", "")
      .replaceAll("`", "");
    if (!t.trim()) continue;
    if (/^#+ /.test(t)) box.append(el("h3", { text: t.replace(/^#+ /, "") }));
    else if (/^[-*] /.test(t)) box.append(el("p", { text: "• " + t.slice(2) }));
    else if (t.startsWith("|")) {
      if (!/^\|[ |:-]+$/.test(t))
        box.append(el("p", { text: t.slice(1, -1).split("|").join("　/　") }));
    } else if (
      box.lastChild?.tagName === "P" &&
      !box.lastChild.textContent.endsWith("。") &&
      !box.lastChild.textContent.endsWith(".")
    )
      box.lastChild.textContent += " " + t;
    else box.append(el("p", { text: t }));
  }
  return box;
}
function valueNode(value) {
  return Array.isArray(value)
    ? el("ul", {}, ...value.map((v) => el("li", { text: displayText(v) })))
    : el("p", { text: displayText(value) });
}
function timestamp(ms) {
  if (typeof ms !== "number") return "";
  return (
    String(Math.floor(ms / 60000)).padStart(2, "0") +
    ":" +
    String(Math.floor(ms / 1000) % 60).padStart(2, "0")
  );
}
function updateCaseSelection() {
  const b = $("case-select");
  if (b && currentCase) {
    const selected = project()?.selected.includes(currentCase.id) || false;
    b.textContent = selected ? "从项目移出" : "选入项目";
    b.setAttribute("aria-pressed", String(selected));
  }
}
async function openCase(id) {
  const dialog = $("case-dialog");
  const content = $("case-content");
  const requestKey = id + Date.now().toString();
  dialog.dataset.request = requestKey;
  content.replaceChildren(
    el(
      "div",
      { class: "case-wrap" },
      el("h2", { id: "case-title", text: "正在打开案例…" }),
    ),
  );
  if (!dialog.open) dialog.showModal();
  try {
    const card = await api(caseLink(id));
    if (!dialog.open || dialog.dataset.request !== requestKey) return;
    currentCase = card;
    updateUrl();
    const title = el(
      "div",
      { class: "dialog-heading" },
      el("h2", { id: "case-title", text: card.title }),
      el("button", {
        type: "button",
        class: "icon-button",
        text: "×",
        click: () => dialog.close(),
        "aria-label": "关闭案例",
      }),
    );
    const tags = el(
      "div",
      { class: "chips" },
      el("span", { text: card.source }),
      card.userSelected
        ? el("span", { class: "badge", text: "用户精选参考" })
        : null,
      ...[
        ...card.platforms,
        ...card.styles,
        ...card.components,
        ...card.states,
      ].map((x) => el("span", { class: "chip", text: x })),
    );
    const time = card.sourceRanges
      .map((r) =>
        [timestamp(r.start_ms), timestamp(r.end_ms)].filter(Boolean).join("–"),
      )
      .filter(Boolean)
      .join("、");
    const buttons = el(
      "div",
      { class: "inline" },
      button("选入项目", () => select(id), "button-accent", {
        id: "case-select",
      }),
      card.sourceUrl
        ? el("a", {
            href: card.sourceUrl,
            class: "button button-secondary",
            target: "_blank",
            rel: "noopener noreferrer",
            text: card.sourceLocator ? "打开抖音原片" : "打开来源",
          })
        : null,
      card.reportUrl
        ? el("a", {
            href: card.reportUrl,
            class: "button button-secondary",
            target: "_blank",
            rel: "noopener noreferrer",
            text: "打开 MemoFlow 证据",
          })
        : null,
      card.demoId
        ? el("a", {
            href: "/motion/?pattern=" + encodeURIComponent(card.demoId),
            class: "button button-secondary",
            target: "_blank",
            rel: "noopener",
            text: "在完整实验室打开",
          })
        : null,
      button("复制名称", () => copy(card.title)),
      button("复制指令", () => copy(usage(card))),
      el("a", {
        href: "/studio/?from=" + encodeURIComponent(card.id),
        text: "拿去试稿 ↗",
        class: "button button-secondary",
      }),
      card.scene != null
        ? el("a", {
            href: "/showcase/?case=" + card.scene,
            text: "操作对照",
            class: "button button-secondary",
          })
        : null,
      card.kind === "style"
        ? el("a", {
            href: "/api/specimen/" + encodeURIComponent(id),
            class: "button button-secondary",
            target: "_blank",
            rel: "noopener",
            text: "打开样张页面",
          })
        : null,
      card.collection === "personal"
        ? button("编辑素材", () => {
            dialog.close();
            editReference(card);
          })
        : null,
    );
    const media = el(
      "div",
      { class: "case-media" },
      ...card.media.map((asset) => {
        const poster =
          asset.type === "video"
            ? card.media
                .filter((x) => x.type === "image")
                .sort(
                  (a, b) =>
                    Math.abs((a.start || 0) - (asset.start || 0)) -
                    Math.abs((b.start || 0) - (asset.start || 0)),
                )[0]?.url
            : null;
        const image =
          asset.type === "video"
            ? el("video", {
                src: asset.url,
                poster,
                controls: true,
                preload: "none",
                playsinline: true,
              })
            : el(
                "a",
                { href: asset.url, target: "_blank", rel: "noopener" },
                el("img", {
                  src: asset.url,
                  alt: card.title + "的参考画面",
                  loading: "lazy",
                }),
              );
        const stamp = [timestamp(asset.start), timestamp(asset.end)]
          .filter(Boolean)
          .join("–");
        return el(
          "figure",
          {},
          image,
          stamp ? el("figcaption", { text: stamp }) : null,
        );
      }),
    );
    const detail = el("div", { class: "case-fields" });
    if (card.kind === "method") detail.classList.add("guide-book");
    const links = (card.related || [])
      .map((id) => byId.get(id))
      .filter(Boolean);
    const parent =
      card.kind === "reference" &&
      catalog.find((x) => x.related?.includes(card.id));
    const related = links.length
      ? el(
          "section",
          { class: "steps" },
          el("h3", {
            text: card.kind === "reference" ? "相关演示" : "同一来源的拆解",
          }),
          ...links.map((x) => button(x.title, () => openCase(x.id))),
        )
      : parent
        ? button("← " + parent.title, () => openCase(parent.id))
        : null;
    if (card.kind === "video" && card.media.length > 2) {
      const videos = [...media.children].filter((n) =>
        n.querySelector("video"),
      );
      const pictures = [...media.children].filter((n) =>
        n.querySelector("img"),
      );
      media.classList.add("film-archive");
      media.replaceChildren(
        ...[
          ["本地片段", videos],
          ["参考帧与图片", pictures],
        ]
          .filter(([, v]) => v.length)
          .map(([name, nodes]) =>
            el(
              "details",
              { open: true },
              el("summary", { text: name + " · " + nodes.length }),
              el("div", { class: "case-media" }, ...nodes),
            ),
          ),
      );
    }
    for (const field of card.fields)
      detail.append(
        el("h3", { text: field.label }),
        card.kind === "method" ? article(field.value) : valueNode(field.value),
      );
    const clips = card.clipReferences.map((clip) => {
      const range = [timestamp(clip.start_ms), timestamp(clip.end_ms)]
        .filter(Boolean)
        .join("–");
      return el("a", {
        href: clip.url,
        class: "button button-secondary",
        target: "_blank",
        rel: "noopener noreferrer",
        text: "看片段" + (range ? " " + range : ""),
      });
    });
    content.replaceChildren(
      el(
        "div",
        { class: "case-wrap" },
        title,
        tags,
        card.description
          ? el("p", { text: displayText(card.description) })
          : null,
        buttons,
        time ? el("p", { class: "case-time", text: "原片 " + time }) : null,
        card.demoId
          ? el("iframe", {
              src:
                "/motion/?embed=1&pattern=" + encodeURIComponent(card.demoId),
              title: card.title + "的可操作演示",
              class: "case-demo",
            })
          : null,
        card.art != null ? visual(card, true) : null,
        related,
        card.media.length && !card.demoId ? media : null,
        clips.length
          ? el(
              "section",
              {},
              el("h3", { text: "MemoFlow 视频片段" }),
              el("div", { class: "inline" }, ...clips),
              el("p", {
                class: "subtle",
                text: "使用已登录的 MemoFlow 浏览器打开。",
              }),
            )
          : null,
        detail,
        card.flags.length
          ? el("p", {
              class: "case-flags",
              text: "证据说明 · " + card.flags.join(" · "),
            })
          : null,
      ),
    );
    dialog.scrollTop = 0;
    updateCaseSelection();
  } catch (e) {
    content.replaceChildren(
      el(
        "div",
        { class: "case-wrap" },
        el("h2", { id: "case-title", text: "案例暂不可用" }),
        el("p", { text: e.message }),
        button("关闭", () => dialog.close()),
      ),
    );
  }
}
function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}
function readUpload(file) {
  if (!file || !file.size) return Promise.resolve(null);
  if (file.size > 24 * 1024 * 1024)
    return Promise.reject(Error("文件超过 24 MB。"));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(Error("未能读取文件。"));
    reader.onload = () =>
      resolve({ type: file.type, base64: String(reader.result).split(",")[1] });
    reader.readAsDataURL(file);
  });
}
function bindForm(id, save) {
  $(id).addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const error = form.querySelector(".form-error");
    const submit = form.querySelector('[type="submit"]');
    error.textContent = "";
    submit.disabled = true;
    try {
      await save(formData(form));
      form.closest("dialog").close();
    } catch (e) {
      error.textContent = e.message;
    } finally {
      submit.disabled = false;
    }
  });
}
bindForm("project-form", async (payload) => {
  const item = await api("/api/projects", payload);
  replaceProject(item);
  switchProject(item.id);
  const id = pendingCase;
  pendingCase = null;
  if (id) await select(id);
});
bindForm("reference-form", async (payload) => {
  payload.upload = await readUpload(payload.upload);
  if (editingReference) payload.id = editingReference.id;
  const saved = await api("/api/references", payload);
  await loadCatalog();
  criteria.kind = "reference";
  criteria.section = "";
  criteria.query = "";
  criteria.featured = false;
  for (const key of Object.keys(fields)) criteria[key] = "";
  $("search").value = "";
  $("featured").checked = false;
  page = "library";
  limit = 24;
  buildFacets();
  draw();
  notice("已保存为「用户精选参考」");
  setTimeout(() => openCase(saved.id), 0);
});
document
  .querySelectorAll("[data-close]")
  .forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog").close()),
  );
$("case-dialog").addEventListener("close", () => {
  currentCase = null;
  $("case-content").replaceChildren();
  updateUrl();
});
$("project-dialog").addEventListener("close", () => {
  pendingCase = null;
});
$("search").value = criteria.query;
$("search").addEventListener("input", (e) => {
  criteria.query = e.target.value;
  limit = 24;
  renderLibrary();
});
$("featured").addEventListener("change", (e) => {
  criteria.featured = e.target.checked;
  limit = 24;
  renderLibrary();
});
$("reset-filters").addEventListener("click", () => {
  criteria.section = "";
  criteria.query = "";
  criteria.featured = false;
  $("search").value = "";
  $("featured").checked = false;
  for (const key of Object.keys(fields)) {
    criteria[key] = "";
    $("facet-" + key).value = "";
  }
  limit = 24;
  renderLibrary();
});
$("more").addEventListener("click", () => {
  limit += 24;
  renderLibrary();
});
$("hero-search").addEventListener("click", () => {
  $("search").scrollIntoView({ block: "center" });
  $("search").focus();
});
$("project-select").addEventListener("change", (e) =>
  switchProject(e.target.value),
);
$("library-tab").addEventListener("click", () => {
  page = "library";
  draw();
});
$("project-tab").addEventListener("click", async () => {
  page = "project";
  try {
    projects = await api("/api/projects");
    draw();
  } catch (e) {
    notice(e.message);
  }
});
$("add-button").addEventListener("click", () => editReference());
$("new-project").addEventListener("click", () => editProject());
$("edit-project").addEventListener("click", () => editProject(project()));

async function loadCatalog() {
  catalog = await api("/api/catalog");
  byId.clear();
  for (const card of catalog) byId.set(card.id, card);
}
try {
  [, projects] = await Promise.all([loadCatalog(), api("/api/projects")]);
  if (!project() && projects.length === 1) projectId = projects[0].id;
  hero();
  buildFacets();
  draw();
  if (query.get("case")) openCase(query.get("case"));
} catch (e) {
  $("result-count").textContent = "案例暂不可用";
  $("results").replaceChildren(el("div", { class: "empty", text: e.message }));
}
