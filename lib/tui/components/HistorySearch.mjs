import React, { useState, useEffect, useMemo } from "react";
import { Box, Text, useInput } from "ink";
import { THEME, BRAND } from "../styles.mjs";

const MAX_ROWS = 12;

function fmtEntry(s) {
  const one = String(s || "").replace(/\s+/g, " ").trim();
  return one.length > 66 ? one.slice(0, 65) + "…" : one;
}

/**
 * History search overlay (Ctrl+R) — filter past prompts, Enter inserts the selection.
 */
export function HistorySearch({ history, onSelect, onClose }) {
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = history.slice().reverse();
    if (!q) return base;
    return base.filter(h => String(h || "").toLowerCase().includes(q));
  }, [history, query]);

  useEffect(() => { setCursor(0); }, [query, matches.length]);

  useInput((input, key) => {
    if (key.escape) { onClose?.(); return; }
    if (key.return) {
      const m = matches[cursor];
      if (m) onSelect?.(m);
      return;
    }
    if (key.upArrow) { setCursor(c => Math.max(0, c - 1)); return; }
    if (key.downArrow) { setCursor(c => Math.min(matches.length - 1, c + 1)); return; }
    if (key.backspace) { setQuery(q => q.slice(0, -1)); return; }
    if (key.delete) { setQuery(q => q.slice(0, -1)); return; }
    if (key.ctrl && input === "c") { onClose?.(); return; }
    if (input && !key.ctrl && !key.meta) {
      setQuery(q => (q + input).slice(0, 240));
    }
  }, { isActive: true });

  const visible = matches.slice(0, MAX_ROWS);
  const truncated = matches.length > MAX_ROWS;

  return React.createElement(
    Box,
    { flexDirection: "column", paddingX: 1, paddingY: 1, borderStyle: "single", borderColor: THEME.border },
    React.createElement(
      Box,
      { flexDirection: "row", marginBottom: 1 },
      React.createElement(Text, { color: BRAND.accent, bold: true }, "⌕ 历史搜索"),
      React.createElement(Text, { color: THEME.fgMuted }, `  (${matches.length}${truncated ? `+${matches.length - MAX_ROWS} 更多` : ""})`),
    ),
    React.createElement(
      Box,
      { flexDirection: "row", marginBottom: 1, borderStyle: "single", borderColor: THEME.borderDim, paddingX: 1 },
      React.createElement(Text, { color: THEME.accent }, "⌕ "),
      React.createElement(Text, { color: THEME.prompt, bold: true }, query),
      React.createElement(Text, { inverse: true }, " "),
    ),
    visible.length === 0
      ? React.createElement(Text, { color: THEME.fgDim }, query ? "没有匹配的历史" : "没有历史记录")
      : visible.map((h, i) => {
          const selected = i === cursor;
          const bg = selected ? THEME.userBg : undefined;
          return React.createElement(
            Box,
            { key: h + "#" + i, flexDirection: "row", paddingX: 1, backgroundColor: bg },
            React.createElement(Text, { color: selected ? THEME.accent : THEME.fgMuted, bold: selected }, ` ${String(i + 1).padStart(2)}. `),
            React.createElement(Text, { color: selected ? THEME.userFg : THEME.fg, bold: selected }, fmtEntry(h)),
          );
        }),
    React.createElement(Text, { color: THEME.fgMuted }, "  ↑/↓ 选择  ·  Enter 插入到输入框  ·  Esc 关闭"),
  );
}
