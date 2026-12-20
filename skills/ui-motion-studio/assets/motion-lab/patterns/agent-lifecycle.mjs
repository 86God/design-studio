import { demoFrame, button } from "../runtime/demo-base.mjs";
export const AGENT_STATES = [
  "plan",
  "tool",
  "approval",
  "progress",
  "artifact",
  "retry",
  "result",
];
const STATE_LABELS = {
  plan: "规划",
  tool: "调用工具",
  approval: "等待确认",
  progress: "执行中",
  artifact: "生成结果",
  retry: "重试",
  result: "已完成",
};
export function agentTransition(run, event) {
  if (!AGENT_STATES.includes(event)) return run;
  return { ...run, state: event };
}
export function render(container) {
  const view = demoFrame(container, {
    label: "智能体任务周期",
    description:
      "规划、调用工具、等待确认、执行、生成结果、重试与完成应保持清晰区分。",
  });
  let index = 0;
  const state = document.createElement("strong");
  state.className = "agent-state";
  state.textContent = STATE_LABELS[AGENT_STATES[index]];
  const next = button("进入下一阶段", () => {
    index = (index + 1) % AGENT_STATES.length;
    state.textContent = STATE_LABELS[AGENT_STATES[index]];
    view.announce(`当前任务阶段：${STATE_LABELS[AGENT_STATES[index]]}`);
  });
  view.surface.append(state, next);
}
