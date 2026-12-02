// dshyes-tui — side panel (Ctrl+B) with 4 panels: Overview / Activity / Messages / Help.
// Arrow ←/→ or 1-4 to switch; Esc closes via App-level useInput.
import React, { useState } from "react";
import { Box, Text, useInput } from "ink";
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

const PANEL_IDS = ["overview", "activity", "messages", "help"];
const PANEL_LABELS = { overview: "概览", activity: "活动", messages: "消息", help: "帮助" };

export function SidePanel({ sessionId, messages, status, model, sessions, currentId, pinned, onClose }) {
  const [panel, setPanel] = useState("overview");

  useInput((input, key) => {
    if (key.leftArrow) { setPanel(p => PANEL_IDS[(PANEL_IDS.indexOf(p) - 1 + PANEL_IDS.length) % PANEL_IDS.length]); return; }
    if (key.rightArrow) { setPanel(p => PANEL_IDS[(PANEL_IDS.indexOf(p) + 1) % PANEL_IDS.length]); return; }
    if (input && input >= "1" && input <= "4") {
      setPanel(PANEL_IDS[Number(input) - 1]);
      return;
    }
  });

  const m = model || {};
  const total = (status?.inTok || 0) + (status?.outTok || 0);
  const pins = (pinned || []).length
    ? sessions?.filter(s => (pinned || []).includes(s.sessionId)).slice(0, 5) : [];

  const renderOverview = () => React.createElement(
    Box, { flexDirection: "column" },
    React.createElement(Text, { color: THEME.fgMuted }, "当前会话"),
    React.createElement(Row, { label: "标题", value: (status?.title || "?").slice(0, 26) }),
    React.createElement(Row, { label: "模型", value: m.provider ? `${m.provider}/${m.model}`.slice(0, 26) : "?" }),
    React.createElement(Row, { label: "目录", value: (status?.cwd || "?").slice(-24) }),
    React.createElement(Row, { label: "分支", value: status?.branch || "—" }),
    React.createElement(Separator),
    React.createElement(Text, { color: THEME.fgMuted }, "Token"),
    React.createElement(Row, { label: "↑ input", value: fmtTokens(status?.inTok || 0) }),
    React.createElement(Row, { label: "↓ output", value: fmtTokens(status?.outTok || 0) }),
    React.createElement(Row, { label: "总计", value: fmtTokens(total) }),
    pins.length
      ? React.createElement(
          Box, { flexDirection: "column", marginTop: 1 },
          React.createElement(Text, { color: THEME.fgMuted }, "★ 星标"),
          pins.map(s => React.createElement(
            Text, { key: s.sessionId, color: THEME.fg },
            `  ${(s.projections?.values?.title || s.sessionId || "?").slice(0, 30)}`,
          )),
        )
      : null,
  );

  const renderActivity = () => {
    // Last 8 messages as activity, newest last
    const recent = (messages || []).slice(-8);
    return React.createElement(
      Box, { flexDirection: "column" },
      React.createElement(Text, { color: THEME.fgMuted }, "最近活动（时间顺序）"),
      recent.length === 0
        ? React.createElement(Text, { color: THEME.fgDim }, "  (暂无)")
        : recent.map((msg, i) => React.createElement(
            Text, { key: i, color: THEME.fg },
            `  ${marker(msg.role)} ${String(msg.text || "").replace(/\s+/g, " ").slice(0, 40)}`,
          )),
    );
  };

  const renderMessages = () => React.createElement(
    Box, { flexDirection: "column" },
    React.createElement(Text, { color: THEME.fgMuted }, `消息 (${messages.length})`),
    React.createElement(Row, { label: "用户", value: String((messages || []).filter(m => m.role === "user").length) }),
    React.createElement(Row, { label: "助手", value: String((messages || []).filter(m => m.role === "assistant").length) }),
    React.createElement(Row, { label: "工具", value: String((messages || []).filter(m => m.role === "tool").length) }),
    React.createElement(Row, { label: "系统", value: String((messages || []).filter(m => m.role === "system" || m.role === "error").length) }),
  );

  const renderShortcuts = () => React.createElement(
    Box, { flexDirection: "column" },
    React.createElement(Text, { color: THEME.fgMuted }, "快捷键"),
    ...[
      ["Enter", "发送 / 选择"],
      ["Shift+Enter", "换行"],
      ["↑ / ↓", "历史回溯"],
      ["Ctrl+R", "历史搜索"],
      ["Ctrl+B", "切换侧栏"],
      ["Ctrl+E", "外部编辑"],
      ["Ctrl+L", "重绘画布"],
      ["Esc", "分层关闭"],
      ["Tab", "补全"],
    ].map(([k, v]) => React.createElement(
      Box, { key: k, flexDirection: "row", marginBottom: 0 },
      React.createElement(Text, { color: THEME.accent, bold: true }, ` ${k.padEnd(12)}`),
      React.createElement(Text, { color: THEME.fg }, v),
    )),
  );

  const panels = { overview: renderOverview(), activity: renderActivity(), messages: renderMessages(), help: renderShortcuts() };

  return React.createElement(
    Box,
    { flexDirection: "column", width: 36, borderLeftStyle: "single", borderLeftColor: THEME.border, paddingX: 1 },
    React.createElement(
      Box,
      { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
      React.createElement(Text, { color: BRAND.accent, bold: true }, "📂 侧栏"),
      React.createElement(Text, { color: THEME.fgMuted }, "←/→ 切换"),
    ),
    React.createElement(
      Box,
      { flexDirection: "row", marginBottom: 1 },
      PANEL_IDS.map(id => React.createElement(
        Text,
        { key: id, color: panel === id ? THEME.accent : THEME.fgMuted, bold: panel === id },
        `${panel === id ? "▸" : "·"}${PANEL_LABELS[id]} `,
      )),
    ),
    React.createElement(Box, { flexDirection: "column", flexGrow: 1 }, panels[panel]),
  );

  function marker(role) {
    if (role === "user") return "›";
    if (role === "assistant") return "●";
    if (role === "tool") return "🔧";
    if (role === "error") return "✗";
    return "·";
  }
}
