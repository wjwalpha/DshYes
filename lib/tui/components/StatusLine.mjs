import React from "react";
import { Box, Text } from "ink";
import { THEME } from "../styles.mjs";
import { fmtTokens } from "../client.mjs";

/**
 * StatusLine — bottom bar. Shows:
 *  · connected/working state (whale glyph + label)
 *  · session tokens (in/out)
 *  · small context bar (tokens used of a soft cap)
 *  · model + cwd (hint)
 */
export function contextBar(used, cap = 100_000, width = 14) {
  const ratio = used > 0 && cap > 0 ? Math.min(1, used / cap) : 0;
  const filled = Math.max(1, Math.round(ratio * width));
  return "▰".repeat(filled) + "▱".repeat(Math.max(0, width - filled));
}

export function StatusLine({ model, busy, inTok = 0, outTok = 0, cwd, branch, streaming }) {
  const total = inTok + outTok;
  const label = busy ? "⏳ working" : streaming ? "⋯ streaming" : "ready";
  const labelColor = busy || streaming ? THEME.yellow : THEME.fgMuted;
  return React.createElement(
    Box,
    { flexDirection: "row", justifyContent: "space-between", borderTopStyle: "single", borderTopColor: THEME.border },
    React.createElement(
      Box,
      { flexDirection: "row" },
      React.createElement(Text, { color: THEME.accent }, "● "),
      React.createElement(Text, { color: labelColor }, label),
      React.createElement(Text, { color: THEME.fgMuted }, `  ·  ↑${fmtTokens(inTok)} ↓${fmtTokens(outTok)}`),
    ),
    React.createElement(
      Box,
      { flexDirection: "row", flexWrap: "wrap" },
      total > 0
        ? React.createElement(Text, { color: THEME.fgMuted }, `${contextBar(total)} ${fmtTokens(total)}`)
        : null,
      cwd ? React.createElement(Text, { color: THEME.fgMuted }, `  ·  ${cwd}`) : null,
      branch ? React.createElement(Text, { color: THEME.fgMuted }, ` (${branch})`) : null,
    ),
  );
}
