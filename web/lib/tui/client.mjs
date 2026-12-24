/**
 * dshyes-tui — Talk to the running dsh web server over HTTP (localhost).
 *
 * Reads the last launch token from web.log, exchanges it for an API
 * cookie via /connect, then calls session methods.  All calls are plain
 * HTTP POSTs — no WebSocket, no in-process Cordis stack.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";

export const WEB_BASE = process.env.DSHYES_WEB_BASE || "http://127.0.0.1:8999";
export const WEB_LOG_FILE = join(
  process.env.DSH_HOME || join(homedir(), ".dsh"),
  ".dshyes",
  "web.log",
);

/** Read the most recent launch token from web.log. */
export function readToken() {
  let content;
  try {
    content = readFileSync(WEB_LOG_FILE, "utf8");
  } catch {
    throw new Error(
      `web.log not found: ${WEB_LOG_FILE}\n` +
        "Has dshyes.service started yet? Run: dshyes start",
    );
  }
  const lines = content.split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i].match(/^dsh web: .*\?token=([^\s&]+)/);
    if (m) return m[1];
  }
  throw new Error(
    `No launch token found in ${WEB_LOG_FILE}\n` +
      "Expected a line like: dsh web: http://127.0.0.1:8999/?token=<token>\n" +
      "Try restarting the service: dshyes restart",
  );
}

/**
 * Exchange launch token for an API cookie via /connect.
 *
 * interactions="answer" (default) makes this peer eligible for the gateway's
 * forwarded Remote events: it may open the $events stream and answer
 * waterfalls (e.g. OPEN ask_user_question requests) via $events/result.
 * A "none" peer is rejected by requireInteractions on both endpoints.
 */
export async function getCookie(interactions = "answer") {
  const token = readToken();
  const res = await fetch(
    `${WEB_BASE}/connect?token=${encodeURIComponent(token)}&interactions=${interactions}`,
    { method: "GET", redirect: "manual", signal: AbortSignal.timeout(10000) },
  );
  if (res.status !== 302 && res.status !== 303) {
    throw new Error(
      `/connect returned unexpected status ${res.status}. ` +
        "dsh web may have been restarted — try `dshyes restart`.",
    );
  }
  const sc = res.headers.get("set-cookie") || "";
  const m = sc.match(/dsh-auth-[^=]+=[^;]+/);
  if (!m) {
    throw new Error("/connect did not set a dsh-auth-* cookie.");
  }
  return m[0];
}

/**
 * Memoized shared "answer" peer.
 *
 * Every /connect issues a NEW gateway peer (owner principal). The gateway
 * validates $events/result with `client.peer !== peer` — the HTTP peer must
 * be the SAME peer that holds the $events websocket. So all HTTP calls in
 * this process must share one cookie/peer, and that peer must be the one
 * behind the $events stream (see eventsStream).
 *
 * - getSharedCookie(): returns the memoized /connect promise for "answer";
 *   failures are NOT cached (retry creates a fresh peer).
 * - resetSharedCookie(): the current shared peer is dead (its websocket
 *   closed → gateway disposes the peer → HTTP would 401). Call before
 *   reconnecting so the next getSharedCookie() mints a new peer.
 */
let sharedCookiePromise = null;
export function getSharedCookie(interactions = "answer") {
  if (interactions !== "answer") return getCookie(interactions);
  if (!sharedCookiePromise) {
    sharedCookiePromise = getCookie("answer").catch((err) => {
      sharedCookiePromise = null; // don't cache failures
      throw err;
    });
  }
  return sharedCookiePromise;
}
export function resetSharedCookie() {
  sharedCookiePromise = null;
}

