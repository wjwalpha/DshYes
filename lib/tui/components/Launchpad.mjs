// dshyes-tui — Launchpad landing overlay: server state + quick actions + recent sessions.
import React from "react";
import { Box, Text, useInput } from "ink";
import { THEME } from "../styles.mjs";

// Dark-theme safety net: on a light terminal, dark-theme text is unreadable.
// We cannot reliably detect the terminal background at runtime, so warn
// whenever a low-luminance (dark) theme is active.
function isDarkTheme() {
  const bg = THEME.bg || "#000000";
  const m = /^#?([0-9a-f]{6})$/i.exec(bg);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 0xff, g = (n >> 8) & 0xff, b = n & 0xff;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.35;
}

const ACTIONS = [
  { key: "1", label: "开始对话", action: "start" },
  { key: "2", label: "浏览会话", action: "sessions" },
  { key: "3", label: "打开快捷键帮助", action: "help" },
  { key: "4", label: "打开配置向导", action: "setup" },
  { key: "5", label: "切换语言 / 主题", action: "settings" },
  { key: "6", label: "实时事件流", action: "agentview" },
];

export function Launchpad({ sessions, currentId, onAction, onClose }) {
  const recent = (sessions || []).slice(0, 5);

  useInput((input, key) => {
    if (key.escape || (key.ctrl && input === "c")) { onClose?.(); return; }
    const match = ACTIONS.find(a => a.key === input);
    if (match) { onAction?.(match.action, match.key); return; }
  });

  return React.createElement(
    Box,
    { flexDirection: "column", borderStyle: "single", borderColor: THEME.border, paddingX: 2, paddingY: 1, height: "100%" },
    React.createElement(
      Box,
      { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
      React.createElement(Text, { color: THEME.accent, bold: true }, "🚀 dshyes-tui · Launchpad"),
      React.createElement(Text, { color: THEME.fgMuted }, `${sessions?.length || 0} 个会话`),
    ),
    React.createElement(
      Box,
      { flexDirection: "column", marginBottom: 1 },
      ...ACTIONS.map(a => React.createElement(
        Box,
        { key: a.key, flexDirection: "row" },
        React.createElement(Text, { color: THEME.accent, bold: true }, ` [${a.key}] `),
        React.createElement(Text, { color: THEME.fg }, a.label),
      )),
    ),
    React.createElement(
      Box,
      { flexDirection: "column", marginTop: 1 },
      React.createElement(Text, { color: THEME.accentDim, bold: true }, "── 最近使用"),
      recent.length === 0
        ? React.createElement(Text, { color: THEME.fgDim }, "  (暂无会话)")
        : recent.map((s, i) => {
            const proj = s.projections?.values || {};
            const title = proj.title || s.sessionId || "?";
            const marker = s.sessionId === currentId ? "→" : "·";
            return React.createElement(
              Text,
              { key: s.sessionId, color: THEME.fg },
              `  ${marker} ${String(i + 1).padStart(2)}. ${title.slice(0, 52)}`,
            );
          }),
    ),
    isDarkTheme() ? React.createElement(
      Text,
      { color: THEME.error },
      "⚠ 当前为深色主题 — 若终端是浅色背景，文字将不可见。运行 /theme whale-light 可切换"
    ) : null,
    React.createElement(
      Box,
      { marginTop: 1 },
      React.createElement(Text, { color: THEME.fgMuted }, "按 1-6 选择  ·  Esc 关闭"),
    ),
  );
}
