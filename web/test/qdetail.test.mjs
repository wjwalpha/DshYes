import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DETAIL_MAX_LINES,
  pickLocalizedDetail,
  capDetailLines,
  questionDetailLines,
  isPlanReview,
} from "../lib/tui/qdetail.mjs";

test("pickLocalizedDetail: string passthrough", () => {
  assert.equal(pickLocalizedDetail("# 计划\n\n步骤"), "# 计划\n\n步骤");
});

test("pickLocalizedDetail: null/undefined → empty", () => {
  assert.equal(pickLocalizedDetail(null), "");
  assert.equal(pickLocalizedDetail(undefined), "");
});

test("pickLocalizedDetail: localized object prefers zh, then en, then first string", () => {
  assert.equal(pickLocalizedDetail({ en: "approve", zh: "批准" }), "批准");
  assert.equal(pickLocalizedDetail({ en: "approve", fr: "approuver" }), "approve");
  assert.equal(pickLocalizedDetail({ fr: "approuver" }), "approuver");
  assert.deepEqual(pickLocalizedDetail({}), "");
});

test("capDetailLines: short text unchanged", () => {
  assert.deepEqual(capDetailLines("a\nb"), ["a", "b"]);
});

test("capDetailLines: exactly maxLines unchanged", () => {
  const lines = Array.from({ length: DETAIL_MAX_LINES }, (_, i) => `l${i}`);
  assert.deepEqual(capDetailLines(lines.join("\n")), lines);
});

test("capDetailLines: beyond max collapses with marker", () => {
  const lines = Array.from({ length: DETAIL_MAX_LINES + 5 }, (_, i) => `l${i}`);
  const out = capDetailLines(lines.join("\n"));
  assert.equal(out.length, DETAIL_MAX_LINES + 1);
  assert.equal(out[DETAIL_MAX_LINES], "… +5 行");
  assert.equal(out[0], "l0");
  assert.equal(out[DETAIL_MAX_LINES - 1], `l${DETAIL_MAX_LINES - 1}`);
});

test("questionDetailLines: no detail → empty", () => {
  assert.deepEqual(questionDetailLines({ id: "q1", question: "x" }), []);
  assert.deepEqual(questionDetailLines(null), []);
});

test("questionDetailLines: plan-review detail renders lines", () => {
  const q = { id: "review", detail: "# 贪吃蛇计划\n\n1. canvas\n2. 键盘输入" };
  assert.deepEqual(questionDetailLines(q), ["# 贪吃蛇计划", "", "1. canvas", "2. 键盘输入"]);
});

test("isPlanReview: intent detection", () => {
  assert.equal(isPlanReview({ intent: { kind: "plan-review", approve: "批准" } }), true);
  assert.equal(isPlanReview({ intent: { kind: "approval", approve: "a", reject: "r" } }), false);
  assert.equal(isPlanReview({}), false);
  assert.equal(isPlanReview(null), false);
});