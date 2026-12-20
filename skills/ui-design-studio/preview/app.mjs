import {
  createWorkbench,
  selectSection,
  selectSession,
  updateContact,
  submitBooking,
  resolveBooking,
  setMotionPreference,
  setViewport,
  statusLabel
} from "./model.mjs";
import { sections, sessions, directionOptions, references, qualityGates } from "./data.mjs";

const root = document.querySelector("#app");
const liveRegion = document.querySelector("#live-region");
let state = createWorkbench();
let motionDemoKey = 0;

const sessionById = (id) => sessions.find((session) => session.id === id);
const escapeHtml = (value) => String(value).replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[character]));

function announce(message) {
  liveRegion.textContent = "";
  requestAnimationFrame(() => { liveRegion.textContent = message; });
}

function header() {
  return `
    <header class="masthead">
      <div class="masthead-mark" aria-hidden="true"><span>界</span><span>面</span></div>
      <div class="masthead-title">
        <p class="kicker">UI DESIGN STUDIO · 本地实验版 01</p>
        <h1>界面设计<br><em>工作台</em></h1>
        <p class="lede">从同一个活动预约需求出发，比较两种设计方向，再试一次报名、失败与重试。</p>
      </div>
      <div class="masthead-controls" aria-label="预览环境">
        <button class="control-chip" type="button" data-action="toggle-motion" aria-pressed="${state.motionPreference === "reduced"}">
          <span class="chip-label">动态效果</span>
          <strong>${state.motionPreference === "reduced" ? "减少" : "正常"}</strong>
        </button>
        <button class="control-chip" type="button" data-action="toggle-theme" aria-pressed="${state.theme === "night"}">
          <span class="chip-label">纸面</span>
          <strong>${state.theme === "night" ? "夜读" : "米白"}</strong>
        </button>
        <button class="control-chip" type="button" data-action="toggle-viewport" aria-pressed="${state.viewport === "narrow"}">
          <span class="chip-label">预览宽度</span>
          <strong>${state.viewport === "narrow" ? "窄屏" : "宽屏"}</strong>
        </button>
      </div>
    </header>`;
}

function navigation() {
  return `
    <nav class="section-nav" aria-label="工作台区域">
      ${sections.map((section) => `
        <button type="button" class="nav-item ${state.section === section.id ? "is-active" : ""}" data-section="${section.id}" aria-current="${state.section === section.id ? "page" : "false"}">
          <span class="nav-index">${section.index}</span>
          <span><strong>${section.label}</strong><small>${section.hint}</small></span>
        </button>`).join("")}
      <div class="nav-note">
        <span>当前切片</span>
        <strong>活动预约</strong>
        <small>浏览器范围 · 演示数据</small>
      </div>
    </nav>`;
}

function directionPreview(option) {
  if (option.id === "archive") {
    return `<div class="mini-page archive-mini" aria-hidden="true">
      <span class="mini-stamp">周末<br>档案</span><span class="mini-rule"></span>
      <span class="mini-title">把城市<br>装进一天</span><span class="mini-list"></span><span class="mini-list short"></span>
    </div>`;
  }
  return `<div class="mini-page timetable-mini" aria-hidden="true">
    <span class="board-code">WEEK / 24</span><span class="board-time">10:30</span>
    <span class="board-line"></span><span class="board-time lower">14:30</span><span class="board-dot"></span>
  </div>`;
}

function directionsView() {
  return `
    <section class="view view-directions" aria-labelledby="view-title">
      <div class="view-heading">
        <p class="section-number">01 / DIRECTION</p>
        <h2 id="view-title">先选择一种<br>看待问题的方式</h2>
        <p>两个方案解决同一个预约任务，但信息节奏和情绪完全不同。方向不是换一套颜色，而是决定什么先被看见、什么感觉合适。</p>
      </div>
      <div class="direction-grid">
        ${directionOptions.map((option) => `
          <article class="direction-card ${option.selected ? "is-selected" : ""}">
            <div class="direction-art">${directionPreview(option)}</div>
            <div class="direction-copy">
              <div class="direction-label"><span>${option.label}</span>${option.selected ? "<strong>已采用</strong>" : "<small>对照方案</small>"}</div>
              <h3>${option.thesis}</h3>
              <ul>${option.traits.map((trait) => `<li>${trait}</li>`).join("")}</ul>
            </div>
          </article>`).join("")}
      </div>
      <aside class="decision-strip"><strong>选择理由</strong><span>预约是一段值得期待的周末计划，而不是后台任务；“周末档案”能容纳更多内容温度，同时保留明确的下一步。</span></aside>
    </section>`;
}

