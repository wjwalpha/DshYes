/**
 * QuestionCard — renders an ask_user_question tool call as an interactive card.
 * Also renders host-originated questions carried by $events waterfall frames
 * (e.g. plan-mode review via interaction.ask), which add a `detail` block and
 * a `plan-review` intent: the detail (the plan under review) renders between
 * the question and the options — dsh-tui parity ("the full plan under review
 * renders between the question and the answer surface") — and the approving
 * option is highlighted green/bold. The intent changes presentation only;
 * the answer encoding is identical.
 * Uses React.createElement (no JSX) to match dshyes component style.
 */
import React from "react";
import { Box, Text } from "ink";
import { THEME } from "../styles.mjs";
import { isPlanReview, questionDetailLines } from "../qdetail.mjs";

export function QuestionCard({
  questions = [],
  answers = {},
  answered = false,
  selectedIdx = 0,
  activeQuestionId = null,
}) {
  if (!questions.length) return null;
  const planReview = questions.some(isPlanReview);

  return React.createElement(
    Box,
    { flexDirection: "column", borderStyle: "round", borderColor: answered ? "green" : planReview ? "magenta" : "cyan", paddingX: 1 },
    React.createElement(Text, { bold: true, color: answered ? "green" : planReview ? "magenta" : "cyan" },
      answered ? "✓ 已回答" : planReview ? "📋 计划评审" : "❓ 提问"),
    questions.map((q) => {
      const ans = answers[q.id] || {};
      const selected = ans.selected || [];
      const isActive = q.id === activeQuestionId && !answered;
      const approveLabel = q.intent?.approve;
      return React.createElement(Box, { key: q.id, flexDirection: "column", marginTop: 1 },
        q.header ? React.createElement(Text, { bold: true }, ` ${q.header}`) : null,
        React.createElement(Text, null, q.question),
        q.detail
          ? React.createElement(Box, { key: `${q.id}-detail`, flexDirection: "column", marginTop: 1, borderStyle: "round", borderColor: "gray", paddingX: 1 },
              questionDetailLines(q).map((line, li) => React.createElement(Text, { key: li, color: "gray" }, line === "" ? " " : line)))
          : null,
        (q.options || []).map((opt, oi) => {
          const isSel = selected.includes(opt.label);
          const isHighlight = isActive && oi === selectedIdx;
          const isApprove = approveLabel != null && approveLabel === opt.label;
          return React.createElement(Box, { key: opt.label },
            React.createElement(Text, {
              color: isSel ? "green" : isHighlight ? "cyan" : isApprove ? "green" : "gray",
              bold: isApprove || undefined,
            }, `${isSel ? "✓" : isHighlight ? "▶" : "·"} ${oi + 1}. ${opt.label}`),
            opt.description ? React.createElement(Text, { color: "gray" }, ` — ${opt.description}`) : null,
          );
        }),
        ans.custom
          ? React.createElement(Box, null,
              React.createElement(Text, { color: "green" }, "✓ 自定义: "),
              React.createElement(Text, null, ans.custom),
            )
          : null,
      );
    }),
    !answered
      ? React.createElement(Text, { color: "gray", italic: true },
          "↑↓ 选择 · Enter 确认 · 数字键快速选")
      : null,
  );
}