/** Low-level gateway call: type=client-request, rpcId, method, payload.args */
export async function call(method, args, { rpcId, cookie } = {}) {
  const c = cookie || (await getSharedCookie());
  const id = rpcId || `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const res = await fetch(`${WEB_BASE}/api/${method}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Cookie: c,
    },
    // Never hang forever on an unresponsive (假死) host: fail after 20s so
    // callers hit their error/retry paths instead of freezing the TUI.
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      type: "client-request",
      rpcId: id,
      method,
      payload: { args },
    }),
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`${method}: non-JSON response (status ${res.status}): ${text.slice(0, 200)}`);
  }
  // Gateway wraps the real result in result.ok/result.value/result.error
  const result = json?.result;
  if (!result) {
    throw new Error(`${method}: unexpected envelope: ${JSON.stringify(json).slice(0, 200)}`);
  }
  if (!result.ok) {
    const err = result.error || {};
    const detail = err.message ? `${err.code || "error"}: ${err.message}` : JSON.stringify(err);
    throw new Error(`${method}: ${detail}`);
  }
  return result.value;
}

/** List sessions (newest first). */
export async function sessionList({ cookie } = {}) {
  const c = cookie || (await getCookie());
  const value = await call("session/list", { _request: {} }, { cookie: c });
  return value.items || [];
}

/** Send a message to a session. */
export async function sessionPrompt({ sessionId, text, mode = "queue", requestId, cwd, cookie } = {}) {
  const c = cookie || (await getCookie());
  const rid = requestId || `rid-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const args = {
    requestId: rid,
    sessionId,
    mode,
    content: [{ type: "text", text }],
  };
  return call("session/prompt", { request: args }, { cookie: c });
}

/** Switch model on a session. */
export async function sessionSelectModel({ sessionId, provider, model, reasoningEffort, cookie } = {}) {
  const c = cookie || (await getCookie());
  const args = { sessionId, provider, model };
  if (reasoningEffort) args.reasoningEffort = reasoningEffort;
  return call("session/selectModel", args, { cookie: c });
}

/** Rename a session. */
export async function sessionRename({ sessionId, title, cookie } = {}) {
  const c = cookie || (await getCookie());
  return call("session/rename", { sessionId, title }, { cookie: c });
}

/** Cancel a running turn on a session (stops the model mid-generation). */
export async function sessionCancel({ sessionId, cookie } = {}) {
  const c = cookie || (await getCookie());
  return call("session/cancel", { request: { sessionId } }, { cookie: c });
}

/**
 * Read live session state (running flag, pendingInput, queue, cursor).
 * pendingInput: Array<'approval'|'question'|'other'> — non-empty when the
 * session is blocked waiting for a user interaction (e.g. a tool approval).
 */
export async function sessionState({ sessionId, cookie } = {}) {
  const c = cookie || (await getCookie());
  return call("session/state", { request: { sessionId } }, { cookie: c });
}

/**
 * Answer an ask_user_question tool call.
 * Wire method: `userQuestions/answer` — params { agentId, callId, answer }
 * (agentId is the gateway's wire name for the owning session/agent).
 * Returns boolean: `false` means the reply was NOT admitted (question still
 * open / unknown call); `true` means the answer batch is queued and the
 * owning agent will be woken with it.
 * @param {object} p
 * @param {string} p.sessionId
 * @param {string} p.callId  - the tool call's callId (from the tool/call event)
 * @param {object} p.answer  - { answers: [{ id, selected: string[], custom?: string }] }
 * @param {string} [p.cookie]
 */
export async function answerQuestion({ sessionId, callId, answer, cookie } = {}) {
  const c = cookie || (await getCookie());
  return call("userQuestions/answer", {
    agentId: sessionId,
    callId,
    answer,
  }, { cookie: c });
}

/**
 * Open the gateway's `$events` stream over the multiplexed WebSocket.
 *
 * This is the channel the web GUI uses to answer OPEN ask_user_question
 * requests (waterfall events). Requires a cookie obtained with
 * interactions="answer" (the default here).
 *
 * Frame sequence: first `{ type: "ready", clientId, host }`, then
 *   { type: "waterfall", event, eventId, agentId, request }  (needs an answer)
 *   { type: "emit", event, args }                            (informational)
 *   { type: "cancel", eventId }                              (resolved elsewhere / aborted)
 * Unanswered waterfall requests stay pending server-side and are re-delivered
 * to clients that open the stream later.
 *
 * Returns { ready, close }:
 *   ready  — resolves with the clientId once the ready frame arrives (rejects on failure)
 *   close() — closes the socket and the stream
 */
export function eventsStream({ cookie, onFrame, onError, onClose } = {}) {
  const c = cookie;
  if (!c) throw new Error("eventsStream: a valid cookie is required");
  const wsUrl = new URL(WEB_BASE);
  wsUrl.protocol = wsUrl.protocol === "https:" ? "wss:" : "ws:";
  wsUrl.pathname = "/api/remote.mux";
  const streamId = `events-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const ws = new WebSocket(wsUrl.toString(), { headers: { Cookie: c } });
  let readySeen = false;
  let closed = false;
  let readyResolve;
  let readyReject;
  const ready = new Promise((res, rej) => {
    readyResolve = res;
    readyReject = rej;
  });
  const fail = (err) => {
    if (closed) return;
    closed = true;
    readyReject(err);
    onError?.(err);
    try { ws.close(); } catch (_) {}
  };
  ws.onopen = () => {
    try {
      ws.send(
        JSON.stringify({
          type: "open",
          streamId,
          endpoint: "$events",
          payload: { args: {} },
        }),
      );
    } catch (e) {
      fail(e);
    }
  };
  ws.onmessage = (e) => {
    if (closed) return;
    let m;
    try { m = JSON.parse(typeof e.data === "string" ? e.data : Buffer.from(e.data).toString("utf8")); }
    catch (_) { return; }
    if (m.type === "item" && m.streamId === streamId) {
      const value = m.value;
      if (!readySeen && value?.type === "ready") {
        readySeen = true;
        readyResolve(value.clientId);
      }
      onFrame?.(value);
    } else if (m.type === "error" && m.streamId === streamId) {
      fail(new Error(m.error?.message || "events stream error"));
    }
  };
  ws.onerror = () => {
    if (!readySeen) fail(new Error("events stream websocket error"));
  };
  ws.onclose = () => {
    if (!closed) {
      closed = true;
      if (!readySeen) readyReject(new Error("events stream closed before ready"));
    }
    onClose?.();
  };
  // Guard: reject if no ready frame within 6s.
  const guard = setTimeout(() => {
    if (!readySeen) fail(new Error("eventsStream: no ready frame in 6s"));
  }, 6000);
  return {
    ready,
    close() {
      if (closed) return;
      closed = true;
      clearTimeout(guard);
      try {
        ws.send(JSON.stringify({ type: "cancel", streamId }));
      } catch (_) {}
      try { ws.close(); } catch (_) {}
    },
  };
}

