// dshyes-tui — Launchpad landing overlay: server state + quick actions + recent sessions.
import React, { useMemo, useState, useEffect } from "react";
import { Box, Text, useInput } from "ink";
import { THEME } from "../styles.mjs";
import { webVisibleSessions, hiddenSessionCount, sessionTitle } from "../sessions.mjs";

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

const RECENT_COUNT = 5;

export function Launchpad({ sessions, currentId, onAction, onSelectSession, onClose }) {
  const visible = useMemo(() => webVisibleSessions(sessions), [sessions]);
  const recent = useMemo(
    () => [...visible].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, RECENT_COUNT),
    [visible],
  );
  const hidden = (sessions || []).length - visible.length;
  const [cursor, setCursor] = useState(0);

  useEffect(() => { setCursor(c => Math.min(c, Math.max(0, recent.length - 1))); }, [recent.length]);

  useInput((input, key) => {
    if (key.escape || (key.ctrl && input === "c")) { onClose?.(); return; }
    const match = ACTIONS.find(a => a.key === input);
    if (match) { onAction?.(match.action, match.key); return; }
    if (key.upArrow) { setCursor(c => Math.max(0, c - 1)); return; }
    if (key.downArrow) { setCursor(c => Math.min(recent.length - 1, c + 1)); return; }
    if (key.return && recent[cursor]) { onSelectSession?.(recent[cursor]); return; }
  });

  return React.createElement(
    Box,
    { flexDirection: "column", paddingX: 1, paddingY: 1 },
    React.createElement(
      Box,
      { flexDirection: "column", justifyContent: "flex-start" },
      React.createElement(
        Box,
        { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
        React.createElement(Text, { color: THEME.accent, bold: true }, "🚀 dshyes-tui · Launchpad"),
        React.createElement(
          Text,
          { color: THEME.fgMuted },
          `${visible.length} 个会话${hidden > 0 ? `（+${hidden} 个未命名/侧会话隐藏）` : ""}`,
        ),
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
        { flexDirection: "column" },
        React.createElement(Text, { color: THEME.accentDim, bold: true }, "── 最近使用 ──"),
        recent.length === 0
          ? React.createElement(Text, { color: THEME.fgDim }, "  (暂无会话)")
          : recent.map((s, i) => {
              const proj = s.projections?.values || {};
              const title = sessionTitle(s).slice(0, 52);
              const marker = s.sessionId === currentId ? "→" : "·";
              const selected = i === cursor;
              const diff = Date.now() - (s.updatedAt || 0);
              const age = diff < 60000 ? `${Math.floor(diff / 1000)}s`
                : diff < 3600000 ? `${Math.floor(diff / 60000)}m`
                : diff < 86400000 ? `${Math.floor(diff / 3600000)}h`
                : `${Math.floor(diff / 86400000)}d`;
              return React.createElement(
                Box,
                { key: s.sessionId, flexDirection: "row", backgroundColor: selected ? THEME.userBg : undefined, paddingLeft: 1 },
                React.createElement(Text, { color: selected ? THEME.accent : THEME.fgMuted, bold: selected }, ` ${String(i + 1).padStart(2)}. `),
                React.createElement(Text, { color: selected ? THEME.userFg : THEME.fg, bold: selected }, `${marker} ${title}`),
                React.createElement(Text, { color: THEME.fgMuted }, "  " + age),
              );
            }),
      ),
      ),
    isDarkTheme() ? React.createElement(
      Text,
      { color: THEME.error },
      "⚠ 当前为深色主题 — 若终端是浅色背景，文字将不可见。运行 /theme whale-light 可切换"
    ) : null,
    React.createElement(
      Box,
      { flexDirection: "column", marginTop: 1 },
      React.createElement(Text, { color: THEME.fgMuted }, "按 1-6 选择功能  ·  ↑↓ 选会话  ·  Enter 进入  ·  Esc 关闭"),
    ),
  );
}
