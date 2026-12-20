import { editions } from "./editions.mjs";
import { localCollection } from "./collections.mjs";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, extname, join, resolve, sep } from "node:path";

export const families = {
  action: "按钮",
  buttons: "按钮",
  container: "容器",
  containers: "容器",
  "data-feedback": "数据反馈",
  navigation: "导航",
  selection: "选择",
  overlay: "浮层",
  input: "输入",
  media: "媒体",
  cards: "卡片",
  lists: "列表",
  charts: "图表",
  controls: "控件",
  notifications: "通知",
  agent: "智能体",
  receipt: "回执",
  layout: "页面布局",
};
export const states = {
  selection: "选中",
  selected: "选中",
  disclosure: "展开与收起",
  "same-object-expansion": "展开与收起",
  navigation: "导航切换",
  "source-detail-return": "进入与返回",
  playback: "播放",
  error: "错误与重试",
  "error-recovery": "错误与重试",
  return: "进入与返回",
  "value-change": "数值变化",
  idle: "默认",
  before_state: "变化前",
  after_state: "变化后",
  interruptibility: "中断",
  feedback: "即时反馈",
  loading: "加载",
  empty: "空状态",
  reorder: "重排",
  pressed: "按下",
  committed: "提交",
  "layout-change": "布局变化",
  drag: "拖动",
  pending: "处理中",
  success: "完成",
};
const styles = [
  ["包豪斯", /包豪斯|红黄蓝|bauhaus/i],
  ["便当格", /便当格|bento/i],
  ["编辑感", /杂志|编辑|editorial|排版/i],
  ["玻璃材质", /玻璃|glass|透明|半透/i],
  ["极简", /极简|minimal|白黑|黑白|monochrome/i],
  ["原生系统", /原生|native|系统风格/i],
  ["户外地图", /户外|topo|地图/i],
  ["数据密集", /数据工作台|密集|dashboard|terminal/i],
  ["柔和温暖", /温柔|暖色|gentle|warm/i],
  ["立体表现", /立体|3D|isometric/i],
  ["深色", /深色|暗色|dark/i],
  ["实验排版", /实验排版|swiss|大字/i],
];
const motionNames = {
  "paper-turn": "书页翻动",
  "expand-spread": "双页与单页",
  "origin-photo": "照片原位展开",
  "radial-reveal": "主题圆形扩散",
  "glass-lens": "液态玻璃透镜",
  "drop-tabs": "水滴吸附",
  "meal-stack": "跟手卡组",
  "flip-editor": "翻面编辑",
  "radial-actions": "弧形快捷菜单",
  "count-progress": "数字与进度联动",
  "hold-undo": "长按删除与撤销",
  "press-feedback": "按压反馈",
  "slide-confirm": "滑动确认",
  "velocity-snap": "速度吸附",
  "container-morph": "容器形态转换",
  "shared-card": "卡片连续展开",
  "reorder-list": "列表重排",
  "continuous-tabs": "连续标签切换",
  "interactive-chart": "交互式图表",
  "transient-notice": "轻量通知",
  "undo-timer": "限时撤销",
  "agent-lifecycle": "智能体任务周期",
  "success-receipt": "成功回执",
};
const stateCues = [
  ["展开与收起", /展开|收起|抽屉|手风琴|折叠|披露/],
  ["进入与返回", /打开详情|缩略图放大|返回|深度链接|直达|跳转/],
  ["导航切换", /标签|选项卡|导航|分段|切换/],
  ["滚动", /滚动|滚入|吸顶|视差/],
  ["选中", /复选|多选|单选|选中|选择/],
  ["拖动", /拖动|拖拽|重排|滑动|吸附/],
  ["加载", /加载|占位|缓冲/],
  ["错误与重试", /错误|失败|重试|校验/],
  ["空状态", /空状态|404/],
  ["即时反馈", /反馈|进度|确认|回执|复制/],
];
const sectionNames = {
  app: "App 样张",
  web: "网页样张",
  east: "中文与东亚",
  paradigm: "App 界面范式",
  info: "信息图",
  ppt: "演示文稿",
  xhs: "小红书",
};
const imageExtensions = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
]);

