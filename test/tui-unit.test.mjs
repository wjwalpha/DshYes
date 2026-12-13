import { test } from "node:test";
import assert from "node:assert/strict";

function textOf(node) {
  if (!node) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  return textOf(node.props?.children ?? node.props?.text ?? "");
}

function nodeTexts(nodes) {
  // Collect every Text leaf's string content from a renderMarkdown/inline tree.
  const out = [];
  const walk = (n) => {
    if (n == null) return;
    if (typeof n === "string" || typeof n === "number") { out.push(String(n)); return; }
    if (Array.isArray(n)) { n.forEach(walk); return; }
    // ink element: children is a prop
    if (n.props) {
      // Ignore fancy props; walk children
      walk(n.props.children);
    }
  };
  walk(nodes);
  return out;
}

test("vim: insert mode passes through", async () => {
  const vim = await import("../lib/tui/vim.mjs");
  const next = vim.handleVimKey({ value: "abc", cursor: 3, mode: "insert", pendingD: false }, "x", null);
  assert.equal(next.mode, "insert");
  assert.equal(next.value, "abc");
});

test("vim: normal-mode 'i' enters insert, 'a' enters insert after cursor", async () => {
  const vim = await import("../lib/tui/vim.mjs");
  const i = vim.handleVimKey({ value: "abc", cursor: 2, mode: "normal", pendingD: false }, "i", null);
  assert.equal(i.mode, "insert");
  const a = vim.handleVimKey({ value: "abc", cursor: 1, mode: "normal", pendingD: false }, "a", null);
  assert.equal(a.mode, "insert");
  assert.equal(a.cursor, 2);
});

test("vim: 'j'/'k' move between lines with column clamp", async () => {
  const vim = await import("../lib/tui/vim.mjs");
  const v = "aaaaa\nbb\ncc";
  // j: from line 1 col 1 down to line 2 ("bb") col 1 -> within line 2 content
  let st = { value: v, cursor: 1, mode: "normal", pendingD: false };
  const j = vim.handleVimKey(st, "j", null);
  assert.equal(j.cursor, 7); // 6 + 1 clamped to [6, 8]
  // j again: from line 2 col 1 down to line 3 ("cc") col 1 -> end of line
  st = { value: v, cursor: 7, mode: "normal", pendingD: false };
  const j2 = vim.handleVimKey(st, "j", null);
  assert.equal(j2.cursor, 10); // 9 + 1 clamped to [9, 11]
  // k: from line 3 back up to line 2 col 1
  st = { value: v, cursor: 10, mode: "normal", pendingD: false };
  const k = vim.handleVimKey(st, "k", null);
  assert.equal(k.cursor, 7);
  // k from line 2 col 1 up to line 1 col 1
  st = { value: v, cursor: 7, mode: "normal", pendingD: false };
  const k2 = vim.handleVimKey(st, "k", null);
  assert.equal(k2.cursor, 1);
});

test("vim: 'dd' deletes the current line", async () => {
  const vim = await import("../lib/tui/vim.mjs");
  const v = "line1\nline2\nline3";
  const first = vim.handleVimKey({ value: v, cursor: 8, mode: "normal", pendingD: false }, "d", null);
  assert.equal(first.pendingD, true);
  const second = vim.handleVimKey({ ...first, pendingD: true }, "d", null);
  assert.equal(second.value, "line1\nline3");
});

test("vim: '$' goes to line end, '0' to line start", async () => {
  const vim = await import("../lib/tui/vim.mjs");
  const v = "ab\ncd";
  const end = vim.handleVimKey({ value: v, cursor: 2, mode: "normal", pendingD: false }, "$", null);
  assert.equal(end.cursor, 2);
  const start = vim.handleVimKey({ value: v, cursor: 4, mode: "normal", pendingD: false }, "0", null);
  assert.equal(start.cursor, 3);
});

test("vim: 'x' deletes char under cursor", async () => {
  const vim = await import("../lib/tui/vim.mjs");
  const r = vim.handleVimKey({ value: "abc", cursor: 1, mode: "normal", pendingD: false }, "x", null);
  assert.equal(r.value, "ac");
});

test("vim: 'G' jumps to end of buffer, 'w'/'b' word motions", async () => {
  const vim = await import("../lib/tui/vim.mjs");
  const v = "one two three";
  const g = vim.handleVimKey({ value: v, cursor: 0, mode: "normal", pendingD: false }, "G", null);
  assert.equal(g.cursor, v.length);
  const w = vim.handleVimKey({ value: v, cursor: 0, mode: "normal", pendingD: false }, "w", null);
  assert.equal(w.cursor, 4); // start of "two"
});