function referencesView() {
  return `
    <section class="view" aria-labelledby="view-title">
      <div class="view-heading compact">
        <p class="section-number">02 / REFERENCES</p>
        <h2 id="view-title">参考不是答案<br>它只提供证据</h2>
        <p>每条参考同时记录适用边界与授权范围。能看到，不代表能采集；能学习，不代表能照搬。</p>
      </div>
      <div class="reference-ledger">
        ${references.map((item, index) => `
          <article class="reference-row">
            <div class="reference-seal"><span>${String(index + 1).padStart(2, "0")}</span>${item.type}</div>
            <div class="reference-title"><h3>${item.title}</h3><p>${item.why}</p></div>
            <dl>
              <div><dt>适用场景</dt><dd>${item.applies}</dd></div>
              <div><dt>不要照搬</dt><dd>${item.avoid}</dd></div>
              <div><dt>授权范围</dt><dd>${item.rights}</dd></div>
            </dl>
          </article>`).join("")}
      </div>
      <div class="source-policy"><span aria-hidden="true">※</span><p><strong>准入规则：</strong>来源、授权、适用性、观察与推断必须齐全；权限未知时按未授权处理。</p></div>
    </section>`;
}

function bookingStatus() {
  const selected = sessionById(state.booking.selectedSession);
  const status = state.booking.status;
  if (status === "confirmed") {
    return `<div class="result-panel success" tabindex="-1" data-result-focus>
      <span class="result-mark" aria-hidden="true">✓</span>
      <p class="eyebrow">预约已写入演示档案</p>
      <h3>${selected.day} ${selected.time}</h3>
      <p>${selected.title} · ${escapeHtml(state.booking.contactDraft || "未填写姓名")}</p>
      <button type="button" class="text-action" data-action="change-selection">更换场次</button>
    </div>`;
  }
  return `<div class="booking-summary ${status}" aria-busy="${status === "submitting"}">
    <div>
      <p class="eyebrow">你的选择</p>
      <h3>${selected ? `${selected.day} · ${selected.time}` : "还没有选择场次"}</h3>
      <p>${selected ? selected.title : "先从左侧挑一个适合的时间"}</p>
    </div>
    <label class="field-label" for="contact-name">怎么称呼你</label>
    <input id="contact-name" name="contact-name" autocomplete="name" value="${escapeHtml(state.booking.contactDraft)}" placeholder="例如：林若安" ${status === "submitting" ? "disabled" : ""}>
    ${state.booking.error ? `<div class="error-summary" role="alert" tabindex="-1" data-error-focus><strong>这次没有提交成功</strong><span>${state.booking.error}</span></div>` : ""}
    ${status === "submitting" ? `
      <div class="simulation-panel">
        <span class="busy-line"><i></i>正在模拟提交</span>
        <p>选择一个结果，检查界面是否能正确恢复。</p>
        <div><button type="button" data-action="simulate-failure">模拟失败</button><button type="button" data-action="simulate-success">模拟成功</button></div>
      </div>` : `
      <button type="button" class="primary-action" data-action="${status === "failed" ? "retry" : "submit"}">${status === "failed" ? "保留选择并重试" : "确认演示预约"}</button>`}
    <small class="data-note">演示数据 · 不会发送真实预约</small>
  </div>`;
}

function interactionView() {
  return `
    <section class="view interaction-view" aria-labelledby="view-title">
      <div class="view-heading compact">
        <p class="section-number">03 / INTERACTION</p>
        <h2 id="view-title">把失败也<br>走一遍</h2>
        <p>选择、提交、失败、保留输入、重试和成功都必须真实发生。失败后保留用户已经做过的决定。</p>
      </div>
      <div class="booking-workspace">
        <div class="session-list" aria-label="可预约场次">
          <div class="list-caption"><span>周末体验活动</span><small>3 个场次 · 演示数据</small></div>
          ${sessions.map((session) => {
            const selected = state.booking.selectedSession === session.id;
            return `<button type="button" class="session-card ${selected ? "is-selected" : ""}" data-session="${session.id}" aria-pressed="${selected}" ${state.booking.status === "submitting" ? "disabled" : ""}>
              <span class="session-date"><strong>${session.day}</strong><b>${session.time}</b></span>
              <span class="session-info"><strong>${session.title}</strong><small>${session.audience}</small></span>
              <span class="session-capacity">余 ${session.remaining}<i aria-hidden="true">→</i></span>
            </button>`;
          }).join("")}
        </div>
        ${bookingStatus()}
      </div>
    </section>`;
}

