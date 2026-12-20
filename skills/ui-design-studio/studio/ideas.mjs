import { typeOfLayout } from "./patterns.mjs";
import { sections } from "./model.mjs";

const terms = {
  form: "输入 表单 确认 提交 步骤 校验 恢复",
  gallery: "相册 照片 翻页 画册 摄影 图集 album gallery",
  story: "图文 详情 题图 展开 返回 照片",
  settings: "设置 账户 偏好 开关 选项 设置页",
  booking: "预约 场次 票券 时刻表 确认 余位 日程",
  capture: "粘贴 导入 输入 链接 提交 进度 任务 解析",
  records: "列表 折叠 任务 摘要 顺序 时间线",
  meals: "餐食 菜单 翻面 饮食",
  portrait: "人像 透镜 滤镜 光效",
  training: "训练 运动 记录 进度 圆环",
};
const parts = {
  menu: "筛选 选择 分段 导航 标签器 标签切换 菜单 选择器 浮层 面板 下拉",
  heading: "字体 层级 标题 文字 排版 字标 题字 字形 文本",
  action: "按钮 确认 回弹 收藏 撤销 按压 反馈 长按",
  result: "成功 回执 确认 结果 错误 重试 反馈",
  input: "控件 开关 分段 选中 复选框 勾选 表单",
  layout: "布局 展开 卡片 容器 媒体 列表 翻页",
};
const maps = {
  layout: {
    gallery: {
      "paper-turn": "book",
      "expand-spread": "book",
      "origin-photo": "grid",
      "meal-stack": "stack",
      "velocity-snap": "strip",
    },
    story: {
      "origin-photo": "cover",
      "shared-card": "spread",
      "flip-editor": "postcard",
    },
    capture: {
      "agent-lifecycle": "queue",
      "container-morph": "composer",
      "success-receipt": "inbox",
    },
    booking: {
      "shared-card": "tickets",
      "continuous-tabs": "agenda",
      "container-morph": "spotlight",
    },
    form: {
      "container-morph": "review",
      "continuous-tabs": "wizard",
      "success-receipt": "fields",
    },
    records: {
      "shared-card": "tiles",
      "container-morph": "records",
      "count-progress": "timeline",
    },
    settings: {
      "container-morph": "fold",
      "continuous-tabs": "inline",
      "press-feedback": "groups",
    },
    training: {
      "radial-actions": "training",
      "count-progress": "training",
      "hold-undo": "training",
    },
    meals: { "meal-stack": "meals", "flip-editor": "meals" },
    portrait: {
      "glass-lens": "portrait",
      "drop-tabs": "portrait",
      "radial-reveal": "portrait",
    },
  },
  heading: {},
  menu: {
    "drop-tabs": "segments",
    "continuous-tabs": "segments",
    "container-morph": "sheet",
  },
  input: { "continuous-tabs": "select", "press-feedback": "toggle" },
  action: {
    "press-feedback": "pulse",
    "hold-undo": "hold",
    "transient-notice": "save",
  },
  result: {
    "success-receipt": "receipt",
    "transient-notice": "inline",
    "agent-lifecycle": "inline",
  },
};
const cues = {
  book: /翻页|纸感|书页|翻书|手账|装订|paper.turn/i,
  stack: /卡组|叠放|堆叠|stack/i,
  strip: /胶片|连续滑|横向|轮播|横滑|横幅|carousel/i,
  grid: /一览|并排|四格|网格|选片|挑选|grid/i,
  list: /紧凑|列表|逐行/,
  heading: /标题/,
  editorial: /衬线|杂志|画册|书刊|题签|编辑感/,
  plain: /现代|简洁|黑体|清晰|无衬线|极简/,
  vertical: /竖排|题字|书法|东方|竖写/,
  popover: /下拉|浮动|弹出|桌面|弹窗/,
  sheet: /面板|抽屉|底部|单手|弹层/,
  segments: /分段|平铺|并排|常驻|标签切换|选项卡/,
  native: /原生|兼容|系统选择/,
  save: /轻触|轻量|即时|减少动效|无动画/,
  pulse: /弹性|回弹|按压|弹簧/,
  hold: /长按|防误触|防止误触/,
  cover: /全幅|大图|放大|题图/,
  spread: /对页|左右|图文并排/,
  postcard: /翻面|明信片|背面/,
  groups: /分组|分区/,
  inline: /紧凑|一屏|就地|原位|行内/,
  fold: /折叠|展开|收纳/,
  select: /分段|并排/,
  check: /勾选|复选/,
  toggle: /滑动|开关/,
  tickets: /余位|票|卡片|场次/,
  agenda: /时间|按日|时刻|日程/,
  spotlight: /海报|聚焦|推荐活动/,
  inbox: /批量|粘贴|输入框/,
  queue: /队列|逐条核对|失败重试|进度/,
  composer: /逐条添|整理链接|清单/,
  receipt: /回执|完成页|成功状态|结果页/,
  fields: /表单|一页|单页/,
  wizard: /逐步|分步|逐项/,
  review: /校对|核对/,
  timeline: /时间线|按序|步骤|进度/,
  records: /列表|行内|逐行/,
  tiles: /卡片|网格|看板|并排/,
};
export function ideaQuery(s, part) {
  const family = typeOfLayout(s.basedOn);
  const block = part.startsWith("block")
    ? s.blocks[Number(part.slice(5))]
    : null;
  return {
    part,
    kind: family === "scene" ? s.basedOn : family,
    title: s.title,
    brief: s.brief,
    platform: s.platform || "Web",
    group: block?.title,
    candidates: Object.entries(sections(s)[part][1]).map(([id, [label]]) => ({
      id,
      label,
    })),
    selected: [
      ...new Set(
        [
          s.reference,
          ...(s.picks || []).map((c) => c.id),
          ...(s.pinned || []).filter((r) => r.part === part).map((r) => r.id),
        ].filter(Boolean),
      ),
    ],
  };
}
const words = (t) => [...new Set((t || "").split(/\s+/).filter(Boolean))];
function phrases(text) {
  return (text.toLowerCase().match(/[a-z0-9-]{3,}|[一-龥]{2,}/g) || [])
    .flatMap((w) =>
      /^[a-z]/.test(w)
        ? [w]
        : Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2)),
    )
    .filter(
      (w) =>
        !/^(做一|一个|一下|需要|设计|用户|场景|项目|帮我|重构|页面|可以|好的|支持|我们|功能|保留|方式|展示|当前|风格|选择|操作)$/.test(
          w,
        ),
    );
}
// Keep opaque material identifiers on the server. Only the top matches receive public thumbnail URLs.
export function scoreReferences(records, query) {
  const { part, kind, candidates, selected = [], platform, group } = query;
  if (
    typeof part !== "string" ||
    (!Object.hasOwn(parts, part) && !/^block\d$/.test(part)) ||
    typeof kind !== "string" ||
    !Array.isArray(candidates) ||
    !candidates.length ||
    candidates.length > 20 ||
    !Array.isArray(selected)
  )
    return [];
  const subject = words(Object.hasOwn(terms, kind) ? terms[kind] : ""),
    tags = words(parts[part] || "");
  const requested = String(query.brief || "").slice(0, 540);
  const tokens = [
    ...new Set(
      phrases([group, query.title, requested].join(" ").slice(0, 700)),
    ),
  ];
  const linked = new Set(selected);
  const effects =
    part === "layout"
      ? Object.hasOwn(maps.layout, kind)
        ? maps.layout[kind]
        : {}
      : maps[part] || {};
  const data = [];
  for (const c of records) {
    if (!c || ["external", "component"].includes(c.kind)) continue;
    const name = c.title
      .split(/[\n。]/)[0]
      .slice(0, 55)
      .toLowerCase();
    const util = [
      "settings",
      "records",
      "capture",
      "form",
      "booking",
      "training",
    ].includes(kind);
    const uiHeading =
      /层级|编辑|排版|题签|标题|信息密度|阅读|文字宣言|极简|无衬线/.test(name);
    const displayHeading =
      ["letter"].includes(c.kind) || /衬线|字标|题字|中文设计|字体/.test(name);
    if (
      part === "heading" &&
      !linked.has(c.id) &&
      ((!uiHeading && (util || !displayHeading)) ||
        /标志|图标|logo|字母|印章|徽标/i.test(name))
    )
      continue;
    const cue = [
      name,
      ...(c.components || []),
      ...(c.states || []),
      ...(c.styles || []),
      ...(c.pageCues || []),
    ]
      .join(" ")
      .toLowerCase();
    const desc = String(c.description || "")
      .toLowerCase()
      .slice(0, 220);
    const hit = (xs) => xs.filter((t) => cue.includes(t));
    const domain = hit(subject),
      component = hit(tags),
      matched = hit(tokens),
      pinned = linked.has(c.id);
    const id = effects[c.demoId];
    const mapped =
      candidates.find((x) => x.id === id) ||
      candidates.find(
        (x) =>
          name.includes(x.label) ||
          (Object.hasOwn(cues, x.id) && cues[x.id].test(name)),
      );
    const exact = matched.filter((t) => name.includes(t));
    const other = tokens.filter((t) => desc.includes(t));
    const relevant =
      part === "heading"
        ? uiHeading || displayHeading
        : part === "layout"
          ? domain.length || exact.length || other.length > 1
          : component.length ||
            (group && phrases(group).some((t) => cue.includes(t)));
    if (!id && !pinned && !relevant && !(mapped && exact.length)) continue;
    if (part === "heading" && c.kind === "logo" && !pinned) continue;
    const w = part === "layout" ? domain : component;
    const focus = [...new Set([...exact, ...w, ...matched, ...other])].slice(
      0,
      3,
    );
    const priority = Boolean(c.userSelected),
      compatible = c.platforms?.includes(platform);
    const score =
      (part === "heading" && uiHeading ? 7 : 0) +
      (part === "heading" && c.kind === "letter" ? 6 : 0) +
      (pinned ? 36 : 0) +
      (id ? 14 : 0) +
      (mapped ? 5 : 0) +
      Math.min(exact.length, 3) * 5 +
      Math.min(matched.length, 4) * 1.5 +
      Math.min(2, w.length) * 2 +
      Math.min(2, domain.length) * 2 +
      (priority ? 4 : 0) +
      (compatible ? 2 : 0) +
      (c.media?.length ? 1 : 0) +
      Math.min(other.length, 2);
    const reason = [
      pinned ? "项目已选" : priority ? "用户精选" : "",
      focus.length
        ? "匹配「" + focus.join("、") + "」"
        : id
          ? "相关交互"
          : part === "heading"
            ? "字体与层级"
            : "",
    ]
      .filter(Boolean)
      .join(" · ");
    data.push({
      card: c,
      id: c.id,
      score,
      option: mapped?.id || null,
      reason,
      selected: pinned,
    });
  }
  const seen = new Set(),
    matches = [];
  for (const row of data.sort((a, b) => b.score - a.score)) {
    const identity = row.card.demoId || row.card.title;
    if (seen.has(identity)) continue;
    seen.add(identity);
    matches.push(row);
    if (matches.length === 9) break;
  }
  return matches;
}

