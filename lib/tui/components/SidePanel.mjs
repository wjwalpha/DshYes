import React from "react";
import { Box, Text } from "ink";
import { THEME, BRAND } from "../styles.mjs";
import { fmtTokens } from "../client.mjs";

function Row({ label, value, color }) {
  return React.createElement(
    Box,
    { flexDirection: "row", justifyContent: "space-between" },
    React.createElement(Text, { color: THEME.fgMuted }, label),
    React.createElement(Text, { color: color || THEME.fg, bold: true }, value),
  );
}

function Separator() {
  return React.createElement(Text, { color: THEME.borderDim }, "─".repeat(28));
}

/**
 * Side panel (Ctrl+B) — session metadata, context usage, recent messages overview.
 */
export function SidePanel({ sessionId, messages, status, model, contextUsed, sessions, currentId, onClose }) {
  const m = model || {};
  const total = (status?.inTok || 0) + (status?.outTok || 0);
  const pct = Math.min(100, Math.round((total / 100_000) * 100));
  return React.createElement(
    Box,
    { flexDirection: "column", width: 36, borderLeftStyle: "single", borderLeftColor: THEME.border, paddingX: 1 },
    React.createElement(Box, { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
      React.createElement(Text, { color: BRAND.accent, bold: true }, "📂 侧栏"),
      React.createElement(Text, { color: THEME.fgMuted }, "Esc 关闭"),
    ),
    React.createElement(Text, { color: THEME.fgMuted }, "当前会话"),
    React.createElement(Row, { label: "标题", value: (status?.title || "?").slice(0, 26) }),
    React.createElement(Row, { label: "模型", value: m.provider ? `${m.provider}/${m.model}`.slice(0, 26) : "?" }),
    React.createElement(Row, { label: "工作目录", value: (status?.cwd || "?").slice(-24) }),
    React.createElement(Row, { label: "分支", value: status?.branch || "—" }),
    React.createElement(Separator),
    React.createElement(Text, { color: THEME.fgMuted }, "Token"),
    React.createElement(Row, { label: "↑ input", value: fmtTokens(status?.inTok || 0) }),
    React.createElement(Row, { label: "↓ output", value: fmtTokens(status?.outTok || 0) }),
    React.createElement(Row, { label: "总计", value: fmtTokens(total) }),
    React.createElement(Row, { label: "上下文", value: `${pct}%` }),
    React.createElement(Separator),
    React.createElement(Text, { color: THEME.fgMuted }, "消息"),
    React.createElement(Row, { label: "条目", value: String(messages.length) }),
  );
}
