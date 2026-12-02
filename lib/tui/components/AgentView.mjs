// dshyes-tui — live event overlay (last N events from session/events).
import React, { useEffect, useRef, useState } from "react";
import { Box, Text, useInput } from "ink";
import { THEME } from "../styles.mjs";
import { sessionEvents } from "../client.mjs";

const MAX_EVENTS = 30;

export function AgentView({ sessionId, cookie, onClose }) {
  const [events, setEvents] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [tick, setTick] = useState(0);
  const timerRef = useRef(null);

  useInput((input, key) => {
    if (key.escape || (key.ctrl && input === "c")) { onClose?.(); return; }
    if (key.upArrow) { setCursor(c => (c === null ? null : Math.max(0, c - 1))); return; }
    if (key.downArrow) { setCursor(c => (c === null ? 0 : Math.min(events.length - 1, c + 1))); return; }
  });

  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const res = await sessionEvents({ sessionId, maxMessages: MAX_EVENTS, cookie });
        if (!alive) return;
        const recs = (res?.records || []).slice().reverse();
        setEvents(recs.map(r => {
          const ev = r?.event || {};
          const data = ev?.data || {};
          return {
            seq: ev?.seq ?? r?.seq,
            type: ev?.type || "?",
            data,
          };
        }));
      } catch { /* ignore */ }
      setTick(t => t + 1);
    };
    poll();
    timerRef.current = setInterval(poll, 1500);
    return () => { alive = false; if (timerRef.current) clearInterval(timerRef.current); };
  }, [sessionId, cookie]);

  return React.createElement(
    Box,
    { flexDirection: "column", borderStyle: "single", borderColor: THEME.border, paddingX: 1, paddingY: 1, height: "100%" },
    React.createElement(
      Box,
      { flexDirection: "row", justifyContent: "space-between", marginBottom: 1 },
      React.createElement(Text, { color: THEME.accent, bold: true }, "📡 实时事件流"),
      React.createElement(Text, { color: THEME.fgMuted }, `${events.length} 条 · ${tick}`),
    ),
    React.createElement(
      Box,
      { flexDirection: "column", flexGrow: 1, minHeight: 1 },
      events.length === 0
        ? React.createElement(Text, { color: THEME.fgDim }, "暂无事件")
        : events.map((e, i) => {
            const bg = cursor === i ? THEME.userBg : undefined;
            const fg = cursor === i ? THEME.userFg : THEME.fg;
            const detail = formatDetail(e);
            const ts = e.seq ? `#${e.seq}` : "";
            return React.createElement(
              Text,
              { key: `${e.seq ?? i}-${i}`, color: fg, backgroundColor: bg, paddingX: 0 },
              `${ts} ${colorType(e.type)} ${detail}`,
            );
          }),
    ),
    React.createElement(Text, { color: THEME.fgMuted }, "按 Esc 关闭 · ↑/↓ 选择 · 每 1.5s 刷新"),
  );
}

function colorType(t) {
  if (t?.startsWith("assistant")) return "·assistant";
  if (t?.startsWith("tool")) return "·tool";
  if (t?.startsWith("turn")) return "·turn";
  if (t?.startsWith("error")) return "·error";
  return "·" + t;
}

function formatDetail(e) {
  const d = e.data || {};
  if (e.type?.startsWith("assistant")) {
    const content = d?.message?.content;
    if (Array.isArray(content)) {
      const txt = content.filter(c => c?.type === "text" && c.text).map(c => c.text).join(" ").slice(0, 120);
      if (txt) return txt;
    }
    if (d?.text) return String(d.text).slice(0, 120);
    return "[assistant]";
  }
  if (e.type?.startsWith("tool")) {
    const name = d?.name || d?.tool || "?";
    return `🔧 ${name}`;
  }
  if (e.type?.startsWith("turn")) return String(e.type);
  if (e.type?.startsWith("error")) return String(d?.message ?? JSON.stringify(d)).slice(0, 120);
  return JSON.stringify(d).slice(0, 120);
}
