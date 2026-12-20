import test from "node:test";
import assert from "node:assert/strict";
import {
  createWorkbench,
  selectSection,
  selectSession,
  updateContact,
  submitBooking,
  resolveBooking,
  setMotionPreference,
  setViewport,
  motionProfile,
  statusLabel
} from "../preview/model.mjs";

test("workbench navigation preserves the booking draft", () => {
  let state = createWorkbench();
  state = selectSession(state, "sun-1030");
  state = updateContact(state, "林若安");
  state = selectSection(state, "quality");
  state = selectSection(state, "interaction");
  assert.equal(state.section, "interaction");
  assert.equal(state.booking.selectedSession, "sun-1030");
  assert.equal(state.booking.contactDraft, "林若安");
});

test("failed submission keeps the selection and can retry to success", () => {
  let state = createWorkbench();
  state = selectSession(state, "sat-1430");
  state = updateContact(state, "陈知夏");
  state = submitBooking(state);
  assert.equal(state.booking.status, "submitting");
  state = resolveBooking(state, "failure");
  assert.equal(state.booking.status, "failed");
  assert.equal(state.booking.selectedSession, "sat-1430");
  assert.equal(state.booking.contactDraft, "陈知夏");
  state = submitBooking(state);
  state = resolveBooking(state, "success");
  assert.equal(state.booking.status, "confirmed");
});

test("submitting without a session returns an actionable validation state", () => {
  const state = submitBooking(createWorkbench());
  assert.equal(state.booking.status, "browsing");
  assert.equal(state.booking.error, "请先选择一个场次");
});

test("reduced motion removes spatial travel but keeps concise feedback", () => {
  const reduced = setMotionPreference(createWorkbench(), "reduced");
  assert.deepEqual(motionProfile(reduced), { travelMs: 0, feedbackMs: 80, staggerMs: 0 });
  assert.deepEqual(motionProfile(createWorkbench()), { travelMs: 260, feedbackMs: 180, staggerMs: 42 });
});

test("viewport preview switches between wide and narrow without losing state", () => {
  let state = selectSession(createWorkbench(), "sat-1030");
  state = setViewport(state, "narrow");
  assert.equal(state.viewport, "narrow");
  assert.equal(state.booking.selectedSession, "sat-1030");
  state = setViewport(state, "wide");
  assert.equal(state.viewport, "wide");
  assert.throws(() => setViewport(state, "tablet"), /Unknown viewport/);
});

test("quality evidence statuses have explicit Chinese labels", () => {
  assert.equal(statusLabel("PASS"), "已通过");
  assert.equal(statusLabel("FAIL"), "失败");
  assert.equal(statusLabel("BLOCKED"), "阻塞");
  assert.equal(statusLabel("NOT_RUN"), "未运行");
  assert.equal(statusLabel("NOT_APPLICABLE"), "不适用");
  assert.throws(() => statusLabel("MAYBE"), /Unknown evidence status/);
});
