import {
  families,
  moreLayouts,
  presets,
  inferLayout,
  results,
  settingInputs,
  typeOfLayout,
} from "./patterns.mjs";
export const palettes = {
  pine: ["松林", "#233c32", "#fff9e9", "#bace8d"],
  ink: ["墨蓝", "#172945", "#f9f3df", "#88b8e5"],
  clay: ["陶土", "#8d402d", "#fff0d7", "#e8ab76"],
  paper: ["米纸", "#f3eddb", "#283622", "#a27442"],
  violet: ["暮紫", "#443750", "#ffeccf", "#d896b0"],
  coal: ["石墨", "#1c1e22", "#ffffff", "#cde45b"],
};
export const layouts = {
  ...moreLayouts,
  book: ["纸感翻页", "沿装订线翻动，向上推成单页", "paper-turn"],
  stack: ["叠放相片", "横向拖动，下一张接手", "meal-stack"],
  strip: ["电影横幅", "左右滑动或点底片跳转", "origin-photo"],
  grid: ["四格画廊", "并排挑选，点图放大", "expand-spread"],
  list: ["紧凑列表", "逐行展开查看和选择", "reorder-list"],
  portrait: ["人像光效", "拖动透镜与选择光效", "glass-lens"],
  meals: ["餐食卡片", "滑动换餐，翻面编辑", "flip-editor"],
  training: ["训练圆环", "长按加号滑选项目", "radial-actions"],
};
export const menus = {
  popover: ["浮动列表", "从触发按钮向下展开", "⌄"],
  sheet: ["底部面板", "从下方升起，点空白收起", "▤"],
  segments: ["平铺选择", "所有选项始终可见", "◉ ○ ○"],
  native: ["原生选择", "使用系统控件", "↕"],
};
export const headings = {
  editorial: ["画册题签", "衬线标题与英文副题", "Aa"],
  plain: ["现代标题", "加粗无衬线字形", "黑"],
  vertical: ["竖排边款", "逐字直立排列", "山月"],
};
export const actions = {
  save: ["轻触收藏", "再次点击取消", "♡"],
  pulse: ["弹性反馈", "选中时短促回弹", "✺"],
  hold: ["长按确认", "按住 900 毫秒，提前松手取消", "◷"],
};
export const scenes = ["book", "portrait", "meals", "training"];
export function initial(plan = {}, ref = null) {
  const brief = String(
    plan.brief ||
      (plan.title
        ? "设计「" + plan.title + "」，保留主要内容和操作。"
        : "做一个旅行相册，能翻页、筛选相集，收藏喜欢的照片。"),
  );
  const task = [
    plan.sourceInfo?.title,
    plan.title,
    ref?.title,
    plan.brief || (!ref && !plan.sourceInfo && !plan.title ? brief : ""),
  ]
    .filter(Boolean)
    .join(" ");
  const detected = inferLayout(task);
  const sourceInputs = plan.sourceInfo?.inputs || [];
  const inferred =
    detected === "records" && sourceInputs.length ? "fields" : detected;
  const layout = Object.hasOwn(layouts, plan.layout) ? plan.layout : inferred;
  const preset = presets[typeOfLayout(layout)];
  const opts = {
    book: "远行手记",
    meals: "今日餐食",
    training: "运动记录",
    portrait: "人像光效",
    grid: "光影片段",
    stack: "瞬间收藏",
    strip: "沿途风景",
  };
  const title = String(
    plan.title ||
      plan.sourceInfo?.title ||
      preset?.title ||
      opts[layout] ||
      brief
        .replace(/^(请|帮我|给我|做|设计|重构|创建|新建|一个|一下|的)+/, "")
        .split(/[，。；,]/)[0]
        .slice(0, 12) ||
      "我的页面",
  );
  const arrays = (a, alt) =>
    Array.isArray(a) && a.length
      ? a.slice(0, 8).map((x) => String(x).slice(0, 180))
      : alt;
  const generic = layout === "list";
  const items = arrays(
    plan.items ||
      (typeOfLayout(layout) === "form" && sourceInputs.length
        ? sourceInputs
        : typeOfLayout(layout) === "records" && plan.sourceInfo
          ? [
              ...(plan.sourceInfo.headings || []),
              ...(plan.sourceInfo.actions || []),
            ]
          : null),
    preset?.items ||
      (generic
        ? ["本周推荐", "近期更新", "我的收藏", "稍后查看"]
        : ["山野来信", "沿海公路", "樱花小径", "风的形状"]),
  );
  const collections = arrays(
    plan.collections,
    preset?.collections ||
      (generic
        ? ["全部", "最近", "已收藏"]
        : ["第一辑", "海岸线", "樱花季", "山野间"]),
  );
  const blocks = Array.isArray(plan.blocks)
    ? plan.blocks
        .slice(0, 10)
        .filter(
          (b) =>
            typeof b?.title === "string" &&
            Array.isArray(b.variants) &&
            b.variants.length &&
            b.variants.length <= 12 &&
            b.variants.every(
              (v) =>
                v && typeof v.label === "string" && typeof v.html === "string",
            ),
        )
    : [];
  const standard = {
    meals: ["全部餐食", "加餐", "午餐"],
    portrait: ["原片", "暖阳", "柔雾", "黑白"],
    training: ["今天", "昨天", "前天"],
  }[layout];
  return {
    brief,
    title,
    mode:
      plan.mode === "redesign" || /重构|改版/.test(brief) ? "redesign" : "new",
    target: plan.target || "",
    layout: plan.layout === "custom" && blocks.length ? "custom" : layout,
    items,
    collections: plan.collections ? collections : standard || collections,
    blocks,
    ...Object.fromEntries(
      blocks.map((b, i) => [
        "block" + i,
        Object.hasOwn(b.variants, plan["block" + i]) &&
        /^\d+$/.test(plan["block" + i])
          ? String(plan["block" + i])
          : "0",
      ]),
    ),
    input: Object.hasOwn(settingInputs, plan.input) ? plan.input : "toggle",
    result: Object.hasOwn(results, plan.result) ? plan.result : "inline",
    details: arrays(plan.details, []),
    notes: arrays(plan.notes, []),
    eyebrow: String(plan.eyebrow || "").slice(0, 64),
    submitLabel: String(
      plan.submitLabel || plan.sourceInfo?.actions?.[0] || "提交",
    ).slice(0, 36),
    platform: String(plan.platform || "Web").slice(0, 64),
    pinned: [],

    menu: Object.hasOwn(menus, plan.menu)
      ? plan.menu
      : /底部|弹层/.test(brief)
        ? "sheet"
        : /平铺|分段/.test(brief)
          ? "segments"
          : "popover",
    heading: Object.hasOwn(headings, plan.heading)
      ? plan.heading
      : /竖排/.test(brief)
        ? "vertical"
        : "editorial",
    action: Object.hasOwn(actions, plan.action)
      ? plan.action
      : /长按/.test(brief)
        ? "hold"
        : "pulse",
    palette: Object.hasOwn(palettes, plan.palette)
      ? plan.palette
      : /墨蓝|蓝色/.test(brief)
        ? "ink"
        : /浅色|米白/.test(brief)
          ? "paper"
          : /深色|暗黑/.test(brief)
            ? "coal"
            : "pine",
    reference: ref?.id || null,
    refTitle: ref?.title || "",
    basedOn: layout,
    picks: Array.isArray(plan.picks) ? plan.picks : [],
  };
}
export function sections(s) {
  const custom = s.layout === "custom";
  const out = custom
    ? {}
    : { heading: ["标题样式", headings], menu: ["下拉筛选", menus] };
  const family = typeOfLayout(s.basedOn);
  if (["settings", "capture", "form"].includes(family)) delete out.menu;
  if (family === "story" && out.menu) out.menu[0] = "照片切换";
  if (family === "booking" && out.menu) out.menu[0] = "日期筛选";
  const candidates = [s.basedOn, ...(families[family] || families.gallery)];
  if (["portrait", "meals", "training"].includes(s.basedOn))
    candidates.splice(1, 3);
  const variants = Object.fromEntries(
    [...new Set(candidates)].map((k) => [k, layouts[k]]),
  );
  if (s.demoId) variants.lab = [s.refTitle, "直接操作实验室中的示例", s.demoId];
  if (s.art != null) variants.art = [s.refTitle, "试用所选设计", "◇"];
  if (!custom) out.layout = ["内容展示", variants];
  s.blocks.forEach((b, i) => {
    out["block" + i] = [
      b.title,
      Object.fromEntries(
        b.variants.map((v, j) => [
          j,
          [v.label, "项目候选 " + (j + 1), "0" + (j + 1)],
        ]),
      ),
    ];
  });
  if (!custom) {
    if (family === "settings") out.input = ["控件样式", settingInputs];
    else if (["booking", "capture", "form"].includes(family))
      out.result = ["结果反馈", results];
    else out.action = ["操作反馈", actions];
  }
  return out;
}
export function colors(s) {
  if (s.palette !== "custom") return palettes[s.palette];
  const rgb = s.color
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return [
    "自选",
    s.color,
    rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179
      ? "#111111"
      : "#ffffff",
    "#c5d5a4",
  ];
}
export function describe(s) {
  const parts = Object.entries(sections(s)).map(([k, [label, opts]]) => ({
    part: k,
    name: label,
    id: s[k],
    label: opts[s[k]][0],
    behavior: opts[s[k]][1],
  }));
  const [palette, surface, foreground, accent] = colors(s);
  const selectedBlocks = s.blocks.map((b, i) => ({
    title: b.title,
    selected: b.variants[Number(s["block" + i])],
  }));
  const choices = {
    parts,
    palette,
    surface,
    foreground,
    accent,
    selectedBlocks,
    references: s.pinned || [],
  };
  const prompt = [
    "$ui-design-studio $ui-motion-studio 请按我确认的方案实现「" +
      s.title +
      "」" +
      (s.mode === "redesign" ? "的页面重构" : "的新功能") +
      "。",
    s.target ? "目标页面 " + s.target : "",
    s.brief,
    s.refTitle ? "参考「" + s.refTitle + "」(" + s.reference + ")" : "",
    ...(s.picks || []).map((c) => "项目参考　" + c.title + " (" + c.id + ")"),
    ...(s.pinned || []).map(
      (c) => "已选参考　" + c.title + " (" + c.id + ") · " + (c.reason || ""),
    ),
    ...(s.notes || []).map((x) => "保留　" + x),
    ...parts.map(
      (p) => "· " + p.name + "　" + p.label + "（" + p.behavior + "）",
    ),
    "配色　" +
      palette +
      "　底色 " +
      surface +
      "　文字 " +
      foreground +
      "　强调 " +
      accent,
    "保留现有业务逻辑、真实内容和未涉及的页面。示例图片和数值只用于试稿。实现后验证键盘、手势打断、返回、窄屏和减少动态效果。",
  ]
    .filter(Boolean)
    .join("\n");
  return { brief: s.brief, state: s, choices, prompt };
}
