import React from "react";
import { Box, Text } from "ink";
import { THEME } from "../styles.mjs";
import { fmtTokens } from "../client.mjs";
import { fmtCost } from "../model-meta.mjs";

/**
 * StatusLine — bottom bar. Shows:
 *  · working/streaming state (whale dot + label)
 *  · session token totals (↑ in / ↓ out)
 *  · ctx% + estimated cost (HUD)
 *  · project docs (📖)
 *  · queue count (📥)
 *  · cwd + branch
 */
export function StatusLine({ model, busy, inTok = 0, outTok = 0, cwd, branch, streaming, docs = [], ctxPct = null, cost = null, queueCount = 0 }) {
  const label = busy ? "⏳ working" : streaming ? "⋯ streaming" : "ready";
  const labelColor = busy || streaming ? THEME.yellow : THEME.fgMuted;
  const docLabel = docs.length ? `📖 ${docs.map(d => d.name).join(", ")}` : null;
  const ctxLabel = ctxPct != null ? `ctx ${ctxPct}%` : "ctx —";
  const costLabel = cost != null && cost > 0 ? `≈${fmtCost(cost)}` : null;
  const usageLabel = [ctxLabel, costLabel].filter(Boolean).join(" · ");
  const queueLabel = queueCount > 0 ? `📥 队列 ${queueCount}` : null;
  return React.createElement(
    Box,
    { flexDirection: "row", justifyContent: "space-between", borderTopStyle: "single", borderTopColor: THEME.border },
    React.createElement(
      Box,
      { flexDirection: "row", flexWrap: "wrap" },
      React.createElement(Text, { color: THEME.accent }, "● "),
      React.createElement(Text, { color: labelColor }, label),
      React.createElement(Text, { color: THEME.fgMuted }, `  ·  ↑${fmtTokens(inTok)} ↓${fmtTokens(outTok)}`),
      React.createElement(Text, { color: THEME.fgMuted }, `  ·  ${usageLabel}`),
      docLabel ? React.createElement(Text, { color: THEME.fgMuted }, `  ·  ${docLabel}`) : null,
      queueLabel ? React.createElement(Text, { color: THEME.yellow }, `  ·  ${queueLabel}`) : null,
    ),
    React.createElement(
      Box,
      { flexDirection: "row", flexWrap: "wrap" },
      cwd ? React.createElement(Text, { color: THEME.fgMuted }, `${cwd}`) : null,
      branch ? React.createElement(Text, { color: THEME.fgMuted }, ` (${branch})`) : null,
    ),
  );
}