test("mention: fuzzyScore ranks prefix matches above mid-string matches", async () => {
  const m = await import("../lib/tui/mention.mjs");
  assert.equal(m.fuzzyScore("", "anything"), 0);
  const prefix = m.fuzzyScore("ab", "abc");
  const mid = m.fuzzyScore("ab", "axb");
  assert.notEqual(prefix, -1, "prefix match");
  assert.notEqual(mid, -1, "mid match");
  assert.ok(prefix < mid, `prefix ${prefix} should beat mid ${mid}`);
});

test("mention: fuzzyScore returns -1 for no match", async () => {
  const m = await import("../lib/tui/mention.mjs");
  assert.equal(m.fuzzyScore("zzz", "abc"), -1);
});

test("mention: findMentions respects the limit and returns cwd-relative paths", async () => {
  const m = await import("../lib/tui/mention.mjs");
  const cwd = new URL("./", import.meta.url).pathname + "..";
  const list = m.findMentions(cwd, "test", { limit: 3 });
  assert.ok(Array.isArray(list));
  assert.ok(list.length <= 3);
  for (const p of list) {
    assert.ok(!p.startsWith("/"), `no absolute path: ${p}`);
    assert.ok(!p.includes("node_modules"), `skipped node_modules: ${p}`);
  }
});

test("markdown: tables render without crashing and keep cell content", async () => {
  const md = await import("../lib/tui/markdown.mjs");
  const nodes = md.renderMarkdown("| Name | Value |\n| --- | --- |\n| alpha | 1 |\n| beta | 2 |\n");
  const texts = nodeTexts(nodes);
  assert.ok(texts.join(" ").includes("Name"));
  assert.ok(texts.join(" ").includes("alpha"));
  assert.ok(texts.join(" ").includes("beta"));
});

test("markdown: mermaid fence renders a source card, not a code block", async () => {
  const md = await import("../lib/tui/markdown.mjs");
  const nodes = md.renderMarkdown("```mermaid\ngraph TD\n  A-->B\n```\n");
  const texts = nodeTexts(nodes);
  assert.ok(texts.join("\n").includes("mermaid") || texts.join("\n").includes("graph TD"), "source card carries mermaid content");
});

test("markdown: image inline becomes a 🖼 card, not a URL text", async () => {
  const md = await import("../lib/tui/markdown.mjs");
  const nodes = md.renderInline("![screenshot](https://x/y.png)");
  const texts = nodeTexts(nodes);
  assert.ok(texts.join(" ").includes("🖼") || texts.join(" ").includes("IMAGE"));
  assert.ok(texts.join(" ").includes("screenshot"));
});

test("messages list: estimateLines counts lines/tool/detail/clamp", async () => {
  const ml = await import("../lib/tui/components/MessagesList.mjs");
  assert.equal(ml.estimateLines(null), 1);
  assert.equal(ml.estimateLines({ text: "" }), 1);
  assert.equal(ml.estimateLines({ text: "a\nb\nc" }), 4); // 3 + 1
  assert.equal(ml.estimateLines({ text: "a", role: "tool" }), 3); // 1 + 1 tool + 1
  assert.equal(ml.estimateLines({ text: "a", detail: "x" }), 3); // 1 + 1 detail + 1
  const many = { text: "line\n".repeat(20) };
  assert.ok(ml.estimateLines(many) <= 12, "clamped at 12");
});

test("prompt input: suggestionStartIndex keeps selection visible", async () => {
  const pi = await import("../lib/tui/components/PromptInput.mjs");
  const vis = Array.from({ length: 30 }, (_, i) => `/cmd-${i}`);
  assert.equal(pi.suggestionStartIndex(vis, -1, 8), 0);
  assert.equal(pi.suggestionStartIndex(vis, 0, 8), 0);
  assert.equal(pi.suggestionStartIndex(vis, 15, 8), 11); // clamp(15-4, 0, 30-8)
  assert.ok(pi.suggestionStartIndex(vis, 29, 8) >= 22); // near end
  // selection always visible
  for (let sel = 0; sel < 30; sel++) {
    const start = pi.suggestionStartIndex(vis, sel, 8);
    assert.ok(sel >= start && sel < start + 8, `sel ${sel} visible in window [${start}, ${start + 8})`);
  }
});

test("prompt input: moveSelection wraps within list bounds", async () => {
  const pi = await import("../lib/tui/components/PromptInput.mjs");
  assert.equal(pi.moveSelection(1, -1, 3), 0);   // down from nothing → first
  assert.equal(pi.moveSelection(1, 0, 3), 1);
  assert.equal(pi.moveSelection(1, 2, 3), 0);    // wrap
  assert.equal(pi.moveSelection(-1, -1, 3), 2);  // up from nothing → last
  assert.equal(pi.moveSelection(-1, 0, 3), 2);   // wrap
  assert.equal(pi.moveSelection(-1, 2, 3), 1);
  assert.equal(pi.moveSelection(1, 99, 3), 0);   // stale selection → first
  assert.equal(pi.moveSelection(1, 0, 0), -1);   // empty list
});

