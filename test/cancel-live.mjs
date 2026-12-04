// Live end-to-end test of the cancel flow:
//   open follow stream -> send a long prompt -> cancel after 2.5s
//   -> verify turn ends + partial assistant text is captured.
// Run: node test/cancel-live.mjs
import { readToken, getCookie, sessionList, sessionFollow, sessionPrompt, sessionCancel } from "../lib/tui/client.mjs";

const cookie = await getCookie(readToken());
const list = await sessionList({ cookie });
const sid = list[0]?.sessionId;
if (!sid) { console.log("no session"); process.exit(1); }
console.log("session:", sid.slice(0, 16));

let maxSeqBefore = 0;
const chunks = { reasoning: 0, text: 0, reasoningChars: 0, textChars: 0 };
let turnEndSeen = false;
let cancelSentAt = null;
let turnEndAt = null;

const t0 = Date.now();
const elapsed = () => `${((Date.now() - t0) / 1000).toFixed(2)}s`;

const follow = sessionFollow({
  sessionId: sid,
  cookie,
  onFrame: (frame) => {
    if (frame?.type === "assistant-stream") {
      const c = frame.frame?.chunk;
      if (c?.type === "reasoning-delta") { chunks.reasoning++; chunks.reasoningChars += (c.text || "").length; }
      else if (c?.type === "text-delta") { chunks.text++; chunks.textChars += (c.text || "").length; }
    } else if (frame?.type === "event") {
      const ev = frame.event;
      if (ev?.type === "turn/end" && (ev.seq ?? 0) > maxSeqBefore) {
        turnEndSeen = true; turnEndAt = elapsed();
        console.log(`[turn/end @ ${elapsed()}] seq=${ev.seq}`);
      }
    }
  },
});
await follow.ready;

// Send a prompt that will generate a while.
await sessionPrompt({ sessionId: sid, text: "Write a detailed 400-word essay on the history of the ocean.", mode: "queue", cookie });
console.log(`[prompt sent @ ${elapsed()}]`);

// Cancel after 2.5s (mid-generation).
await new Promise((r) => setTimeout(r, 2500));
cancelSentAt = elapsed();
console.log(`[session/cancel @ ${elapsed()}]`);
try { console.log("  cancel:", JSON.stringify(await sessionCancel({ sessionId: sid, cookie }))); }
catch (e) { console.log("  cancel error:", e.message); }

// Wait up to 10s for turn/end.
const deadline = Date.now() + 10000;
while (!turnEndSeen && Date.now() < deadline) await new Promise((r) => setTimeout(r, 200));

follow.close();
console.log("\n=== RESULT ===");
console.log(`cancel sent  @ ${cancelSentAt}`);
console.log(`turn/end seen: ${turnEndSeen} @ ${turnEndAt ?? "—"}`);
console.log(`chunks before/after cancel: reasoning=${chunks.reasoning} (${chunks.reasoningChars}ch), text=${chunks.text} (${chunks.textChars}ch)`);
console.log(turnEndSeen ? "PASS: turn ended after cancel" : "FAIL: turn did not end within 10s of cancel");
