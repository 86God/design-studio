import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";

const topics = {
  "interactive-drafts": "初稿、挑选与定稿",
  "visual-craft": "视觉层级与审稿",
  "component-decisions": "组件与状态选择",
  "lettering-and-marks": "图标、共笔与题字",
  "design-workflow": "设计流程",
  "motion-description-workflow": "描述动作与返回",
  "specialist-routing": "协作分工",
  workbench: "管理项目参考",
  "source-policy": "素材来源",
  principles: "设计原则",
  "reference-first/workflow": "从参考到设计",
  "reference-first/acceptance": "对照验收",
  "reference-first/style-cards": "风格卡片",
  "learning-workflow": "从素材学习",
  "verification-workflow": "验证与回看",
  "planning-workflow": "动效编排",
  "scenario-selection-guide": "选择交互方式",
  "advanced-scenes": "进阶场景操作",
  "audit-workflow": "交互检查",
  "synthesis-workflow": "提取动作规律",
  "prototyping-workflow": "制作动效原型",
  "publishing-workflow": "整理发布资料",
  "adapters/memoflow": "MemoFlow 片段",
  "adapters/local-files": "本机参考",
  "adapters/screenshots": "截图观察",
  "adapters/design-tools": "设计工具",
  "adapters/knowledge-connectors": "知识库",
  "adapters/web-content": "网页参考",
};
const groups = ["旅行手账", "人像光效", "餐食日记", "训练记录"];
const sessions = [
  "翻页、展开、放大与返回",
  "玻璃透镜、光效和主题切换",
  "切换卡片与翻面保存",
  "滑选、长按删除与撤销",
];
export function entry(id, title, kind, source, extra = {}) {
  return {
    id,
    title,
    kind,
    collection: kind,
    source,
    sourceUrl: "",
    styles: [],
    platforms: ["跨平台"],
    components: [],
    states: [],
    description: "",
    fields: [],
    flags: [],
    userSelected: false,
    sourceRanges: [],
    media: [],
    pageCues: [],
    ...extra,
  };
}
export const key = (s) =>
  createHash("sha256").update(s).digest("hex").slice(0, 20);