test("prompt input: quickPick maps digits 1-9, rejects others", async () => {
  const pi = await import("../lib/tui/components/PromptInput.mjs");
  assert.equal(pi.quickPick("1", 5), 0);
  assert.equal(pi.quickPick("3", 5), 2);
  assert.equal(pi.quickPick("9", 5), -1);  // indexes nothing → fall through
  assert.equal(pi.quickPick("0", 5), -1);
  assert.equal(pi.quickPick("a", 5), -1);
  assert.equal(pi.quickPick("", 5), -1);
  assert.equal(pi.quickPick("12", 5), -1);
});

test("history: maps user/assistant events and skips tool/job events", async () => {
  const { historyFromRecords } = await import("../lib/tui/history.mjs");
  const records = [
    { event: { type: "user/message", data: { content: [{ type: "text", text: "你好" }] } } },
    { event: { type: "tool/call", data: { name: "bash" } } },
    { event: { type: "assistant/message", data: { message: { content: [{ type: "text", text: "你好，世界" }] } } } },
    { event: { type: "tool/result", data: {} } },
    { event: { type: "user/message", data: { content: [{ type: "text", text: "再见" }] } } },
  ];
  const out = historyFromRecords(records);
  assert.equal(out.length, 3);
  assert.deepEqual(out[0], { role: "user", text: "你好" });
  assert.equal(out[1].role, "assistant");
  assert.equal(out[1].text, "你好，世界");
  assert.equal(out[2].text, "再见");
});

test("history: dedupes consecutive identical assistant messages", async () => {
  const { historyFromRecords } = await import("../lib/tui/history.mjs");
  const records = [
    { event: { type: "assistant/message", data: { message: { content: [{ type: "text", text: "相同回答" }] } } } },
    { event: { type: "assistant/message", data: { message: { content: [{ type: "text", text: "相同回答" }] } } } },
    { event: { type: "assistant/message", data: { message: { content: [{ type: "text", text: "不同回答" }] } } } },
  ];
  const out = historyFromRecords(records);
  assert.equal(out.length, 2);
  assert.equal(out[0].text, "相同回答");
  assert.equal(out[1].text, "不同回答");
});

test("history: skips events without text content", async () => {
  const { historyFromRecords } = await import("../lib/tui/history.mjs");
  const out = historyFromRecords([
    { event: { type: "user/message", data: { content: [{ type: "tool-call", name: "bash" }] } } },
    { event: { type: "assistant/message", data: { message: { content: [] } } } },
    { event: { type: "session/end-seed", data: {} } },
  ]);
  assert.deepEqual(out, []);
});

test("sessions: web-visible filter drops empty-title + side-thread sessions", async () => {
  const m = await import("../lib/tui/sessions.mjs");
  const sessions = [
    { sessionId: "a", projections: { values: { title: "dshyes进化" } } },
    { sessionId: "b", projections: { values: { title: null } } },
    { sessionId: "c", origin: "subagent", projections: { values: { title: "Side: New thread" } } },
    { sessionId: "d", projections: { values: { title: "  " } } },
    { sessionId: "e", origin: "subagent", projections: { values: { title: "normal subagent" } } },
  ];
  const visible = m.webVisibleSessions(sessions);
  assert.deepEqual(visible.map(s => s.sessionId), ["a", "e"]);
});

test("sessions: sessionTitle returns the trimmed title", async () => {
  const m = await import("../lib/tui/sessions.mjs");
  assert.equal(m.sessionTitle({ sessionId: "x", projections: { values: { title: "  dshyes进化  " } } }), "dshyes进化");
  assert.equal(m.sessionTitle({ sessionId: "x", projections: { values: { title: "" } } }), "x");
});

test("whale: frame + layered rows render at standard widths", async () => {
  const { frameRows, layeredWhaleRows, STANDARD_FRAME_INDEX, RESTING_POSE } = await import("../lib/tui/whaleRender.mjs");
  const std = frameRows(STANDARD_FRAME_INDEX);
  assert.equal(std.length, 13);
  for (const row of std) {
    assert.ok(row.length > 0);
  }
  const pose = { tail: 0, fin: 0, spout: 0, heart: 0, sleep: 0, blink: true };
  const layered = layeredWhaleRows(pose);
  assert.equal(layered.length, 13);
  const resting = layeredWhaleRows(RESTING_POSE);
  assert.equal(resting.length, 13);
});