export const list = (value) =>
  Array.isArray(value)
    ? value.filter((item) => typeof item === "string" && item.length)
    : typeof value === "string" && value
      ? [value]
      : [];
const unique = (value) => [...new Set(value.filter(Boolean))];
export const inside = (root, file) =>
  file === root || file.startsWith(root + sep);
export const parse = (file, fallback) =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : fallback;
export function webUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : "";
  } catch {
    return "";
  }
}
export function platform(value) {
  if (/^(ios|iphone)$/i.test(value)) return "iOS";
  if (/^(ipad|ipados)$/i.test(value)) return "iPadOS";
  if (/^macos$/i.test(value)) return "macOS";
  if (/^(web|desktop-web|网站|网页)$/i.test(value)) return "Web";
  if (/^(wechat-miniprogram|mini-program|小程序)$/i.test(value))
    return "小程序";
  if (/^(android)$/i.test(value)) return "Android";
  if (/^(mobile|mobile-app|app|移动端|App 样张)$/i.test(value)) return "移动端";
  if (/^跨平台$/.test(value)) return value;
  return "未标注";
}
export function facets(values, labels) {
  return unique(list(values).map((s) => labels[s] || s));
}
function styleTags(title, cues) {
  return unique([
    ...list(cues),
    ...styles.filter(([, term]) => term.test(title)).map(([name]) => name),
  ]);
}
function keyframes(paths) {
  return paths
    .filter(
      (a) => a && a.file && imageExtensions.has(extname(a.file).toLowerCase()),
    )
    .slice(0, 6);
}
function trackedPath(root, file) {
  if (typeof file !== "string" || !file) return null;
  const absolute = resolve(root, file);
  return inside(root, absolute) && existsSync(absolute) ? absolute : null;
}
function evidence(file, start, end) {
  return file ? { file, start, end } : null;
}
function fields(card) {
  return (card.fields ?? [])
    .filter((f) => f && f.label && f.value != null)
    .map((f) => ({
      label: f.label,
      value: f.value,
      provenance: f.provenance,
    }));
}
function description(row) {
  return (
    row.local_frame_review ||
    row.observed ||
    row.fields?.find((f) => f.key === "explanation")?.value ||
    ""
  );
}
function common(row, batch) {
  const styles = styleTags(
    [row.title, ...list(row.topics)].join(" "),
    row.style_cues,
  );
  const interactions = unique([
    ...facets([...list(row.states), ...list(row.relationships)], states),
    ...stateCues
      .filter(([, test]) => test.test(row.title))
      .map(([name]) => name),
  ]);
  return {
    id: batch.id + ":" + row.id,
    title: row.title,
    contentKey: row.content_id,
    originalTitle: row.source_title,
    topics: list(row.topics),
    kind: "reference",
    collection: batch.id,
    source: row.author || batch.name || "设计学习库",
    sourceUrl: webUrl(row.source_url || row.canonical_locator),
    styles,
    platforms: unique(
      [...list(row.platform), ...list(row.platform_mentions)]
        .map(platform)
        .filter((p) => p !== "未标注"),
    ),
    components: facets(
      row.component_families ?? row.component_family,
      families,
    ),
    states: interactions,
    description: description(row),
    fields: fields(row),
    flags: unique([
      ...list(row.flags),
      ...list(row.quality_flags),
      ...list(row.source_uncertainties),
    ]),
    userSelected: row.user_selected === true || batch.user_selected === true,
    sourceRanges: row.source_ranges ?? [],
    media: [],
    evidenceGrade: row.evidence_grade || "source-reference",
    pageCues: list(row.page_cues ?? row.page_task),
  };
}
function recordPath(root, value) {
  return typeof value === "string" ? trackedPath(root, value) : null;
}
function addBatch(records, dataRoot, batch) {
  const file = recordPath(dataRoot, batch.catalog);
  if (!file) return;
  const doc = parse(file, {});
  const folder = dirname(file);
  const cards = Array.isArray(doc) ? doc : (doc.cards ?? doc.entries ?? []);
  for (const raw of cards) {
    if (!raw?.id || !raw.title) continue;
    const detailFile = recordPath(dataRoot, raw.card_path);
    const row = detailFile ? parse(detailFile, raw) : raw;
    const card = common(row, batch);
    const sourceTitle = row.source_title || "";
    if (
      !card.platforms.length &&
      /网页动效|网页设计|鼠标|网页交互/.test(sourceTitle + row.title)
    )
      card.platforms = ["Web"];
    if (
      !card.platforms.length &&
      /App|应用|相册|便当格|购票页/.test(sourceTitle + row.title)
    )
      card.platforms = ["移动端"];
    if (!card.platforms.length) card.platforms = ["未标注"];
    if (!card.states.length && row.profile === "ui_motion") {
      card.states = [
        /展开|抽屉|收回/.test(row.title)
          ? "展开与收起"
          : /过渡|转场|跳转/.test(row.title)
            ? "导航切换"
            : /滚动/.test(row.title)
              ? "滚动"
              : "状态变化",
      ];
    }
    const all = Array.isArray(row.media)
      ? row.media
      : row.media
        ? [row.media]
        : [];
    const stored = all
      .map((a) =>
        evidence(
          recordPath(dataRoot, a.local_path || a.path),
          a.start_ms,
          a.end_ms,
        ),
      )
      .filter(Boolean);
    const frames = (row.frames ?? []).map((a) =>
      evidence(trackedPath(folder, a.path), a.ms, a.end_ms),
    );
    card.media = [
      ...new Map(
        [...frames, ...stored]
          .filter((m) => m && assetType(m.file))
          .map((m) => [m.file, m]),
      ).values(),
    ];
    card.externalClipCount = row.clips?.length ?? 0;
    card.sourceRecord = detailFile ?? file;

    if (
      typeof row.content_id === "string" &&
      /^[a-f0-9-]{36}$/.test(row.content_id)
    ) {
      card.reportUrl = "https://memoflowai.com/content/" + row.content_id;
      card.clipReferences = (row.clips ?? [])
        .filter(({ asset_id }) => /^[a-f0-9-]{36}$/.test(asset_id))
        .map(({ asset_id, start_ms, end_ms }) => ({
          asset_id,
          start_ms,
          end_ms,
          url:
            "https://memoflowai.com/api/content/" +
            row.content_id +
            "/analysis/assets/" +
            asset_id,
        }));
    }
    for (const name of [
      "applicability",
      "do_not_copy",
      "inferred",
      "proposed",
      "target_experiment",
    ])
      if (row[name]) card.fields.push({ label: name, value: row[name] });
    records.push(card);
  }
}
function addStyles(records, stylesRoot) {
  for (const [section, name] of Object.entries(sectionNames)) {
    const dir = join(stylesRoot, section);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)
      .filter((n) => /^[0-9]+-.+\.html$/.test(n))
      .sort()) {
      const stem = file.slice(0, -5);
      const thumb = [".jpg", ".png", ".webp"]
        .map((ext) => join(dir, stem + ext))
        .find(existsSync);
      const sourceRecord = join(dir, file);
      const page = readFileSync(sourceRecord, "utf8");
      const title = (
        page.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
        stem.replace(/^\d+-/, "").replaceAll("-", " ")
      ).trim();
      const url = "";
      records.push({
        id: "studio:" + section + "/" + stem,
        title,
        kind: "style",
        collection: "studio",
        source: "Studio · " + name,
        sourceUrl: url,
        styles: unique([...styleTags(title + " " + stem), name]),
        platforms: [
          section === "app" || section === "paradigm"
            ? "移动端"
            : section === "web"
              ? "Web"
              : "跨平台",
        ],
        components: [
          /card|grid|bento|卡片|网格/i.test(stem + title) ? "卡片" : "页面布局",
        ],
        states: ["默认"],
        description: name + " · 原创设计样张",
        fields: [],
        flags: [],
        userSelected: false,
        sourceRanges: [],
        media: thumb ? [{ file: thumb }] : [],
        sourceRecord,
        evidenceGrade: "style-specimen",
        pageCues: [name],
      });
    }
  }
}
function addDemos(records, motionRoot) {
  const doc = parse(join(motionRoot, "catalog", "patterns.json"), []);
  for (const row of Array.isArray(doc) ? doc : (doc.patterns ?? [])) {
    if (!motionNames[row.id]) continue;
    const options = [
      {
        id: "motion:" + row.id,
        title: motionNames[row.id],
        kind: "motion",
        source: "UI Motion Studio",
      },
    ];
    if (
      [
        "press-feedback",
        "slide-confirm",
        "reorder-list",
        "continuous-tabs",
        "interactive-chart",
        "shared-card",
        "transient-notice",
      ].includes(row.id)
    ) {
      options.push({
        id: "component:" + row.id,
        title: motionNames[row.id],
        kind: "component",
        source: "组件演示",
      });
    }
    for (const entry of options)
      records.push({
        ...entry,
        collection: "motion",
        demoId: row.id,
        sourceUrl: "",
        styles: ["交互样例"],
        platforms: ["Web"],
        components: facets(row.components, families),
        states: facets([...list(row.states), ...list(row.scenarios)], states),
        description: row.intent,
        fields: [],
        flags: [],
        userSelected: false,
        sourceRanges: [],
        media: [],
        sourceRecord: join(motionRoot, "catalog", "patterns.json"),
        evidenceGrade: row.evidence_grade,
        pageCues: list(row.tags),
      });
  }
}
export function readCatalog({
  dataRoot,
  stylesRoot,
  motionRoot,
  sourcesFile,
  added,
}) {
  const records = [];
  for (const batch of parse(
    join(dataRoot, "library", "learning-index.json"),
    {},
  ).batches ?? [])
    addBatch(records, dataRoot, batch);
  addStyles(records, stylesRoot);
  editions(records, stylesRoot, motionRoot, parse);
  addDemos(records, motionRoot);
  for (const card of records.filter((row) => row.demoId)) {
    const file = join(stylesRoot, "motion", card.demoId + ".jpg");
    if (existsSync(file)) card.media = [{ file }];
    card.section = card.kind === "component" ? "组件交互" : "动效实验室";
    card.pageCues.push(
      ...({
        "paper-turn": ["翻页", "翻书", "相册", "相机"],
        "expand-spread": ["相册", "相机", "单页"],
        "glass-lens": ["透镜", "相机", "放大镜"],
        "drop-tabs": ["下拉框", "分段选择"],
        "flip-editor": ["编辑", "表单", "翻转"],
        "radial-actions": ["扇形菜单", "快捷操作"],
        "agent-lifecycle": ["加载", "重试"],
        "shared-card": ["展开", "相册"],
      }[card.demoId] || []),
    );
  }
  records.push(
    ...localCollection(dataRoot, {
      parse,
      addBatch,
      common,
      assetType,
      webUrl,
      inside,
    }),
  );
  for (const row of parse(sourcesFile, {}).sources ?? []) {
    const sourceUrl = webUrl(row.urls?.[0]);
    if (!sourceUrl) continue;
    records.push({
      id: "external:" + row.id,
      title: row.name,
      kind: "external",
      collection: "external",
      source: "外站入口",
      sourceUrl,
      platforms: facets(row.platforms, {
        web: "Web",
        ios: "iOS",
        macos: "macOS",
        ipados: "iPadOS",
        "wechat-miniprogram": "小程序",
      }),
      styles: [],
      components: row.role?.includes("components") ? ["组件目录"] : [],
      states: [],
      description: row.known_limit || row.access || "",
      fields: [],
      flags: [],
      userSelected: false,
      media: [],
      sourceRanges: [],
      sourceRecord: sourcesFile,
      evidenceGrade: "external-directory",
      pageCues: list(row.role),
    });
  }
  for (const card of records) {
    card.platforms = card.platforms.map((x) =>
      x === "platform-specific-by-skill" ? "跨平台" : x,
    );
    card.section ||= card.kind === "external" ? "外站资源" : "学习卡片";
    const text = [
      card.title,
      ...(card.topics || []),
      ...(card.pageCues || []),
    ].join(" ");
    card.channels = [card.kind];
    if (card.kind === "collection") card.channels.push("style");
    if (
      ["video", "reference", "method", "collection", "style-board"].includes(
        card.kind,
      )
    ) {
      if (/logo|图标|标志|负形|图形同构|品牌设计/i.test(text))
        card.channels.push("logo");
      if (/字体|字标|字形|题字|文字设计|共笔|字腔|汉字|书法|排版/.test(text))
        card.channels.push("letter");
    }
  }
  return [
    ...added.map((row) => ({
      ...row,
      channels: [
        "reference",
        ...(row.media.some((m) => assetType(m.file) === "video")
          ? ["video"]
          : []),
      ],
      local: true,
      section: "自己录入",
    })),
    ...records,
  ];
}
export function assetType(file) {
  if (
    extname(file).toLowerCase() === ".svg" ||
    imageExtensions.has(extname(file).toLowerCase())
  )
    return "image";
  return [".mp4", ".webm", ".mov"].includes(extname(file).toLowerCase())
    ? "video"
    : null;
}
export function publicRecord(card, detail = false) {
  const {
    libraryRoot,
    contentKey,
    sourceRecord,
    media,
    fields,
    clipReferences = [],
    ...out
  } = card;
  const visibleMedia = media.map(({ file, start, end }, index) => ({
    type: assetType(file),
    start,
    end,
    url: "/api/media/" + encodeURIComponent(card.id) + "/" + index,
  }));
  return {
    ...out,
    ...(detail ? { fields, clipReferences } : {}),
    media: detail
      ? visibleMedia
      : visibleMedia.filter((x) => x.type === "image").slice(0, 1),
    videoCount: visibleMedia.filter((x) => x.type === "video").length,
  };
}
export function candidateRecords(records, criteria = {}) {
  const keys = {
    style: "styles",
    platform: "platforms",
    component: "components",
    state: "states",
  };
  const query = String(criteria.query || "")
    .toLowerCase()
    .split(/[\s、，,]+/)
    .filter(Boolean);
  return records
    .filter((card) => {
      if (!criteria.kind && card.kind === "component") return false;
      if (
        criteria.kind &&
        !(card.channels || [card.kind]).includes(criteria.kind)
      )
        return false;
      if (criteria.section && card.section !== criteria.section) return false;
      if (criteria.featured && !card.userSelected) return false;
      for (const [k, key] of Object.entries(keys))
        if (criteria[k] && !card[key].includes(criteria[k])) return false;
      const corpus = [
        card.title,
        card.id,
        card.section,
        card.originalTitle,
        ...(card.topics || []),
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
      return query.every((word) => corpus.includes(word));
    })
    .sort(
      (a, b) =>
        +(b.userSelected === true) - +(a.userSelected === true) ||
        +(b.media.length > 0) - +(a.media.length > 0),
    );
}

export function shortlist(records, filters, brief = "") {
  const words = [
    ...new Set(
      (brief.toLowerCase().match(/[a-z0-9-]+|[一-龥]{2,}/g) || []).flatMap(
        (w) =>
          /^[a-z0-9]/.test(w)
            ? [w]
            : Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2)),
      ),
    ),
  ];
  const seen = new Set();
  return candidateRecords(records, filters)
    .map((c) => {
      const text = [
        c.title,
        c.section,
        ...c.pageCues,
        ...c.components,
        ...c.styles,
        c.description,
      ]
        .join(" ")
        .toLowerCase();
      const hits = words.filter((w) => text.includes(w));
      return {
        id: c.id,
        identity: c.demoId || c.id,
        score: hits.reduce(
          (n, w) => n + (c.title.toLowerCase().includes(w) ? 5 : 1),
          0,
        ),
        reason: hits.length
          ? "匹配任务中的「" + hits.slice(0, 4).join("、") + "」"
          : "来自当前筛选，待复核",
      };
    })
    .sort((a, b) => b.score - a.score)
    .filter((c) => {
      if (seen.has(c.identity)) return false;
      seen.add(c.identity);
      return true;
    })
    .slice(0, 12);
}
