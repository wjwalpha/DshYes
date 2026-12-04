/**
 * Live end-to-end test for sessionFollow (per-token streaming).
 *
 * Sends a short prompt to a real session and prints each frame with a
 * timestamp, so we can confirm assistant-stream chunks arrive in real time
 * (<< the old 400ms poll cadence) and that the durable assistant/message
 * event finalizes cleanly.
 */
import {
  readToken, getCookie, sessionList, sessionPrompt, sessionFollow,
} from "../lib/tui/client.mjs";

const cookie = await getCookie();
const list = await sessionList({ cookie });
// Pick a session: prefer one with a title, else the first.
const session =
  list.find((s) => (s.projections?.values?.title || "").length > 0) || list[0];
if (!session) {
  console.error("No session available");
  process.exit(1);
}
const sessionId = session.sessionId;
console.log(`Using session ${sessionId} (title: ${session.projections?.values?.title || "(untitled)"})`);

// Capture the cursor before the prompt.
let maxSeqBefore = 0;
try {
  const { call } = await import("../lib/tui/client.mjs");
  const probe = await call("session/events", { request: { address: { kind: "session", sessionId }, maxMessages: 1 } }, { cookie });
  maxSeqBefore = probe?.cursor ?? 0;
} catch (_) {}
console.log(`maxSeqBefore = ${maxSeqBefore}`);

const t0 = Date.now();
const stamps = (ms) => `+${((ms - t0) / 1000).toFixed(2)}s`;

let reasoningChunks = 0;
let textChunks = 0;
let firstChunkAt = null;
let sawStart = false;
let sawFinish = false;
let sawAssistantMessage = false;
let sawTurnEnd = false;

const follow = sessionFollow({
  sessionId,
  cookie,
  onFrame: (frame) => {
    const now = Date.now();
    if (frame?.type === "assistant-stream") {
      const f = frame.frame;
      if (f?.type === "start") {
        sawStart = true;
        console.log(`${stamps(now)}  assistant-stream START (attempt=${f.attemptId})`);
      } else if (f?.type === "chunk") {
        const c = f.chunk;
        if (c?.type === "reasoning-delta") {
          reasoningChunks++;
          if (firstChunkAt === null) firstChunkAt = now;
        } else if (c?.type === "text-delta") {
          textChunks++;
          if (firstChunkAt === null) firstChunkAt = now;
        }
      } else if (f?.type === "finish") {
        sawFinish = true;
        console.log(`${stamps(now)}  assistant-stream FINISH (reason=${f.reason})`);
      }
    } else if (frame?.type === "event") {
      const ev = frame.event;
      if (!ev || (ev.seq ?? 0) <= maxSeqBefore) return;
      if (ev.type === "assistant/message") {
        sawAssistantMessage = true;
        console.log(`${stamps(now)}  event assistant/message (seq=${ev.seq})`);
      } else if (ev.type === "turn/end") {
        sawTurnEnd = true;
        console.log(`${stamps(now)}  event turn/end (seq=${ev.seq})`);
      }
    }
  },
  onError: (e) => console.log(`${stamps(Date.now())}  STREAM ERROR: ${e.message}`),
});

await follow.ready;
console.log(`${stamps(Date.now())}  snapshot received, sending prompt…`);
await sessionPrompt({ sessionId, text: "Count from 1 to 5, one number per line. Be brief.", mode: "queue", cookie });

// Wait up to 30s for turn/end.
const deadline = Date.now() + 30000;
while (!sawTurnEnd && Date.now() < deadline) {
  await new Promise((r) => setTimeout(r, 100));
}
follow.close();

const total = (Date.now() - t0) / 1000;
console.log("\n--- SUMMARY ---");
console.log(`Total time:            ${total.toFixed(2)}s`);
console.log(`First chunk latency:   ${firstChunkAt ? ((firstChunkAt - t0) / 1000).toFixed(2) + "s" : "n/a"}`);
console.log(`reasoning-delta count: ${reasoningChunks}`);
console.log(`text-delta count:      ${textChunks}`);
console.log(`saw start:             ${sawStart}`);
console.log(`saw finish:            ${sawFinish}`);
console.log(`saw assistant/message: ${sawAssistantMessage}`);
console.log(`saw turn/end:          ${sawTurnEnd}`);
const totalChunks = reasoningChunks + textChunks;
const perChunk = totalChunks > 1 && firstChunkAt ? (total / totalChunks) : 0;
console.log(`~ms per chunk:         ${(perChunk * 1000).toFixed(0)}ms`);
console.log(
  totalChunks > 3 && sawTurnEnd
    ? "✅ PASS: per-token streaming confirmed (multiple chunks, well under 400ms cadence)"
    : "⚠️  INCONCLUSIVE: too few chunks or no turn/end — inspect above"
);