test("whale: intro sequences are well-formed and total the expected cadence", async () => {
  const { OPENING_SEQUENCES, pickOpeningSequence } = await import("../lib/tui/whaleFrames.mjs");
  for (const id of ["classic", "heart", "sleep"]) {
    const seq = OPENING_SEQUENCES[id];
    assert.ok(seq.length >= 7, `${id} has at least 7 steps`);
    for (const step of seq) {
      assert.ok(typeof step.frame === "number", "each step has a frame index");
      assert.ok(step.ms > 0, "each step has a positive duration");
    }
  }
  // Classic intro = blink → spout → tail wag (the whole sequence beats ~2.5s)
  assert.ok(OPENING_SEQUENCES.classic.reduce((s, e) => s + e.ms, 0) > 3000);
  // Deterministic seam: fixed random pick
  const a = pickOpeningSequence(() => 0.0);
  const b = pickOpeningSequence(() => 0.99);
  assert.notEqual(a.id, undefined);
  assert.notEqual(b.id, undefined);
});

test("whale: idle planner advances tails/fins and eventually sleeps", async () => {
  const { initialWhaleIdleState, nextWhaleIdleStep } = await import("../lib/tui/whaleIdle.mjs");
  let st = initialWhaleIdleState(0);
  let now = 0;
  let sawTail = false, sawFin = false, sawSleep = false, sawBlink = false;
  for (let i = 0; i < 400 && now < 30_000; i++) {
    const r = nextWhaleIdleStep(st, { working: false, heart: false }, now);
    st = r.state;
    if (r.pose.tail > 0) sawTail = true;
    if (r.pose.fin > 0) sawFin = true;
    if (r.pose.sleep > 0) sawSleep = true;
    if (r.pose.blink) sawBlink = true;
    now += r.delayMs;
  }
  assert.ok(sawTail, "tail wags in idle");
  assert.ok(sawFin, "fins flutter in idle");
  assert.ok(sawBlink, "blinks in idle");
  assert.ok(sawSleep, "sleeps after 10s idle");
});

test("whale: resting pose == standard frame (frozen path is static)", async () => {
  // When frozen (first agent turn) or not animated, the component renders the
  // standard frame. The idle planner's resting pose composes to the identical
  // pixels (resting pose is the resting baseline) — same rows, static output.
  const { RESTING_POSE, STANDARD_FRAME_INDEX, layeredWhaleRows, frameRows } = await import("../lib/tui/whaleRender.mjs");
  const resting = layeredWhaleRows(RESTING_POSE).join("\n");
  const standard = frameRows(STANDARD_FRAME_INDEX).join("\n");
  assert.equal(resting, standard, "resting pose composes to the standard frame");
});

test("tool card: running/ok/error render states with icon and detail", async () => {
  const { renderToString } = await import("ink");
  const React = (await import("react")).default;
  const ml = await import("../lib/tui/components/MessagesList.mjs");
  const tool = (status, resultText) => ({ role: "tool", text: "🔧 bash", detail: "ls -la", callId: "c1", status, resultText });
  for (const [status, icon] of [["running", "⟳"], ["ok", "✓"], ["error", "✗"]]) {
    const out = renderToString(React.createElement(ml.MessagesList, { messages: [tool(status)], maxLines: 40 }));
    assert.ok(out.includes(icon), `expected ${icon} in ${out}`);
    assert.ok(out.includes("bash"), "should show the tool name");
    assert.ok(out.includes("ls -la"), "should show the args detail");
  }
  const okOut = renderToString(React.createElement(ml.MessagesList, { messages: [tool("ok", "file contents…")], maxLines: 40 }));
  assert.ok(okOut.includes("file contents…"), "should show the result text");
});

test("tool card: duration label renders when done, absent while running", async () => {
  const { renderToString } = await import("ink");
  const React = (await import("react")).default;
  const ml = await import("../lib/tui/components/MessagesList.mjs");
  const done = { role: "tool", text: "🔧 bash", detail: "ls", callId: "c1", status: "ok", durationMs: 1234 };
  const doneOut = renderToString(React.createElement(ml.MessagesList, { messages: [done], maxLines: 40 }));
  assert.ok(doneOut.includes("1.2s"), `expected 1.2s duration in ${doneOut}`);
  const running = { role: "tool", text: "🔧 bash", detail: "ls", callId: "c2", status: "running" };
  const runningOut = renderToString(React.createElement(ml.MessagesList, { messages: [running], maxLines: 40 }));
  assert.ok(!runningOut.includes("s "), "running card should not show a duration");
});