/**
 * Answer a forwarded Remote waterfall event (e.g. an OPEN ask_user_question)
 * through the $events stream.
 *
 * POST /api/$events/result with { clientId, eventId, outcome } where
 * outcome = { kind: "result", value } for an answer (value = the resolved
 * waterfall value, e.g. { answers: [...] }), { kind: "next" } to decline,
 * or { kind: "rejected", error } to abort.
 *
 * Resolves undefined on success; throws when the event is gone (answered
 * elsewhere / aborted) or the payload is invalid.
 */
export async function answerRemoteEvent({ clientId, eventId, value, cookie } = {}) {
  const c = cookie || (await getCookie());
  const outcome = value === undefined ? { kind: "result" } : { kind: "result", value };
  return call("$events/result", { clientId, eventId, outcome }, { cookie: c });
}

/** Poll a page of events for a session. */
export async function sessionEvents({ sessionId, throughSeq, beforeSeq, maxMessages, cookie } = {}) {
  const c = cookie || (await getCookie());
  const request = {
    address: { kind: "session", sessionId },
  };
  if (throughSeq !== undefined) request.throughSeq = throughSeq;
  if (beforeSeq !== undefined) request.beforeSeq = beforeSeq;
  if (maxMessages !== undefined) request.maxMessages = maxMessages;
  return call("session/events", { request }, { cookie: c });
}

