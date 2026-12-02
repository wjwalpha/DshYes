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

/** Exchange launch token for an API cookie via /connect. */
export async function getCookie() {
  const token = readToken();
  const res = await fetch(
    `${WEB_BASE}/connect?token=${encodeURIComponent(token)}&interactions=none`,
    { method: "GET", redirect: "manual" },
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

/** Low-level gateway call: type=client-request, rpcId, method, payload.args */
export async function call(method, args, { rpcId, cookie } = {}) {
  const c = cookie || (await getCookie());
  const id = rpcId || `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  const res = await fetch(`${WEB_BASE}/api/${method}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Cookie: c,
    },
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

/** Poll a page of events for a session. */
export async function sessionEvents({ sessionId, throughSeq, maxMessages, cookie } = {}) {
  const c = cookie || (await getCookie());
  const request = {
    address: { kind: "session", sessionId },
  };
  if (throughSeq !== undefined) request.throughSeq = throughSeq;
  if (maxMessages !== undefined) request.maxMessages = maxMessages;
  return call("session/events", { request }, { cookie: c });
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
