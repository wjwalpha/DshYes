import React from "react";
import { Box, Text } from "ink";
import { THEME, BRAND } from "../styles.mjs";
import { renderMarkdown } from "../markdown.mjs";

function snippet(s, n) {
  if (!s) return "";
  return s.length > n ? s.slice(0, n - 1) + " …" : s;
}

function UserMessage({ text }) {
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, marginBottom: 1 },
    React.createElement(Text, { color: THEME.accent, bold: true }, "› "),
    React.createElement(Text, { color: THEME.userFg, bold: true }, text),
  );
}

function AssistantMessage({ text }) {
  const blocks = renderMarkdown(text);
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, marginBottom: 1 },
    React.createElement(Text, { color: THEME.green, bold: true }, "● "),
    React.createElement(
      Box,
      { flexDirection: "column", flexWrap: "wrap" },
      ...blocks,
    ),
  );
}

function ToolMessage({ text, detail }) {
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, marginBottom: 1 },
    React.createElement(Text, { color: THEME.tool }, "🔧 "),
    React.createElement(
      Box,
      { flexDirection: "column", flexWrap: "wrap" },
      React.createElement(Text, { color: THEME.tool, bold: true }, snippet(text, 120)),
      detail ? React.createElement(Text, { color: THEME.fgMuted }, snippet(detail, 200)) : null,
    ),
  );
}

function SystemMessage({ text }) {
  const blocks = renderMarkdown(text, { muted: true });
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, marginBottom: 1 },
    React.createElement(Text, { color: THEME.fgMuted }, "· "),
    React.createElement(
      Box,
      { flexDirection: "column", flexWrap: "wrap" },
      ...blocks,
    ),
  );
}

function ErrorMessage({ text }) {
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, marginBottom: 1 },
    React.createElement(Text, { color: THEME.red, bold: true }, "✗ "),
    React.createElement(Text, { color: THEME.red }, text),
  );
}

function Message({ role, text, detail }) {
  if (!text) return null;
  if (role === "user") return React.createElement(UserMessage, { text });
  if (role === "assistant") return React.createElement(AssistantMessage, { text });
  if (role === "tool") return React.createElement(ToolMessage, { text, detail });
  if (role === "error") return React.createElement(ErrorMessage, { text });
  return React.createElement(SystemMessage, { text });
}

function estimateLines(m) {
  if (!m || !m.text) return 1;
  const t = String(m.text);
  let lines = t.split(/\n/).length;
  if (m.role === "tool") lines += 1;
  if (m.detail) lines += 1;
  return Math.max(1, Math.min(12, lines + 1));
}

const RAIL_MARK = {
  user: { glyph: "›", color: THEME.accent, label: "user" },
  assistant: { glyph: "●", color: THEME.green, label: "assistant" },
  tool: { glyph: "🔧", color: THEME.tool, label: "tool" },
  error: { glyph: "✗", color: THEME.red, label: "error" },
  system: { glyph: "·", color: THEME.fgMuted, label: "system" },
};

function Rail({ visible }) {
  return React.createElement(
    Box,
    { flexDirection: "column", marginRight: 1, justifyContent: "flex-start" },
    visible.map((m, i) => {
      const meta = RAIL_MARK[m.role] || RAIL_MARK.system;
      return React.createElement(
        Text,
        { key: `rail-${i}`, color: meta.color, bold: meta.label === "user" },
        `${meta.glyph} `,
      );
    }),
  );
}

export function MessagesList({ messages, maxLines = 48 }) {
  if (!messages || messages.length === 0) {
    return React.createElement(
      Box,
      { flexDirection: "column", paddingX: 1, paddingBottom: 1 },
      React.createElement(Text, { key: "empty-title", color: THEME.accent, bold: true }, "● dshyes-tui"),
      React.createElement(Text, { key: "empty-hint-1", color: THEME.fgMuted }, "  输入消息开始对话，斜杠命令: /help"),
      React.createElement(Text, { key: "empty-hint-2", color: THEME.fgMuted }, "  /quit 退出  ·  /sessions 历史  ·  /clear 清屏  ·  Ctrl+B 侧栏"),
    );
  }
  // Tail-limit: render only the newest messages that fit the line budget.
  let remaining = maxLines;
  let startIndex = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    const est = estimateLines(messages[i]);
    if (remaining - est < 0 && i !== messages.length - 1) { startIndex = i + 1; break; }
    remaining -= est;
  }
  const visible = messages.slice(startIndex);
  const hidden = startIndex;

  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1 },
    React.createElement(Rail, { visible }),
    React.createElement(
      Box,
      { flexDirection: "column", flexWrap: "wrap" },
      hidden > 0
        ? React.createElement(Text, { key: "__hidden__", color: THEME.fgMuted }, `  ↑ 上方还有 ${hidden} 条消息（${messages.length} 条）· /export 导出完整对话`)
        : null,
      visible.map((m, i) => React.createElement(Message, { key: startIndex + i, ...m })),
    ),
  );
}

export { snippet };
