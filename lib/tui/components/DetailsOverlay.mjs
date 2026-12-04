import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
import { THEME } from "../styles.mjs";

/**
 * DetailsOverlay — the transcript-details dialog.
 *
 * dsh-tui parity (src/components/dialogs.ts DetailsDialog + /details):
 * two rows — Tool cards (collapsed / expanded / hidden) and Reasoning
 * (shown / hidden). Keys: ↑/↓ move · Tab toggles the selected row and
 * applies the change immediately · Enter/Esc closes.
 *
 * The overlay owns the keyboard while open (App.mjs treats detailsOpen as
 * an active overlay and stops handling keys itself).
 */
function toolLabel(v) {
  if (v === "expanded") return "展开 (全文)";
  if (v === "hidden") return "隐藏";
  return "折叠 (预览)";
}

export function DetailsOverlay({ toolVisibility, showReasoning, onCycleToolVisibility, onToggleReasoning, onClose }) {
  const [sel, setSel] = useState(0);

  useInput((input, key) => {
    if (key.escape || key.return) { onClose?.(); return; }
    if (key.upArrow) { setSel((s) => (s + 1) % 2); return; }
    if (key.downArrow) { setSel((s) => (s + 1) % 2); return; }
    if (key.tab) {
      if (sel === 0) onCycleToolVisibility?.();
      else onToggleReasoning?.();
      return;
    }
  });

  const row = (idx, name, value) => {
    const active = sel === idx;
    return React.createElement(
      Box,
      { key: name, flexDirection: "row", paddingLeft: 2 },
      React.createElement(Text, { color: active ? THEME.accent : THEME.fgMuted }, active ? "▸ " : "  "),
      React.createElement(Text, { color: active ? THEME.fg : THEME.fgMuted, bold: active }, name),
      React.createElement(Text, { color: THEME.accent }, `  ${value}`),
    );
  };

  return React.createElement(
    Box,
    { flexDirection: "column", borderStyle: "single", borderColor: THEME.border, paddingX: 1, paddingY: 1 },
    React.createElement(Text, { color: THEME.accent, bold: true }, "会话细节"),
    React.createElement(Text, { color: THEME.fgDim }, "  （Tab 切换并立即生效）"),
    row(0, "工具卡片", toolLabel(toolVisibility)),
    row(1, "推理内容", showReasoning ? "显示" : "隐藏"),
    React.createElement(Text, { color: THEME.fgMuted }, "  ↑/↓ 移动 · Tab 切换 · Enter/Esc 关闭"),
  );
}