const reasons = {
  book: "按顺序读照片，翻页时保留前后关系。",
  stack: "单张聚焦，拖动后仍看得到下一张。",
  strip: "频繁跳转时可直接点底片定位。",
  grid: "多张同时可见，便于挑选和比较。",
  list: "标题较多时适合逐行查看。",
  portrait: "拖动透镜，保留照片与光效的对应位置。",
  training: "快速记录后，进度和条目同步变化。",
  meals: "在同一张卡片上切换与编辑餐食。",
  sheet: "单手操作时，候选靠近屏幕下沿。",
  segments: "选项不多，平铺后无需反复打开。",
  popover: "把筛选收在标题旁，留出阅读空间。",
  native: "选项较多，可用系统控件逐项选择。",
  plain: "优先看清操作和字段，适合高频页面。",
  editorial: "让篇名和正文拉开层级。",
  vertical: "短标题适合竖排，给图片留出横向空间。",
  save: "操作频繁或容易撤回，轻触即可。",
  pulse: "收藏状态切换时提供短促反馈。",
  hold: "需要防止误触，按住再确认。",
  fields: "短表单让用户一次看到需要填写的内容。",
  wizard: "分步填写时也能返回修改。",
  review: "核对现有信息，按需展开。",
  records: "同类信息逐行对齐，选中后看细节。",
  timeline: "按先后关系组织步骤。",
  tiles: "摘要并排，适合对照不同内容。",
  inbox: "先一次粘贴多条链接，提交前核对数量。",
  queue: "需要逐条核对状态和失败项。",
  composer: "逐个收集，清单整理好后统一提交。",
  tickets: "先读场次与余位，再决定预约。",
  agenda: "用时刻定位活动，直接比较相邻场次。",
  spotlight: "单场介绍较多，适合先看一场再切换。",
  cover: "先放大主体，再向下读说明。",
  postcard: "同一张照片的故事可以放在背面。",
  spread: "同时查看照片和说明。",
  groups: "相关开关放在一起，减少逐行查找。",
  fold: "折叠暂时不用的分组，给长列表留出空间。",
  toggle: "即时生效的选项适合直接切换。",
  check: "批量核对时用勾选显示状态。",
  select: "两个互斥选项始终可见。",
  inline: "原位显示状态，保留上下文。",
  receipt: "完成后需核对信息，适合单独展示结果。",
};
export function rankOptions(s, part, references = [], reduced = false) {
  const [name, opts] = sections(s)[part];
  const q = s.brief;
  const task = typeOfLayout(s.basedOn),
    isUtility = ["booking", "capture", "settings", "records", "form"].includes(
      task,
    );
  const touch = /手机|移动端|单手|iOS|Android/i.test(q + " " + s.platform);
  const fallback = {
    layout: s.basedOn,
    heading: isUtility ? "plain" : "editorial",
    action: reduced ? "save" : "pulse",
    input: "toggle",
    result: task === "booking" ? "receipt" : "inline",
    menu:
      s.collections.length > 5
        ? "native"
        : s.collections.length < 4
          ? "segments"
          : touch
            ? "sheet"
            : "popover",
  }[part];
  return Object.entries(opts)
    .map(([id, value]) => {
      const exact = q.includes(value[0]),
        direct = Object.hasOwn(cues, id) && cues[id].test(q);
      const linked = references.filter((r) => r.option === id);
      const project = linked.some((r) => r.selected);
      const explicit = exact || direct;
      const first = linked[0];
      const authored = part.startsWith("block")
        ? s.blocks[Number(part.slice(5))]?.variants[Number(id)]
        : null;
      const fit = String(
        authored?.reason ||
          (id === "inline" && part === "layout"
            ? "紧凑排列，直接比较各项开关。"
            : reasons[id]) ||
          value[1],
      );
      const score =
        (exact ? 45 : direct ? 24 : 0) +
        (fallback === id ? 9 : 0) +
        (project ? 14 : 0) +
        Math.min(6, linked.length * 2) +
        (first?.featured ? 4 : 0) +
        (authored?.recommended ? 12 : 0) +
        ((s.demoId || s.art != null) && s[part] === id ? 32 : 0) -
        (reduced && !explicit && ["pulse", "postcard", "stack"].includes(id)
          ? 24
          : 0);
      return { id, value, score, reason: fit, source: first, part: name };
    })
    .sort((a, b) => b.score - a.score);
}
