import React from "react";
import { Box, Text, useStdout } from "ink";
import { THEME } from "../styles.mjs";

/**
 * TodoPanel — the persistent plan strip above the prompt.
 *
 * dsh-tui parity (src/components/transcript.ts TodoComponent): a "Plan"
 * header plus one line per todo, fed by the session's `todo/write` events
 * ({ todos: [{ content, status }] }). The strip is turn-scoped: it clears
 * on `turn/start`, stays readable after the turn ends, and is seeded from
 * history when a session is opened.
 *
 * status → marker:  completed "✓" (dim, struck) · in_progress "●" (accent)
 *                   other/pending "○" (muted)
 */
function itemLine(item, width, idx) {
  const status = item?.status;
  let prefix;
  let markerColor;
  let textColor;
  if (status === "completed") {
    prefix = "✓";
    markerColor = THEME.green;
    textColor = THEME.fgDim;
  } else if (status === "in_progress") {
    prefix = "●";
    markerColor = THEME.accent;
    textColor = THEME.fg;
  } else {
    prefix = "○";
    markerColor = THEME.fgMuted;
    textColor = THEME.fgMuted;
  }
  const text = String(item?.content ?? "");
  const max = Math.max(8, width - 8);
  const shown = text.length > max ? text.slice(0, max - 1) + "…" : text;
  return React.createElement(
    Box,
    { key: `todo-${idx}`, flexDirection: "row", paddingLeft: 3 },
    React.createElement(Text, { color: markerColor, bold: status === "in_progress" }, `${prefix} `),
    React.createElement(Text, { color: textColor, strikethrough: status === "completed" }, shown),
  );
}

export function TodoPanel({ todos }) {
  const { stdout } = useStdout();
  if (!Array.isArray(todos) || todos.length === 0) return null;
  const width = Math.max(24, (stdout?.columns || 80) - 4);
  const done = todos.filter((t) => t?.status === "completed").length;
  return React.createElement(
    Box,
    {
      flexDirection: "column",
      paddingX: 1,
      borderStyle: "single",
      borderColor: THEME.borderDim,
      borderTop: false,
      borderLeft: false,
      borderRight: false,
    },
    React.createElement(Text, { color: THEME.accent, bold: true }, `📋 计划 (${done}/${todos.length})`),
    ...todos.map((t, idx) => itemLine(t, width, idx)),
  );
}