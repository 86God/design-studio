// Screen-level variants are grouped by task so a different layout keeps the same purpose.
export const families = {
  gallery: ["book", "stack", "strip", "grid", "list"],
  story: ["cover", "spread", "postcard"],
  settings: ["groups", "inline", "fold"],
  booking: ["tickets", "agenda", "spotlight"],
  capture: ["inbox", "queue", "composer"],
  records: ["records", "timeline", "tiles"],
  form: ["fields", "wizard", "review"],
};
export const moreLayouts = {
  cover: ["全幅题图", "放大一张照片，说明放在图下", "landscape"],
  spread: ["左右对页", "图片和文字各占一侧", "split"],
  postcard: ["旅行明信片", "翻面查看图片背后的故事", "card"],
  groups: ["分组设置", "按用途分组，直接切换", "groups"],
  inline: ["紧凑开关", "在一屏里比较所有选项", "rows"],
  fold: ["折叠面板", "逐组展开，保留修改过的值", "fold"],
  tickets: ["场次票卡", "活动名和余位一眼可见", "tickets"],
  agenda: ["时间轴", "按日期与时刻逐行比较", "time"],
  spotlight: ["焦点海报", "一次聚焦一场，直接切换", "poster"],
  fields: ["单页表单", "各项均可见，原地修改", "rows"],
  wizard: ["逐项填写", "保留输入，在步骤间往返", "time"],
  review: ["核对清单", "点击需要修改的字段", "fold"],
  inbox: ["集中输入", "批量粘贴，逐条核对链接", "compose"],
  queue: ["待办队列", "逐条管理，单项失败可重试", "rows"],
  composer: ["逐条添加", "先整理清单，再一起提交", "plus"],
  records: ["信息列表", "逐条查看和展开详情", "rows"],
  timeline: ["编号时间线", "沿顺序查看每个步骤", "time"],
  tiles: ["摘要卡片", "左右对比，点开详细内容", "groups"],
};
export const results = {
  inline: ["就地反馈", "在当前操作旁说明结果", "↳"],
  receipt: ["独立回执", "完成后展开结果与下一步", "✓"],
};
export const settingInputs = {
  toggle: ["滑动开关", "直接切换，状态跟手", "◐"],
  select: ["分段选项", "始终显示开与关", "◉ ○"],
  check: ["勾选框", "多项选择，逐行对照", "☑"],
};
export const typeOfLayout = (layout) =>
  Object.keys(families).find((k) => families[k].includes(layout)) || "scene";
export function inferLayout(task) {
  const match = [
    [
      /链接导入|导入(?:内容|链接|视频|素材|页)|粘贴.{0,15}链接|import (?:link|video)|\binbox\b/i,
      "inbox",
    ],
    [/设置页|偏好|设置中心|开关组|通知设置|settings|preferences/i, "groups"],
    [/预约|选场次|报名|订票|booking|reservation/i, "tickets"],
    [
      /照片详情|照片故事|相片详情|游记详情|图片详情|故事页|photo detail/i,
      "cover",
    ],
    [/电影横幅|胶片|轮播|横向滚动|横幅|filmstrip|carousel/i, "strip"],
    [/叠放|堆叠|卡组|card stack/i, "stack"],
    [/瀑布流|网格相册|四格|照片墙|图片网格|photo grid/i, "grid"],
    [/餐|菜谱|美食|食谱|meals?/i, "meals"],
    [/训练|记录运动|健身|步数|骑行|活动圆环|training|workout/i, "training"],
    [/人像|光效|滤镜|透镜|portrait|lens/i, "portrait"],
    [/相册|相簿|照片|画册|翻页|图集|手账|album|photobook|paper-turn/i, "book"],
    [/表单|反馈页|意见反馈|填写资料|添加地址|登记页|form\b/i, "fields"],
    [
      /清单|待办|看板|知识库|资料库|历史记录|进度|任务列表|列表页|备忘录|日程|计划|订单|阅读列表|collection|to-do|notes|tasks/i,
      "records",
    ],
  ].find(([re]) => re.test(task));
  return match?.[1] || "records";
}
export const presets = {
  story: {
    title: "沿途故事",
    collections: ["山野", "海岸", "樱花", "原野"],
    items: ["山野来信", "沿海公路", "樱花小径", "风的形状"],
  },
  settings: {
    title: "阅读偏好",
    items: [
      "显示照片标题",
      "显示拍摄地点",
      "翻页时保留进度",
      "轻触放大图片",
      "使用轻量动效",
      "只在无线网络同步",
    ],
  },
  booking: {
    title: "周末体验",
    collections: ["全部", "周六", "周日"],
    items: ["纸张与植物拓印", "城市声音采样散步", "旧物故事装订室"],
  },
  capture: {
    title: "导入内容",
    items: [
      "https://example.org/design/album",
      "https://example.org/design/typography",
    ],
  },
  form: { items: ["主题", "简短说明", "备注"] },
  records: {
    items: ["整理设计参考", "核对待选方案", "补充页面说明", "完成交互走查"],
    collections: ["全部", "进行中", "已完成"],
  },
};
export function alternateOptions(state) {
  const family = typeOfLayout(state.basedOn);
  if (
    state.layout === "custom" ||
    state.layout === "lab" ||
    state.layout === "art"
  ) {
    const changed = Object.fromEntries(
      state.blocks.map((b, i) => [
        "block" + i,
        String(b.variants.length > 1 ? 1 : 0),
      ]),
    );
    return Object.values(changed).some((n) => n === "1") ? changed : null;
  }
  const layouts = families[family] || [state.basedOn, "grid", "list"];
  const layout =
    layouts.find((x) => x !== state.layout && x !== state.basedOn) ||
    layouts.find((x) => x !== state.layout);
  return {
    layout,
    menu: state.menu === "segments" ? "sheet" : "segments",
    heading: state.heading === "plain" ? "editorial" : "plain",
    result: state.result === "inline" ? "receipt" : "inline",
    input: state.input === "toggle" ? "select" : "toggle",
  };
}
