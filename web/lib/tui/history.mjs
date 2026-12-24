/**
 * dshyes-tui — map session/events records into WeChat-style messages.
 * Pure (no I/O). Only user/message and assistant/message events with
 * text content produce messages; everything else (tools, jobs, steps)
 * is filtered out. Consecutive identical assistant messages are deduped.
 */
export function historyFromRecords(records) {
  const out = [];
  for (const rec of records || []) {
    const ev = rec?.event;
    if (!ev) continue;
    if (ev.type === "user/message") {
      const c = ev.data?.content;
      if (!Array.isArray(c)) continue;
      const text = c.filter(x => x?.type === "text").map(x => x.text || "").join("\n").trim();
      if (text) out.push({ role: "user", text });
    } else if (ev.type === "assistant/message") {
      const c = ev.data?.message?.content;
      if (!Array.isArray(c)) continue;
      const reasoning = c.filter(x => x?.type === "reasoning").map(x => x.text || "").join("\n").trim();
      const text = c.filter(x => x?.type === "text").map(x => x.text || "").join("\n").trim();
      if (reasoning) out.push({ role: "reasoning", text: reasoning, finalized: true });
      if (text) out.push({ role: "assistant", text, finalized: true });
    }
  }
  return out.filter((m, i, arr) => !(m.role === "assistant" && i > 0 && arr[i - 1]?.role === "assistant" && arr[i - 1].text === m.text));
}
