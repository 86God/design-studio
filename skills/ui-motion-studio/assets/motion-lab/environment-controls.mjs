import { DEFAULT_ENVIRONMENT } from "./environment-model.mjs";

export function attachEnvironmentControls({ root = document.documentElement, status }) {
  const stored = JSON.parse(localStorage.getItem("ui-motion-lab-preferences") || "{}");
  const state = { ...DEFAULT_ENVIRONMENT, ...stored };
  for (const control of document.querySelectorAll("[data-environment]")) {
    const key = control.dataset.environment; control.value = state[key]; root.dataset[key] = state[key];
    control.addEventListener("change", () => { state[key] = control.value; root.dataset[key] = control.value; localStorage.setItem("ui-motion-lab-preferences", JSON.stringify(state)); status.textContent = `已切换为：${control.options[control.selectedIndex].text}`; });
  }
  return state;
}
