import React, { useState, useEffect, useMemo } from "react";
import { Box, Text, useInput } from "ink";
import { THEME, BRAND } from "../styles.mjs";

const fmtTime = (ms) => {
  if (!ms) return "?";
  const d = new Date(ms);
  const diff = Date.now() - d.getTime();
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s`;
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)}m`;
  if (diff < 86400_000) return `${Math.floor(diff / 3600_000)}h`;
  return d.toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" });
};

/**
 * Sessions overlay — list of recent sessions with filter input + cursor navigation.
 */
export function SessionsList({ sessions, currentId, onSelect, onClose }) {
  const [filter, setFilter] = useState("");
  const [cursor, setCursor] = useState(0);

  const filtered = useMemo(() => {
    if (!filter) return sessions;
    const frag = filter.toLowerCase();
    return sessions.filter(s => {
      const proj = s.projections?.values || {};
      const title = (proj.title || s.sessionId || "").toLowerCase();
      const cwd = (proj.workingDirectory || s.cwd || "").toLowerCase();
      return title.includes(frag) || cwd.includes(frag) || (s.sessionId || "").toLowerCase().includes(frag);
    });
  }, [sessions, filter]);

  useEffect(() => { setCursor(0); }, [filtered.length]);

  useInput((input, key) => {
    if (key.escape) { onClose?.(); return; }
    if (key.return) { onSelect?.(filtered[cursor]); return; }
    if (key.upArrow) { setCursor(c => Math.max(0, c - 1)); return; }
    if (key.downArrow) { setCursor(c => Math.min(filtered.length - 1, c + 1)); return; }
    if (key.backspace) { setFilter(f => f.slice(0, -1)); return; }
    if (key.delete) { setFilter(f => f.slice(0, -1)); return; }
    if (key.ctrl && input === "c") { onClose?.(); return; }
    // regular filter input
    if (input && !key.ctrl && !key.meta) {
      setFilter(f => (f + input).slice(0, 120));
    }
  });

  const visible = filtered.slice(0, 15);

  return React.createElement(
    Box,
    { flexDirection: "column", paddingX: 1, paddingY: 1, borderStyle: "single", borderColor: THEME.border },
    React.createElement(
      Box,
      { flexDirection: "row", marginBottom: 1 },
      React.createElement(Text, { color: THEME.accent, bold: true }, "📚 历史对话"),
      React.createElement(Text, { color: THEME.fgMuted }, `  (${filtered.length}${filter ? ` / ${sessions.length}` : ""})`),
    ),
    React.createElement(
      Box,
      { flexDirection: "row", marginBottom: 1, borderStyle: "single", borderColor: THEME.borderDim, paddingX: 1 },
      React.createElement(Text, { color: THEME.accent }, "⌕ "),
      React.createElement(Text, { color: THEME.prompt, bold: true }, filter),
      React.createElement(Text, { inverse: true }, " "),
    ),
    visible.length === 0
      ? React.createElement(Text, { color: THEME.fgDim }, filter ? "没有匹配的会话" : "没有任何会话")
      : visible.map((s, i) => {
          const proj = s.projections?.values || {};
          const m = proj.modelSelection?.lastUsed;
          const mark = s.sessionId === currentId ? "→" : "·";
          const title = (proj.title || s.sessionId || "?").slice(0, 50);
          const cwd = (proj.workingDirectory || s.cwd || "").slice(0, 35);
          const selected = i === cursor;
          const bg = selected ? THEME.userBg : undefined;
          const fg = selected ? THEME.userFg : THEME.fg;
          return React.createElement(
            Box,
            { key: s.sessionId, flexDirection: "row", paddingX: 1, backgroundColor: bg },
            React.createElement(Text, { color: selected ? THEME.accent : THEME.fgMuted, bold: selected }, ` ${String(i + 1).padStart(2)}. `),
            React.createElement(Text, { color: selected ? THEME.accent : THEME.accentDim, bold: selected }, mark + " "),
            React.createElement(Text, { color: fg, bold: selected }, title),
            React.createElement(Text, { color: THEME.fgMuted }, "  "),
            React.createElement(Text, { color: THEME.fgMuted }, m ? `${m.provider}/${m.model}` : "(无模型)"),
            React.createElement(Text, { color: THEME.fgMuted }, "  " + fmtTime(s.updatedAt)),
            cwd ? React.createElement(Text, { color: THEME.fgMuted }, "  " + cwd) : null,
          );
        }),
    React.createElement(Text, { color: THEME.fgMuted }, "  ↑/↓ 选择  ·  Enter 切换  ·  Esc 关闭  ·  输入以过滤"),
  );
}
