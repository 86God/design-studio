const PATTERN_COPY = {
  "press-feedback": {
    name: "按压反馈",
    intent: "即时确认用户的直接输入",
    states: ["静止", "按下", "移出待定", "已提交"],
    alternate_input: "原生按钮",
    reduced_motion: "仅改变状态样式，不产生位移"
  },
  "slide-confirm": {
    name: "滑动确认",
    intent: "为有后果的操作保留明确意图",
    states: ["等待", "滑动中", "已确认"],
    alternate_input: "明确的确认按钮",
    reduced_motion: "使用进度与文字标签"
  },
  "velocity-snap": {
    name: "速度吸附",
    intent: "把释放速度转化为可预测的有限落点",
    states: ["静止", "拖动中", "已落位"],
    alternate_input: "方向键逐格移动，Home / End 到达两端",
    reduced_motion: "立即吸附到目标位置"
  },
  "container-morph": {
    name: "容器形态转换",
    intent: "在角色变化时保持对象身份连续",
    states: ["紧凑", "展开"],
    alternate_input: "切换按钮",
    reduced_motion: "直接切换状态"
  },
  "shared-card": {
    name: "卡片连续展开",
    intent: "保留内容来源与返回路径",
    states: ["卡片网格", "详情"],
    alternate_input: "打开与返回按钮",
    reduced_motion: "立即显示详情与状态文字"
  },
  "reorder-list": {
    name: "列表重排",
    intent: "在改变顺序时清楚传达位置变化",
    states: ["静止", "移动中", "已放置"],
    alternate_input: "上移与下移按钮",
    reduced_motion: "立即完成重排"
  },
  "continuous-tabs": {
    name: "连续标签切换",
    intent: "让选择状态在固定目标之间连续移动",
    states: ["未选择", "已选择"],
    alternate_input: "标签语义与方向键",
    reduced_motion: "指示器立即切换"
  },
  "interactive-chart": {
    name: "交互式图表",
    intent: "展示变化，同时保留可读取的数据",
    states: ["静态", "聚焦"],
    alternate_input: "文字数据摘要",
    reduced_motion: "使用静态图表"
  },
  "transient-notice": {
    name: "轻量通知",
    intent: "确认短暂事件，同时不抢夺焦点",
    states: ["排队中", "显示中", "已消失"],
    alternate_input: "辅助功能实时播报区域",
    reduced_motion: "立即显示"
  },
  "undo-timer": {
    name: "限时撤销",
    intent: "让恢复入口清晰可见，并明确时间限制",
    states: ["可撤销", "已恢复", "已过期"],
    alternate_input: "撤销按钮与剩余时间文字",
    reduced_motion: "不播放倒计时动画"
  },
  "agent-lifecycle": {
    name: "智能体任务周期",
    intent: "区分异步任务的不同阶段",
    states: ["规划", "调用工具", "等待确认", "执行中", "生成结果", "重试", "已完成"],
    alternate_input: "状态文字与克制的实时播报",
    reduced_motion: "仅更换图标与文字"
  },
  "success-receipt": {
    name: "成功回执",
    intent: "只为一次真正完成的事件提供确认",
    states: ["等待", "已确认", "已稳定"],
    alternate_input: "状态文字",
    reduced_motion: "使用静态完成标记"
  }
};

const TERM_COPY = {
  agent: "智能体",
  buttons: "按钮",
  cards: "卡片",
  charts: "图表",
  containers: "容器",
  controls: "控件",
  lists: "列表",
  navigation: "导航",
  notifications: "通知",
  receipts: "完成回执",
  "asynchronous-work": "异步任务",
  completion: "完成",
  composition: "形态转换",
  confirmation: "确认操作",
  data: "数据呈现",
  "direct-manipulation": "直接操作",
  feedback: "即时反馈",
  organization: "排序整理",
  recovery: "撤销恢复",
  selection: "选择切换"
};

const GRADE_COPY = {
  sourced: "已有来源",
  specified: "已形成规范",
  "lab-implemented": "已在实验室实现",
  "browser-verified": "已通过浏览器验证",
  "platform-compiled": "已通过平台编译",
  "platform-interaction-verified": "已通过平台交互验证",
  "physical-device-verified": "已通过真机验证",
  "production-observed": "已在生产环境观察"
};

const SOURCE_COPY = {
  "apple-gestures": "Apple 手势设计",
  "apple-motion": "Apple 动效设计",
  "apple-accessibility": "Apple 辅助功能",
  "material-motion": "Material 动效设计",
  "carbon-motion": "Carbon 动效设计",
  "wcag-animation": "WCAG 动画可访问性",
  "wcag-pause": "WCAG 暂停与时间控制"
};

const PROPERTY_COPY = { transform: "变换", opacity: "透明度" };

export function localizePattern(pattern) {
  const copy = PATTERN_COPY[pattern.id];
  if (!copy) return pattern;
  return {
    ...pattern,
    name: copy.name,
    intent: copy.intent,
    states: copy.states,
    accessibility: {
      ...pattern.accessibility,
      alternate_input: copy.alternate_input,
      reduced_motion: copy.reduced_motion
    },
    performance: {
      ...pattern.performance,
      properties: pattern.performance.properties.map((property) => PROPERTY_COPY[property] || property)
    }
  };
}

export const localizeTerm = (value) => TERM_COPY[value] || value.replaceAll("-", " ");
export const localizeGrade = (value) => GRADE_COPY[value] || value;
export const localizeSource = (value) => SOURCE_COPY[value] || value;