test("stream→durable: chunked streaming finalizes in place, no duplicates, multi-step safe", async () => {
  // Replicates the exact message-array transformations used by App.mjs
  // (replaceLastReasoning / replaceLastAssistant / applyDurable) to lock in:
  //   1. streaming chunks create a single non-finalized message
  //   2. the durable assistant/message finalizes it in place (no duplicate)
  //   3. a second step creates a fresh message, not an overwrite
  const MAX = 200;
  let msgs = [];
  const set = (m) => { msgs = m.slice(-MAX); };

  const replaceLast = (role, text, finalized = false) => {
    const cur = msgs;
    const idx = [...cur].reverse().findIndex(m => m.role === role && !m.finalized);
    if (idx === -1 && finalized) return; // no-op safety net
    const next = [...cur];
    if (idx === -1) set([...cur, { role, text, finalized }]);
    else { const ri = cur.length - 1 - idx; next[ri] = { role, text, finalized }; set(next); }
  };
  const applyDurable = (role, text) => {
    if (!text) return;
    const cur = msgs;
    const openIdx = [...cur].reverse().findIndex(m => m.role === role && !m.finalized);
    if (openIdx !== -1) {
      const next = [...cur];
      const ri = cur.length - 1 - openIdx;
      next[ri] = { ...next[ri], text, finalized: true };
      set(next);
      return;
    }
    let lastIdx = -1;
    for (let i = cur.length - 1; i >= 0; i--) if (cur[i].role === role) { lastIdx = i; break; }
    if (lastIdx !== -1 && cur[lastIdx].text === text) return; // already applied
    set([...cur, { role, text, finalized: true }]);
  };

  // Start with a finalized history assistant.
  set([{ role: "assistant", text: "history", finalized: true }]);

  // Step 1: stream reasoning + text chunks.
  replaceLast("reasoning", "think", false);
  replaceLast("reasoning", "thinking…", false);
  replaceLast("assistant", "par", false);
  replaceLast("assistant", "partial text", false);
  let r1 = msgs.filter(m => m.role === "reasoning");
  let a1 = msgs.filter(m => m.role === "assistant");
  assert.equal(r1.length, 1, "one streaming reasoning");
  assert.equal(a1.length, 2, "history + one streaming assistant");
  assert.equal(a1[1].finalized, false, "streaming assistant not yet finalized");

  // Durable assistant/message for step 1 → finalize in place.
  applyDurable("reasoning", "thinking…");
  applyDurable("assistant", "full text");
  r1 = msgs.filter(m => m.role === "reasoning");
  a1 = msgs.filter(m => m.role === "assistant");
  assert.equal(r1.length, 1, "no duplicate reasoning");
  assert.equal(a1.length, 2, "no duplicate assistant");
  assert.equal(r1[0].finalized, true, "reasoning finalized");
  assert.equal(a1[1].finalized, true, "assistant finalized");
  assert.equal(a1[1].text, "full text", "reconciled to durable text");

  // Reconcile poll re-delivers the same durable event → must stay idempotent.
  applyDurable("reasoning", "thinking…");
  applyDurable("assistant", "full text");
  assert.equal(msgs.filter(m => m.role === "reasoning").length, 1, "reconcile: no dup reasoning");
  assert.equal(msgs.filter(m => m.role === "assistant").length, 2, "reconcile: no dup assistant");

  // Step 2: text-only streaming → fresh assistant, not an overwrite of step 1.
  replaceLast("assistant", "step2", false);
  applyDurable("assistant", "step2 full");
  a1 = msgs.filter(m => m.role === "assistant");
  assert.equal(a1.length, 3, "history + step1 + step2 assistants");
  assert.equal(a1[1].text, "full text", "step1 assistant preserved");
  assert.equal(a1[2].text, "step2 full", "step2 assistant created fresh");
  assert.equal(a1[2].finalized, true, "step2 assistant finalized");
});

// --- reconcile pagination (lib/tui/reconcile.mjs) ---

// Faithful fake of the DSH session/events paginate() contract: budget counts
// assistant/message events only, page = contiguous slice [cut, end),
// hasMore = cut > 0, chronological records.
function fakeSessionPage(log) {
  return async function fetchPage({ throughSeq, beforeSeq, maxMessages }) {
    const top = (throughSeq ?? log.length - 1) + 1;
    const end = Math.min(top, beforeSeq ?? top);
    let count = 0;
    let cut = 0;
    for (let i = end - 1; i >= 0; i--) {
      if (log[i].type !== "assistant/message") continue;
      count++;
      if (count >= maxMessages) { cut = i; break; }
    }
    return { cursor: log.length - 1, records: log.slice(cut, end).map(e => ({ event: e })), hasMore: cut > 0 };
  };
}

test("reconcile: collectFreshEvents paginates a long turn to completion", async () => {
  const { collectFreshEvents } = await import("../lib/tui/reconcile.mjs");
  const log = Array.from({ length: 300 }, (_, i) => ({ seq: i, type: "assistant/message" }));
  let calls = 0;
  const fetchPage = async (req) => { calls++; return fakeSessionPage(log)(req); };
  const fresh = await collectFreshEvents(fetchPage, { afterSeq: 0, maxMessages: 50, maxPages: 20 });
  assert.equal(fresh.length, 299, "every event newer than the watermark is collected (watermark exclusive)");
  assert.deepEqual(fresh.map(r => r.event.seq), Array.from({ length: 299 }, (_, i) => i + 1), "chronological order");
  assert.equal(calls, 6, "300 events / 50 per page = 6 backwards pages");
});

