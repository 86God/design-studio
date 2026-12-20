const SECTION_IDS = new Set(["directions", "references", "interaction", "motion", "quality"]);
const MOTION_PREFERENCES = new Set(["normal", "reduced"]);
const VIEWPORTS = new Set(["wide", "narrow"]);
const STATUS_LABELS = new Map([
  ["PASS", "已通过"],
  ["FAIL", "失败"],
  ["BLOCKED", "阻塞"],
  ["NOT_RUN", "未运行"],
  ["NOT_APPLICABLE", "不适用"]
]);

export function createWorkbench() {
  return {
    section: "directions",
    motionPreference: "normal",
    viewport: "wide",
    theme: "paper",
    booking: {
      status: "browsing",
      selectedSession: null,
      contactDraft: "",
      error: null,
      attempt: 0
    }
  };
}

export function selectSection(state, section) {
  if (!SECTION_IDS.has(section)) throw new Error(`Unknown section: ${section}`);
  return { ...state, section };
}

export function selectSession(state, sessionId) {
  return {
    ...state,
    booking: { ...state.booking, selectedSession: sessionId, status: "selected", error: null }
  };
}

export function updateContact(state, contactDraft) {
  return { ...state, booking: { ...state.booking, contactDraft } };
}

export function submitBooking(state) {
  if (!state.booking.selectedSession) {
    return { ...state, booking: { ...state.booking, status: "browsing", error: "请先选择一个场次" } };
  }
  return {
    ...state,
    booking: { ...state.booking, status: "submitting", error: null, attempt: state.booking.attempt + 1 }
  };
}

export function resolveBooking(state, result) {
  if (state.booking.status !== "submitting") throw new Error("Booking is not submitting");
  if (result === "success") return { ...state, booking: { ...state.booking, status: "confirmed", error: null } };
  if (result === "failure") return { ...state, booking: { ...state.booking, status: "failed", error: "网络开了个小差，场次和姓名都已替你保留。" } };
  throw new Error(`Unknown booking result: ${result}`);
}

export function setMotionPreference(state, preference) {
  if (!MOTION_PREFERENCES.has(preference)) throw new Error(`Unknown motion preference: ${preference}`);
  return { ...state, motionPreference: preference };
}

export function setViewport(state, viewport) {
  if (!VIEWPORTS.has(viewport)) throw new Error(`Unknown viewport: ${viewport}`);
  return { ...state, viewport };
}

export function motionProfile(state) {
  return state.motionPreference === "reduced"
    ? { travelMs: 0, feedbackMs: 80, staggerMs: 0 }
    : { travelMs: 260, feedbackMs: 180, staggerMs: 42 };
}

export function statusLabel(status) {
  const label = STATUS_LABELS.get(status);
  if (!label) throw new Error(`Unknown evidence status: ${status}`);
  return label;
}
