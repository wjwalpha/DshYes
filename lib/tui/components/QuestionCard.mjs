/**
 * QuestionCard — renders an ask_user_question tool call as an interactive card.
 * Uses React.createElement (no JSX) to match dshyes component style.
 */
import React from "react";
import { Box, Text } from "ink";
import { THEME } from "../styles.mjs";

export function QuestionCard({
  questions = [],
  answers = {},
  answered = false,
  selectedIdx = 0,
  activeQuestionId = null,
}) {
  if (!questions.length) return null;

  return React.createElement(
    Box,
    { flexDirection: "column", borderStyle: "round", borderColor: answered ? "green" : "cyan", paddingX: 1 },
    React.createElement(Text, { bold: true, color: answered ? "green" : "cyan" },
      answered ? "✓ 已回答" : "❓ 提问"),
    questions.map((q) => {
      const ans = answers[q.id] || {};
      const selected = ans.selected || [];
      const isActive = q.id === activeQuestionId && !answered;
      return React.createElement(Box, { key: q.id, flexDirection: "column", marginTop: 1 },
        q.header ? React.createElement(Text, { bold: true }, ` ${q.header}`) : null,
        React.createElement(Text, null, q.question),
        (q.options || []).map((opt, oi) => {
          const isSel = selected.includes(opt.label);
          const isHighlight = isActive && oi === selectedIdx;
          return React.createElement(Box, { key: opt.label },
            React.createElement(Text, {
              color: isSel ? "green" : isHighlight ? "cyan" : "gray",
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