test("reconcile: collectFreshEvents stops at the watermark without over-fetching", async () => {
  const { collectFreshEvents } = await import("../lib/tui/reconcile.mjs");
  const log = Array.from({ length: 300 }, (_, i) => ({ seq: i, type: "assistant/message" }));
  let calls = 0;
  const fetchPage = async (req) => { calls++; return fakeSessionPage(log)(req); };
  const fresh = await collectFreshEvents(fetchPage, { afterSeq: 250, maxMessages: 50, maxPages: 20 });
  assert.equal(calls, 1, "one page already reached the watermark");
  assert.deepEqual(fresh.map(r => r.event.seq), Array.from({ length: 49 }, (_, i) => 251 + i), "only seq > watermark");
});

test("reconcile: collectFreshEvents dedupes overlapping pages and caps runaway hosts", async () => {
  const { collectFreshEvents } = await import("../lib/tui/reconcile.mjs");
  // Adversarial host: same page forever, hasMore always true.
  const stuck = async () => ({
    cursor: 12,
    records: [{ event: { seq: 10, type: "assistant/message" } }, { event: { seq: 11, type: "assistant/message" } }, { event: { seq: 12, type: "assistant/message" } }],
    hasMore: true,
  });
  const fresh = await collectFreshEvents(stuck, { afterSeq: 0, maxMessages: 50, maxPages: 3 });
  assert.deepEqual(fresh.map(r => r.event.seq), [10, 11, 12], "deduped by seq, bounded by maxPages");
});

test("reconcile: collectFreshEvents keeps partial results when a page fetch fails", async () => {
  const { collectFreshEvents } = await import("../lib/tui/reconcile.mjs");
  const log = Array.from({ length: 300 }, (_, i) => ({ seq: i, type: "assistant/message" }));
  let calls = 0;
  const fetchPage = async (req) => {
    calls++;
    if (calls === 2) throw new Error("gateway blip");
    return fakeSessionPage(log)(req);
  };
  const fresh = await collectFreshEvents(fetchPage, { afterSeq: 0, maxMessages: 50, maxPages: 20 });
  assert.equal(fresh.length, 50, "first page survived the mid-pagination failure");
  assert.equal(fresh[0].event.seq, 250, "partial result is still the newest window");
});

test("reconcile: watermark flow is idempotent on multi-step turns (stream-alive and stream-died)", async () => {
  // Replicates App.mjs: event-frame branch (handleEvent + maxSeenSeq bump)
  // and the reconcile flow (collectFreshEvents afterSeq=maxSeenSeq).
  const { collectFreshEvents } = await import("../lib/tui/reconcile.mjs");
  const mkApplyDurable = () => {
    let msgs = [];
    const applyDurable = (role, text) => {
      if (!text) return;
      const cur = msgs;
      const openIdx = [...cur].reverse().findIndex(m => m.role === role && !m.finalized);
      if (openIdx !== -1) {
        const next = [...cur];
        next[cur.length - 1 - openIdx] = { ...next[cur.length - 1 - openIdx], text, finalized: true };
        msgs = next;
        return;
      }
      let lastIdx = -1;
      for (let i = cur.length - 1; i >= 0; i--) if (cur[i].role === role) { lastIdx = i; break; }
      if (lastIdx !== -1 && cur[lastIdx].text === text) return;
      msgs = [...cur, { role, text, finalized: true }];
    };
    return { applyDurable, msgs: () => msgs };
  };
  // Durable log for a 2-step turn (seqs continue from a prior turn).
  const log = [
    { seq: 50, type: "turn/start" },
    { seq: 51, type: "assistant/message", data: { message: { content: [{ type: "text", text: "step1 full" }] } } },
    { seq: 52, type: "tool/call" },
    { seq: 53, type: "assistant/message", data: { message: { content: [{ type: "text", text: "step2 full" }] } } },
    { seq: 54, type: "turn/end" },
  ];
  const maxSeqBefore = 49;
  const fetchPage = fakeSessionPage(log);
  const runReconcile = async (maxSeenSeq) => {
    const fresh = await collectFreshEvents(fetchPage, { afterSeq: maxSeenSeq, maxMessages: 50 });
    return fresh.filter(r => ["assistant/message", "assistant/text", "message/assistant"].includes(r?.event?.type));
  };

  // A: stream consumed everything → reconcile must be a no-op (the old
  //    maxMessages:30 re-poll duplicated step1+step2 here).
  {
    const { applyDurable, msgs } = mkApplyDurable();
    let maxSeenSeq = maxSeqBefore;
    for (const rec of log) { // stream event branch
      if (rec.type === "assistant/message") applyDurable("assistant", rec.data.message.content[0].text);
      if (rec.seq > maxSeenSeq) maxSeenSeq = rec.seq;
    }
    const fresh = await runReconcile(maxSeenSeq);
    for (const rec of fresh) applyDurable("assistant", rec.event.data.message.content[0].text);
    assert.equal(fresh.length, 0, "stream-alive: nothing left to reconcile");
    assert.deepEqual(msgs().map(m => m.text), ["step1 full", "step2 full"], "no duplicates after reconcile");
  }

  // B: stream died after step 1 (maxSeenSeq=51) → reconcile lands only step 2.
  {
    const { applyDurable, msgs } = mkApplyDurable();
    let maxSeenSeq = maxSeqBefore;
    for (const rec of log) {
      if (rec.seq > 51) break; // stream stopped here
      if (rec.type === "assistant/message") applyDurable("assistant", rec.data.message.content[0].text);
      if (rec.seq > maxSeenSeq) maxSeenSeq = rec.seq;
    }
    assert.equal(maxSeenSeq, 51, "watermark tracks last consumed seq");
    const fresh = await runReconcile(maxSeenSeq);
    assert.deepEqual(fresh.map(r => r.event.seq), [53], "only the missed assistant message");
    for (const rec of fresh) applyDurable("assistant", rec.event.data.message.content[0].text);
    assert.deepEqual(msgs().map(m => m.text), ["step1 full", "step2 full"], "missed step appended exactly once, in order");
  }
});