/**
 * Open a live session/follow stream over the gateway's multiplexed WebSocket.
 *
 * Unlike sessionEvents (HTTP page poll), this delivers frames in real time:
 *   { type: "snapshot", records, cursor, assistantStream, ... }   (first)
 *   { type: "event", event }                                      durable events
 *   { type: "assistant-stream", frame }                           per-token chunks
 *
 * Node >= 22 has a global WebSocket. The gateway authenticates via the same
 * dsh-auth cookie used for HTTP calls.
 *
 * Returns { ready, close }:
 *   ready  — resolves once the snapshot has been received (rejects on failure)
 *   close() — closes the socket and the stream
 */
export function sessionFollow({ sessionId, cookie, onFrame, onOpen, onError, onClose } = {}) {
  const c = cookie;
  if (!c) throw new Error("sessionFollow: a valid cookie is required");
  const wsUrl = new URL(WEB_BASE);
  wsUrl.protocol = wsUrl.protocol === "https:" ? "wss:" : "ws:";
  wsUrl.pathname = "/api/remote.mux";
  const streamId =
    `follow-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const ws = new WebSocket(wsUrl.toString(), { headers: { Cookie: c } });
  let snapshotSeen = false;
  let closed = false;
  let readyResolve;
  let readyReject;
  const ready = new Promise((res, rej) => {
    readyResolve = res;
    readyReject = rej;
  });
  const fail = (err) => {
    if (closed) return;
    closed = true;
    readyReject(err);
    onError?.(err);
    try { ws.close(); } catch (_) {}
  };
  ws.onopen = () => {
    onOpen?.();
    try {
      ws.send(
        JSON.stringify({
          type: "open",
          streamId,
          endpoint: "session/follow",
          payload: {
            args: {
              request: {
                address: { kind: "session", sessionId },
                activate: true,
                assistantStream: true,
                maxMessages: 5,
              },
            },
          },
        })
      );
    } catch (e) {
      fail(e);
    }
  };
  ws.onmessage = (e) => {
    if (closed) return;
    let m;
    try { m = JSON.parse(typeof e.data === "string" ? e.data : Buffer.from(e.data).toString("utf8")); }
    catch (_) { return; }
    if (m.type === "item" && m.streamId === streamId) {
      if (!snapshotSeen) {
        snapshotSeen = true;
        readyResolve();
      }
      onFrame?.(m.value);
    } else if (m.type === "error" && m.streamId === streamId) {
      fail(new Error(m.error?.message || "stream error"));
    }
  };
  ws.onerror = () => {
    if (!snapshotSeen) fail(new Error("websocket error"));
  };
  ws.onclose = () => {
    if (!closed) {
      closed = true;
      if (!snapshotSeen) readyReject(new Error("stream closed before snapshot"));
    }
    onClose?.();
  };
  // Guard: reject if no snapshot within 6s.
  const guard = setTimeout(() => {
    if (!snapshotSeen) fail(new Error("sessionFollow: no snapshot in 6s"));
  }, 6000);
  return {
    ready,
    close() {
      if (closed) return;
      closed = true;
      clearTimeout(guard);
      try {
        ws.send(JSON.stringify({ type: "cancel", streamId }));
      } catch (_) {}
      try { ws.close(); } catch (_) {}
    },
  };
}

/** Wait for a session to reach a stable state. */
export async function sessionWait({ sessionId, timeoutMs = 60000, cookie } = {}) {
  const c = cookie || (await getCookie());
  const request = { sessionId };
  if (timeoutMs !== undefined) request.timeoutMs = timeoutMs;
  return call("session/wait", { request }, { cookie: c });
}

/** Fork a session into a new unrelated session (kept open in the daemon). */
export async function sessionFork({ sessionId, cookie } = {}) {
  const c = cookie || (await getCookie());
  return call("session/fork", { request: { sessionId } }, { cookie: c });
}

/** Delete a session. Goes through the dshyes HTTP endpoint (exact-path). */
export async function sessionDelete({ sessionId, cookie } = {}) {
  const c = cookie || (await getCookie());
  const res = await fetch(`${WEB_BASE}/dshyes/api/session/delete`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Cookie: c },
    body: JSON.stringify({ sessionId }),
  });
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { throw new Error(`session/delete: non-JSON response: ${text.slice(0, 200)}`); }
  if (!res.ok) throw new Error(`session/delete: ${json?.error || res.status}`);
  return json;
}

/** Export a session as JSONL. Goes through the dshyes HTTP endpoint (exact-path). */
export async function sessionExport({ sessionId, cookie } = {}) {
  const c = cookie || (await getCookie());
  const res = await fetch(
    `${WEB_BASE}/dshyes/api/session/export?sessionId=${encodeURIComponent(sessionId)}`,
    { method: "GET", headers: { Accept: "application/x-ndjson", Cookie: c } },
  );
  const text = await res.text();
  if (!res.ok) throw new Error(`session/export: ${res.status} ${text.slice(0, 200)}`);
  return text;
}

/**
 * Execute a slash command on the gateway (dsh-commands RPC).
 *
 * Wire: commands/execute with args { agentId, line, submittedAttachments } —
 * all three fields are required (the descriptor rejects the call otherwise).
 * Resolves to `undefined` when the command name is not registered on this
 * gateway, otherwise { commandId, result: { kind: "success", text? } |
 * { kind: "error", text } }.
 */
export async function commandsExecute({ agentId, line, cookie } = {}) {
  const c = cookie || (await getSharedCookie());
  return call("commands/execute", { agentId, line, submittedAttachments: [] }, { cookie: c });
}

/** List registered gateway commands for an agent: [{ name, description, … }]. */
export async function commandsList({ agentId, cookie } = {}) {
  const c = cookie || (await getSharedCookie());
  const value = await call("commands/list", { agentId }, { cookie: c });
  return Array.isArray(value) ? value : [];
}

/**
 * Candidates for @session mentions (sessionReferenceResolver RPC).
 * Returns [{ sessionId, label, displayTitle?, cwd, sameWorkspace }] —
 * the gateway excludes the current agent session and filters by a
 * substring match over session id / cwd / title.
 */
export async function sessionReferenceCandidates({ agentId, query = "", cookie } = {}) {
  const c = cookie || (await getSharedCookie());
  const value = await call("sessionReferenceResolver/candidates", { agentId, query }, { cookie: c });
  return Array.isArray(value) ? value : [];
}

/**
 * Describe every currently routable model (session/modelCatalog RPC, no
 * parameters). Returns { default: { provider, model, reasoningEffort? },
 * routableProviders, groups: [{ id, name, models: [{ id, name, description?,
 * reasoning?: { efforts: [{ id, name, description? }], defaultEffort? },
 * badge? }] }], failures } — group.id is the provider id.
 */
export async function modelCatalog({ cookie } = {}) {
  const c = cookie || (await getSharedCookie());
  return call("session/modelCatalog", {}, { cookie: c });
}

/**
 * List the user-invocable skills visible to one session (skills/list RPC;
 * the wire args must wrap the session identity as { request: { sessionId } }).
 * Returns [{ name, description, whenToUse?, modelInvocable, path? }] — `path`
 * is the absolute SKILL.md location only when a filesystem provider supplies
 * it, so callers must treat a missing path as "body not readable".
 */
export async function skillsList({ sessionId, cookie } = {}) {
  const c = cookie || (await getSharedCookie());
  const value = await call("skills/list", { request: { sessionId } }, { cookie: c });
  return Array.isArray(value?.skills) ? value.skills : [];
}

export function fmtTokens(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

export function fmtTime(ms) {
  if (!ms) return "?";
  const d = new Date(ms);
  const diff = Date.now() - d.getTime();
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s前`;
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)}m前`;
  if (diff < 86400_000) return `${Math.floor(diff / 3600_000)}h前`;
  return d.toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" });
}
