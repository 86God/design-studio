export const DEFAULT_ENVIRONMENT = { motion: "full", transparency: "full", contrast: "standard", input: "pointer", viewport: "responsive" };
export function environmentContract(input = {}) {
  const state = { ...DEFAULT_ENVIRONMENT, ...input };
  return { ...state, displacement: state.motion === "reduced" ? 0 : 1, surface: state.transparency === "reduced" ? "solid" : "layered", boundary: state.contrast === "high" ? "outline-and-label" : "color-and-label", hoverInstructions: state.input !== "keyboard" };
}