function motionView() {
  return `
    <section class="view" aria-labelledby="view-title">
      <div class="view-heading compact">
        <p class="section-number">04 / MOTION</p>
        <h2 id="view-title">动效要解释<br>发生了什么</h2>
        <p>同一个状态变化，用正常和减少动态效果两种方式表达。两者信息等价，但身体感受不同。</p>
      </div>
      <div class="motion-stage" data-demo-key="${motionDemoKey}">
        <article class="motion-spec">
          <div class="motion-demo normal-demo"><span class="demo-card back"></span><span class="demo-card front"><b>已选择</b><small>周六 · 14:30</small></span></div>
          <p class="eyebrow">NORMAL</p><h3>位置连续，220ms</h3><p>卡片轻微抬起，摘要从原位置接续出现；再次点击时，最新选择立即接管。</p>
        </article>
        <article class="motion-spec">
          <div class="motion-demo reduced-demo"><span class="demo-card front"><b>已选择</b><small>周六 · 14:30</small></span></div>
          <p class="eyebrow">REDUCED</p><h3>无位移，80ms</h3><p>描边和文字状态直接更新，仅保留极短淡入；重要信息不依赖移动才能理解。</p>
        </article>
      </div>
      <button type="button" class="replay-action" data-action="replay-motion"><span aria-hidden="true">↻</span> 重新演练两种状态</button>
      <div class="motion-contract">
        <div><span>触发</span><strong>SELECT_SESSION</strong></div><div><span>连续性锚点</span><strong>场次卡片</strong></div><div><span>打断规则</span><strong>最新选择立即接管</strong></div><div><span>性能边界</span><strong>不做持续背景动画</strong></div>
      </div>
    </section>`;
}

function qualityView() {
  const complete = qualityGates.filter((gate) => gate.status === "PASS").length;
  return `
    <section class="view" aria-labelledby="view-title">
      <div class="view-heading compact quality-heading">
        <div><p class="section-number">05 / QUALITY</p><h2 id="view-title">没有证据<br>就不打绿勾</h2></div>
        <div class="score-disc" aria-label="示例的 5 个验证关卡中 ${complete} 个已通过"><strong>${complete}<span>/5</span></strong><small>关卡已有证据</small></div>
      </div>
      <div class="gate-list">
        ${qualityGates.map((gate) => `
          <article class="gate-row status-${gate.status.toLowerCase().replaceAll("_", "-")}">
            <span class="gate-id">${gate.id}</span><div><h3>${gate.label}</h3><p>${gate.note}</p></div><strong class="status-badge">${statusLabel(gate.status)}</strong>
          </article>`).join("")}
      </div>
      <div class="evidence-boundary">
        <p class="eyebrow">当前证据边界</p>
        <h3>示例报告仅覆盖当前预约原型。</h3>
        <p>当前证据只覆盖本地浏览器纵向切片；不代表原生平台、真机或生产环境已经通过。</p>
      </div>
    </section>`;
}

function currentView() {
  return ({ directions: directionsView, references: referencesView, interaction: interactionView, motion: motionView, quality: qualityView })[state.section]();
}

function render({ focusSelector } = {}) {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.dataset.motion = state.motionPreference;
  root.innerHTML = `<div class="workbench-shell" data-viewport="${state.viewport}">${header()}<div class="workbench-body">${navigation()}<main id="workbench-main" tabindex="-1">${currentView()}</main></div><footer><span>UI DESIGN STUDIO / 2026</span><span>本地运行 · 无外部请求 · 演示数据</span></footer></div>`;
  // The new DOM is ready. A deferred focus can interrupt the user's next keypress.
  if (focusSelector) {
    const target = root.querySelector(focusSelector);
    if (target?.id === "view-title") target.tabIndex = -1;
    target?.focus();
  }
}

root.addEventListener("click", (event) => {
  const sectionButton = event.target.closest("[data-section]");
  if (sectionButton) {
    state = selectSection(state, sectionButton.dataset.section);
    render({ focusSelector: "#view-title" });
    return;
  }
  const sessionButton = event.target.closest("[data-session]");
  if (sessionButton) {
    state = selectSession(state, sessionButton.dataset.session);
    announce(`已选择${sessionById(sessionButton.dataset.session).day}${sessionById(sessionButton.dataset.session).time}场次`);
    render({ focusSelector: `[data-session="${sessionButton.dataset.session}"]` });
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "toggle-motion") state = setMotionPreference(state, state.motionPreference === "normal" ? "reduced" : "normal");
  if (action === "toggle-theme") state = { ...state, theme: state.theme === "paper" ? "night" : "paper" };
  if (action === "toggle-viewport") state = setViewport(state, state.viewport === "wide" ? "narrow" : "wide");
  if (action === "submit" || action === "retry") state = submitBooking(state); // SUBMIT / RETRY
  if (action === "simulate-failure") state = resolveBooking(state, "failure"); // REJECT
  if (action === "simulate-success") state = resolveBooking(state, "success"); // CONFIRM
  if (action === "change-selection") state = { ...state, booking: { ...state.booking, status: "selected", error: null } };
  if (action === "replay-motion") motionDemoKey += 1;
  const focusSelector = {
    "simulate-failure": "[data-error-focus]",
    "simulate-success": "[data-result-focus]",
    submit: "[data-action='simulate-failure']",
    retry: "[data-action='simulate-failure']",
    "change-selection": "[data-session][aria-pressed='true']"
  }[action] || `[data-action="${action}"]`;
  render({ focusSelector });
});

root.addEventListener("input", (event) => {
  if (event.target.matches("#contact-name")) state = updateContact(state, event.target.value);
});

render();

if (location.pathname.startsWith("/preview/")) document.querySelector(".home-link").hidden=false;
