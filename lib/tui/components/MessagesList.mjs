import React from "react";
import { Box, Text, useStdout } from "ink";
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

function ReasoningMessage({ text, width }) {
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, marginBottom: 1 },
    React.createElement(Text, { color: THEME.fgDim, bold: true }, "💭 "),
    React.createElement(
      Box,
      { flexDirection: "column" },
      React.createElement(
        Text,
        { color: THEME.fgDim, italic: true },
        text,
      ),
    ),
  );
}

function AssistantMessage({ text, width }) {
  const blocks = renderMarkdown(text, { width });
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

function formatDuration(ms) {
  if (ms == null || !Number.isFinite(ms) || ms < 0) return null;
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

const DIFF_MAX_LINES = 8;

/**
 * Detect + split a result string into unified-diff lines.
 * Returns an array of { kind: "add"|"del"|"hunk"|"ctx"|"meta", text } when the
 * text is diff-like (≥2 +/- lines), else null.
 */
export function parseDiff(text) {
  if (!text || typeof text !== "string") return null;
  const lines = text.split("\n");
  let add = 0, del = 0;
  for (const ln of lines) {
    if (ln.startsWith("+") && !ln.startsWith("+++")) add++;
    else if (ln.startsWith("-") && !ln.startsWith("---")) del++;
  }
  if (add + del < 2) return null;
  return lines.map((ln) => {
    if (ln.startsWith("+++") || ln.startsWith("---")) return { kind: "meta", text: ln };
    if (ln.startsWith("@@")) return { kind: "hunk", text: ln };
    if (ln.startsWith("+")) return { kind: "add", text: ln };
    if (ln.startsWith("-")) return { kind: "del", text: ln };
    return { kind: "ctx", text: ln };
  });
}

function ToolMessage({ text, detail, status, resultText, durationMs }) {
  const icon = status === "error" ? "✗" : status === "running" ? "⟳" : status === "ok" ? "✓" : "🔧";
  const iconColor = status === "error" ? THEME.red : status === "ok" ? THEME.green : status === "running" ? THEME.tool : THEME.tool;
  const name = (text || "").replace(/^🔧\s*/, "");
  const dur = formatDuration(durationMs);
  const diff = status !== "running" ? parseDiff(resultText) : null;
  return React.createElement(
    Box,
    { flexDirection: "row", paddingX: 1, marginBottom: 1 },
    React.createElement(Text, { color: iconColor, bold: true }, `${icon} `),
    React.createElement(
      Box,
      { flexDirection: "column", flexWrap: "wrap" },
      React.createElement(
        Box,
        { flexDirection: "row" },
        React.createElement(Text, { color: THEME.tool, bold: true }, snippet(name, 120)),
        dur ? React.createElement(Text, { color: THEME.fgMuted }, `  ${dur}`) : null,
      ),
      detail ? React.createElement(Text, { color: THEME.fgMuted }, snippet(detail, 200)) : null,
      diff
        ? React.createElement(
            Box,
            { flexDirection: "column" },
            ...diff.slice(0, DIFF_MAX_LINES).map((d, i) =>
              React.createElement(
                Text,
                { key: i, color: d.kind === "add" ? THEME.green : d.kind === "del" ? THEME.red : d.kind === "hunk" ? THEME.accent : THEME.fgMuted },
                d.text
              )
            ),
            diff.length > DIFF_MAX_LINES
              ? React.createElement(Text, { color: THEME.fgMuted, italic: true }, `  … +${diff.length - DIFF_MAX_LINES} more`)
              : null
          )
        : resultText
          ? React.createElement(Text, { color: status === "error" ? THEME.red : THEME.fgMuted, italic: true }, snippet(resultText, 300))
          : null,
    ),
  );
}

function SystemMessage({ text, width }) {
  const blocks = renderMarkdown(text, { muted: true, width });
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

function Message({ role, text, detail, width, status, resultText, durationMs }) {
  if (!text) return null;
  if (role === "user") return React.createElement(UserMessage, { text });
  if (role === "assistant") return React.createElement(AssistantMessage, { text, width });
  if (role === "reasoning") return React.createElement(ReasoningMessage, { text, width });
  if (role === "tool") return React.createElement(ToolMessage, { text, detail, status, resultText, durationMs });
  if (role === "error") return React.createElement(ErrorMessage, { text });
  return React.createElement(SystemMessage, { text, width });
}

function estimateLines(m) {
  if (!m || !m.text) return 1;
  const t = String(m.text);
  let lines = t.split(/\n/).length;
  if (m.role === "tool") lines += 1;
  if (m.detail) lines += 1;
  return Math.max(1, Math.min(12, lines + 1));
}

export function MessagesList({ messages, maxLines = 48, backOffset = 0 }) {
  const { stdout } = useStdout();
  // Content column ≈ stdout.columns - (box paddingX 2). Clamp generously;
  // list items subtract their own paddingLeft + marker.
  const width = Math.max(40, (stdout?.columns || 80) - 4);
  if (!messages || messages.length === 0) {
    return React.createElement(
      Box,
      { flexDirection: "column", paddingX: 1, paddingBottom: 1 },
      React.createElement(Text, { key: "empty-title", color: THEME.accent, bold: true }, "● dshyes-tui"),
      React.createElement(Text, { key: "empty-hint-1", color: THEME.fgMuted }, "  输入消息开始对话，斜杠命令: /help"),
      React.createElement(Text, { key: "empty-hint-2", color: THEME.fgMuted }, "  /quit 退出  ·  /sessions 历史  ·  /clear 清屏  ·  Ctrl+B 侧栏"),
    );
  }
  // Line budget: render at most maxLines message-lines near the anchor.
  // backOffset = lines we scroll ABOVE the tail window (0 = newest).
  const estimates = messages.map(estimateLines);
  const total = estimates.reduce((a, b) => a + b, 0);
  let startIndex;
  if (backOffset <= 0) {
    // Tail-limit: render only the newest messages that fit the line budget.
    let remaining = maxLines;
    startIndex = 0;
    for (let i = messages.length - 1; i >= 0; i--) {
      const est = estimateLines(messages[i]);
      if (remaining - est < 0 && i !== messages.length - 1) { startIndex = i + 1; break; }
      remaining -= est;
    }
  } else {
    const windowTop = Math.max(0, total - backOffset - maxLines);
    let cum = 0; startIndex = 0;
    for (let i = 0; i < messages.length; i++) {
      if (cum >= windowTop) { startIndex = i; break; }
      cum += estimates[i];
      startIndex = i + 1;
    }
  }
  const hidden = startIndex;
  const cap = Math.max(3, maxLines);
  let acc = 0;
  const visible = [];
  for (let i = startIndex; i < messages.length; i++) {
    const est = estimates[i];
    if (visible.length > 0 && acc + est > cap) break;
    visible.push(messages[i]);
    acc += est;
  }
  const hiddenBelow = Math.max(0, messages.length - startIndex - visible.length);

  return React.createElement(
    Box,
    { flexDirection: "column", paddingX: 1 },
    React.createElement(
      Box,
      { flexDirection: "column" },
      hidden > 0 || backOffset > 0
        ? React.createElement(
            Text,
            { key: "__hidden__", color: THEME.fgMuted },
            `  ↑ 上方还有 ${hidden} 条消息（${messages.length} 条）· /export 导出完整对话` + (backOffset > 0 ? " · ↓ PageDown 回到底部" : ""),
          )
        : null,
      hiddenBelow > 0
        ? React.createElement(Text, { key: "__hidden_below__", color: THEME.fgMuted }, `  ↑ 当前视窗下方还有 ${hiddenBelow} 条（回到最新: PageDown）`)
        : null,
      visible.map((m, i) => React.createElement(Message, { key: startIndex + i, width, ...m })),
    ),
  );
}

export { snippet, estimateLines };