test("tool card: multi-message list renders without joining name and detail", async () => {
  const { renderToString } = await import("ink");
  const React = (await import("react")).default;
  const ml = await import("../lib/tui/components/MessagesList.mjs");
  const msgs = [
    { role: "tool", text: "🔧 bash", detail: "ls -la", callId: "c1", status: "running" },
    { role: "tool", text: "🔧 edit", detail: "x", callId: "c2", status: "ok", resultText: "done" },
  ];
  const out = renderToString(React.createElement(ml.MessagesList, { messages: msgs, maxLines: 40 }));
  const lines = out.split("\n").map(l => l.trimEnd());
  const joined = lines.find(l => l.includes("bash"));
  assert.ok(!joined.includes("ls -la"), `detail should be on its own line: ${joined}`);
  const edited = lines.find(l => l.includes("edit"));
  assert.ok(!edited.includes("done"), `result should be on its own line: ${edited}`);
});

test("project docs: findProjectDocs lists present CLAUDE.md/AGENTS.md", async () => {
  const os = await import("node:os");
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { findProjectDocs } = await import("../lib/tui/project-files.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dshyes-docs-"));
  fs.writeFileSync(path.join(dir, "CLAUDE.md"), "# rules");
  fs.writeFileSync(path.join(dir, "AGENTS.md"), "# agents");
  const docs = findProjectDocs(dir);
  const names = docs.map(d => d.name).sort();
  assert.deepEqual(names, ["AGENTS.md", "CLAUDE.md"]);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("project docs: empty dir yields no docs", async () => {
  const os = await import("node:os");
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { findProjectDocs } = await import("../lib/tui/project-files.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dshyes-docs-empty-"));
  assert.deepEqual(findProjectDocs(dir), []);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("custom command: expandCustomCommand reads .claude/commands and substitutes args", async () => {
  const os = await import("node:os");
  const fs = await import("node:fs");
  const path = await import("node:path");
  const { expandCustomCommand } = await import("../lib/tui/project-files.mjs");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dshyes-cmd-"));
  fs.mkdirSync(path.join(dir, ".claude", "commands"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".claude", "commands", "review.md"), "Please review $1 with focus on $ARGUMENTS.");
  const r = expandCustomCommand(dir, "review", "auth module");
  assert.ok(r, "command file should be found");
  assert.equal(r.text, "Please review auth with focus on auth module.");
  assert.ok(r.path.endsWith("review.md"));
  // unknown command → null
  assert.equal(expandCustomCommand(dir, "nope", "x"), null);
  // path traversal blocked
  assert.equal(expandCustomCommand(dir, "../etc", "x"), null);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("status line: renders project docs label when docs present", async () => {
  const { renderToString } = await import("ink");
  const React = (await import("react")).default;
  const sl = await import("../lib/tui/components/StatusLine.mjs");
  const out = renderToString(React.createElement(sl.StatusLine, {
    busy: false, inTok: 10, outTok: 5, cwd: "/proj", docs: [{ name: "CLAUDE.md" }],
  }));
  assert.ok(out.includes("CLAUDE.md"), `docs label should show: ${out}`);
  const noDocs = renderToString(React.createElement(sl.StatusLine, { busy: false, cwd: "/proj", docs: [] }));
  assert.ok(!noDocs.includes("📖"), "no docs → no 📖 marker");
});

// ── Tool diff preview ─────────────────────────────────────────────────────────

test("diff: parseDiff detects unified diff and classifies lines", async () => {
  const ml = await import("../lib/tui/components/MessagesList.mjs");
  const diff = "diff --git a/foo.py b/foo.py\n@@ -1,3 +1,4 @@\n line1\n-old\n+new\n+extra\n context";
  const parsed = ml.parseDiff(diff);
  assert.ok(Array.isArray(parsed), "diff-like text → array");
  const kinds = parsed.map((d) => d.kind);
  assert.ok(kinds.includes("hunk"), "has hunk (@@)");
  assert.ok(kinds.includes("add"), "has add (+)");
  assert.ok(kinds.includes("del"), "has del (-)");
  assert.ok(kinds.includes("ctx"), "has ctx");
});

test("diff: parseDiff returns null for non-diff text", async () => {
  const ml = await import("../lib/tui/components/MessagesList.mjs");
  assert.equal(ml.parseDiff("just some plain output text"), null);
  assert.equal(ml.parseDiff(null), null);
  assert.equal(ml.parseDiff(""), null);
  // Only one + line → not diff-like
  assert.equal(ml.parseDiff("a\nb\n+only one add"), null);
});

test("diff: tool card renders colored diff lines when result is a diff", async () => {
  const { renderToString } = await import("ink");
  const React = (await import("react")).default;
  const ml = await import("../lib/tui/components/MessagesList.mjs");
  const diffResult = "@@ -1 +1 @@\n-old value\n+new value";
  const out = renderToString(React.createElement(ml.MessagesList, {
    messages: [{ role: "tool", text: "🔧 edit", status: "ok", resultText: diffResult }],
    maxLines: 40,
  }));
  assert.ok(out.includes("old value") && out.includes("new value"), `diff lines shown: ${out}`);
});

// ── Context % / cost HUD ──────────────────────────────────────────────────────

test("model-meta: computeUsage returns ctx% + cost for known model", async () => {
  const mm = await import("../lib/tui/model-meta.mjs");
  const r = mm.computeUsage({ inTok: 64_000, outTok: 1_000 }, "deepseek-chat");
  assert.ok(r.ctxPct != null, "ctxPct present");
  assert.equal(r.ctxPct, 50, "64k of 128k = 50%");
  assert.ok(r.cost > 0, "cost > 0");
});

test("model-meta: computeUsage returns nulls for unknown model", async () => {
  const mm = await import("../lib/tui/model-meta.mjs");
  const r = mm.computeUsage({ inTok: 1000, outTok: 100 }, "totally-unknown-model-xyz");
  assert.equal(r.ctxPct, null);
  assert.equal(r.cost, null);
});

test("model-meta: fmtCost formats dollars sensibly", async () => {
  const mm = await import("../lib/tui/model-meta.mjs");
  assert.equal(mm.fmtCost(0), "$0");
  assert.equal(mm.fmtCost(null), null);
  assert.ok(mm.fmtCost(0.0042).startsWith("$0.004"), "sub-cent → 4 decimals");
  assert.ok(mm.fmtCost(12.345).startsWith("$12.3"), "dollars → 2 decimals");
});

test("status line: renders ctx% + cost + queue count", async () => {
  const { renderToString } = await import("ink");
  const React = (await import("react")).default;
  const sl = await import("../lib/tui/components/StatusLine.mjs");
  const out = renderToString(React.createElement(sl.StatusLine, {
    busy: false, inTok: 100, outTok: 10, ctxPct: 42, cost: 0.0125, queueCount: 3,
  }));
  assert.ok(out.includes("ctx 42%"), `ctx% shown: ${out}`);
  assert.ok(out.includes("队列 3"), `queue count shown: ${out}`);
  assert.ok(out.includes("≈$"), `cost shown: ${out}`);
  // Unknown model → ctx —, no queue
  const unknown = renderToString(React.createElement(sl.StatusLine, { busy: false, ctxPct: null, queueCount: 0 }));
  assert.ok(unknown.includes("ctx —"), "unknown → ctx —");
  assert.ok(!unknown.includes("队列"), "no queue → no marker");
});

test("tool-args: parses JSON-string arguments, keeps objects and bad strings", async () => {
  const { parseToolArguments } = await import("../lib/tui/tool-args.mjs");
  const parsed = parseToolArguments('{"questions":[{"id":"q1","question":"x"}]}');
  assert.equal(parsed.questions[0].id, "q1");
  const obj = { a: 1 };
  assert.equal(parseToolArguments(obj), obj);
  assert.equal(parseToolArguments("not json"), "not json");
  assert.equal(parseToolArguments(undefined), undefined);
});
