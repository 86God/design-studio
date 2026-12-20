export const sections = [
  { id: "directions", index: "01", label: "设计方向", hint: "先定判断，再画页面" },
  { id: "references", index: "02", label: "参考库", hint: "看原理，不抄皮肤" },
  { id: "interaction", index: "03", label: "交互演练", hint: "把失败也走一遍" },
  { id: "motion", index: "04", label: "动效实验室", hint: "让状态变化说得通" },
  { id: "quality", index: "05", label: "质量报告", hint: "证据比绿勾重要" }
];

export const sessions = [
  { id: "sat-1030", day: "周六", time: "10:30", remaining: 8, title: "纸张与植物拓印", audience: "适合第一次参加" },
  { id: "sat-1430", day: "周六", time: "14:30", remaining: 3, title: "城市声音采样散步", audience: "需要自带耳机" },
  { id: "sun-1030", day: "周日", time: "10:30", remaining: 11, title: "旧物故事装订室", audience: "可带一件小旧物" }
];

export const directionOptions = [
  {
    id: "archive",
    label: "A · 周末档案",
    thesis: "像翻阅一份有编辑判断的城市活动档案。",
    traits: ["纸张温度", "编号秩序", "强标题", "短促位移动效"],
    selected: true
  },
  {
    id: "timetable",
    label: "B · 城市时刻表",
    thesis: "像车站信息板一样直接、紧凑、毫不含糊。",
    traits: ["高密度", "粗线分区", "等宽数字", "状态瞬时切换"],
    selected: false
  }
];

export const references = [
  {
    type: "原创实验",
    title: "活动预约纵向切片",
    why: "把视觉选择、失败恢复和证据记录放在同一个可运行流程里。",
    applies: "移动端选择、预约、确认",
    avoid: "不要把这套纸张风格当成所有产品的默认答案。",
    rights: "原创，可随 Skill 分发"
  },
  {
    type: "基础规范",
    title: "目的性动效与减少动态效果",
    why: "用连续性解释状态变化，并给敏感用户等价反馈。",
    applies: "选择、披露、提交结果",
    avoid: "不要用动画完成回调承载业务成功。",
    rights: "仅记录原则与链接，不打包第三方素材"
  }
];

export const qualityGates = [
  { id: "G0", label: "需求与来源", status: "PASS", note: "任务、约束和原创来源已记录" },
  { id: "G1", label: "方向与结构", status: "PASS", note: "两个方向可比较，已选择周末档案" },
  { id: "G2", label: "功能原型", status: "PASS", note: "已完成选择、失败保留、重试成功与更换场次" },
  { id: "G3", label: "视觉与交互", status: "PASS", note: "已检查宽屏、430px 窄屏、键盘流程和减少动态效果" },
  { id: "G4", label: "目标平台", status: "NOT_APPLICABLE", note: "当前切片只声明浏览器范围" }
];