export function editions(cards, stylesRoot, motionRoot, read) {
  const lessons = [
    [
      "相册的两个手势怎样共存",
      "先锁定方向，再驱动翻页或展开。",
      "拖到一半反向，页码不变。上推右页，收回后仍是原组。",
      "paper-turn",
    ],
    [
      "让透镜不脱离照片",
      "原图、镜片和边缘共用裁切原点，文字单独布局。",
      "切换深浅色和滤镜后，眼睛仍在透镜中心。",
      "glass-lens",
    ],
    [
      "在同一张卡片里编辑",
      "图片区只负责查看。信息区翻到编辑面时保留草稿。",
      "加半份先取消再保存，观察列表同步和焦点。",
      "flip-editor",
    ],
    [
      "单手记一组，误操作能撤回",
      "拖到目标只记录一次，删除需要持续按住且可以撤回。",
      "在两项之间松手、提前结束长按、快速添加两次。",
      "radial-actions",
    ],
  ];
  const sample = cards.filter((x) => x.kind === "style");
  sample.forEach((card, i) => {
    card.section = "设计前后";
    card.scene = i;
    card.pageCues.push(
      ...[
        "风景 图集",
        "唱片 音乐",
        "数据 里程",
        "翻页 相机 双页 装订",
        "相机 玻璃 透镜",
        "编辑 食物 份量",
        "运动 进度 圆环",
      ][i].split(" "),
    );
  });
  for (const [i, name] of groups.entries()) {
    if (!sample[i + 3]) continue;
    const [title, rule, check, pattern] = lessons[i];
    cards.push(
      entry("lesson:" + i, title, "reference", "Design Studio", {
        section: "交互拆解",
        scene: i + 3,
        media: sample[i + 3].media,
        description: rule,
        fields: [{ label: "亲手检查", value: check }],
        related: ["motion:" + pattern, "film:" + i],
      }),
    );
    cards.push(
      entry("film:" + i, name + " · 操作实录", "video", "Design Studio", {
        section: "演示视频",
        related: ["lesson:" + i],
        scene: i + 3,
        media: [
          ...sample[i + 3].media,
          { file: join(stylesRoot, "films", i + ".mp4") },
        ],
        description: sessions[i],
        platforms: ["Web"],
      }),
    );
  }
  for (const row of read(join(stylesRoot, "styles.json"), [])) {
    const file = join(stylesRoot, row.file);
    cards.push(
      entry(
        "edition:" + row.file,
        row.title,
        "collection",
        "花叔 · huashu-design",
        {
          section: row.section,
          media: [{ file }],
          styles: [row.section],
          platforms: [
            row.section === "网页设计"
              ? "Web"
              : /App|交互/.test(row.section)
                ? "移动端"
                : "跨平台",
          ],
          sourceUrl: "https://github.com/alchaincyf/huashu-design",
          description:
            "参考图版，来自 huashu-design（MIT）。观察「" +
            row.title +
            "」的构图、字体层级与留白，替换成当前任务的实际内容。",
        },
      ),
    );
  }
  const sets = {
    logo: [
      [
        "山行",
        "负形与切口",
        "山峰轮廓中留出上山的路。缩至 32 像素后检查路径是否连贯。",
      ],
      ["弦月", "圆形相扣", "从圆面借出弯月，单色下仍能读出两条弧线。"],
      ["折页", "共用轮廓", "同一条斜边组织两张书页，比较深色、浅色与反白。"],
      ["远望", "光学对齐", "眼睛和日出共用地平线，缩小后保持瞳孔清楚。"],
      ["回声", "几何重复", "两道回转的轮廓形成一组节奏，留足中间的呼吸空间。"],
      ["飞鸟", "折线剪影", "保留展翅角度，删减缩小时看不清的细节。"],
    ],
    letter: [
      ["山海之间", "横排题字", "拉开字距，主标题和英文副题共用中轴。"],
      ["山月", "竖排边款", "落款与标题分列，印章留在文字末端。"],
      ["日照金山", "摄影留白", "在暗部排白字，保护主体与山脊。"],
      ["一日一记", "杂志封面", "横向粗标题与紧凑的数字刊号形成层级。"],
      ["林间小事", "书籍版心", "留出装订线，双竖排区分题字和序号。"],
      ["风的形状", "现代字标", "缩小字距，以实色块对齐文字边界。"],
    ],
  };
  for (const [kind, items] of Object.entries(sets))
    items.forEach(([title, label, description], i) =>
      cards.push(
        entry(kind + ":" + i, title + " · " + label, kind, "Design Studio", {
          section: kind === "logo" ? "图形实验" : "文字排版",
          art: i,
          styles: [label],
          description,
          components: [kind === "logo" ? "Logo 图标" : "字体 字标 题字"],
        }),
      ),
    );
  for (const [root, scope, label] of [
    [resolve(stylesRoot, ".."), "design", "UI Design Studio"],
    [motionRoot, "motion", "UI Motion Studio"],
  ]) {
    for (const [slug, title] of Object.entries({ ...topics, SKILL: label })) {
      const path = join(
        root,
        slug === "SKILL" ? "SKILL.md" : "references/" + slug + ".md",
      );
      if (!existsSync(path)) continue;
      const method = [
        "visual-craft",
        "component-decisions",
        "planning-workflow",
        "scenario-selection-guide",
      ].includes(slug);
      const text = readFileSync(path, "utf8");
      cards.push(
        entry("method:" + scope + ":" + slug, title, "method", label, {
          section: method ? "finesse-ui 整合" : label,
          sourceRecord: path,
          styles: method ? ["finesse-ui"] : [],
          description: method
            ? "含经选择整合的 finesse-ui 方法。展开查看当前 Skill 实际使用的规则。"
            : "查看当前 Skill 的使用方法与验证步骤。",
          fields: [{ label: "Skill 原文", value: text }],
          pageCues: [
            slug,
            ...Array.from(text.matchAll(/^## (.+)$/gm), (m) => m[1]),
          ],
        }),
      );
    }
  }
}
