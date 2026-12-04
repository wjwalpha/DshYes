import React from "react";
import { Box, Text } from "ink";
import { THEME } from "../styles.mjs";
import { fmtTokens } from "../client.mjs";

/**
 * StatusLine — bottom bar. Shows:
 *  · working/streaming state (whale dot + label)
 *  · session token totals (↑ in / ↓ out)
 *  · cwd + branch
 */
export function StatusLine({ model, busy, inTok = 0, outTok = 0, cwd, branch, streaming, docs = [] }) {
  const label = busy ? "⏳ working" : streaming ? "⋯ streaming" : "ready";
  const labelColor = busy || streaming ? THEME.yellow : THEME.fgMuted;
  const docLabel = docs.length ? `📖 ${docs.map(d => d.name).join(", ")}` : null;
  return React.createElement(
    Box,
    { flexDirection: "row", justifyContent: "space-between", borderTopStyle: "single", borderTopColor: THEME.border },
    React.createElement(
      Box,
      { flexDirection: "row" },
      React.createElement(Text, { color: THEME.accent }, "● "),
      React.createElement(Text, { color: labelColor }, label),
      React.createElement(Text, { color: THEME.fgMuted }, `  ·  ↑${fmtTokens(inTok)} ↓${fmtTokens(outTok)}`),
      docLabel ? React.createElement(Text, { color: THEME.fgMuted }, `  ·  ${docLabel}`) : null,
    ),
    React.createElement(
      Box,
      { flexDirection: "row", flexWrap: "wrap" },
      cwd ? React.createElement(Text, { color: THEME.fgMuted }, `${cwd}`) : null,
      branch ? React.createElement(Text, { color: THEME.fgMuted }, ` (${branch})`) : null,
    ),
  );
}
