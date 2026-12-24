import { appendFileSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir, networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import http from "node:http";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { HOST_GENERATION } from "../restart/generation.js";
// ../lib/types/host/api.js
/**
* The plugin's settings API, served from two places:
*
* 1. the DSH Host listener (desktop shell and any same-machine browser), after
*    the connection fence — this is how the desktop settings page reaches it;
* 2. this plugin's own listener, after the plugin session check — this is how a
*    remote browser that reached the DSH page through the entry configures the
*    plugin it is already using.
*
* Both mounts share this one implementation; only their admission differs.
*/
/** Absolute path of the settings API on both mounts. */
const API_PREFIX = "/dshyes/api";
const MAX_JSON_BYTES = 65536;
/** Write one JSON response. */
function writeJson(response, status, value) {
	const body = JSON.stringify(value);
	response.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"content-length": Buffer.byteLength(body),
		"cache-control": "no-store"
	});
	response.end(body);
}
/**
* Read the raw request body up to `max` bytes (no JSON parsing).
* Used by the ASR proxy: transcription payloads are base64 audio and can
* be well over the 64KB MAX_JSON_BYTES cap — destroying the request there
* surfaced as a bare "Load failed" in mobile browsers.
*/
function readBodyUpTo(request, max) {
	return new Promise((resolve, reject) => {
		const chunks = [];
		let size = 0;
		request.on("data", (chunk) => {
			size += chunk.length;
			if (size > max) {
				reject(/* @__PURE__ */ new Error("body too large"));
				request.destroy();
				return;
			}
			chunks.push(chunk);
		});
		request.on("end", () => resolve(Buffer.concat(chunks)));
		request.on("error", reject);
	});
}
function readJson(request) {
	return new Promise((resolve, reject) => {
		const chunks = [];
		let size = 0;
		request.on("data", (chunk) => {
			size += chunk.length;
			if (size > MAX_JSON_BYTES) {
				reject(/* @__PURE__ */ new Error("请求体过大"));
				request.destroy();
				return;
			}
			chunks.push(chunk);
		});
		request.on("end", () => {
			const text = Buffer.concat(chunks).toString("utf8");
			if (text.length === 0) {
				resolve({});
				return;
			}
			try {
				const parsed = JSON.parse(text);
				if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
					reject(/* @__PURE__ */ new Error("请求体必须是 JSON 对象"));
					return;
				}
				resolve(parsed);
			} catch {
				reject(/* @__PURE__ */ new Error("请求体不是合法 JSON"));
			}
		});
		request.on("error", reject);
	});
}
/** JSON body gate: a plain-text cross-site POST never reaches a mutating route. */
function requireJson(request) {
	return request.headers["content-type"]?.split(";", 1)[0]?.trim().toLowerCase() === "application/json";
}
function asString(value) {
	return typeof value === "string" ? value : void 0;
}
function asInt(value) {
	return typeof value === "number" && Number.isInteger(value) ? value : void 0;
}
function asHosts(value) {
	if (!Array.isArray(value)) return void 0;
	return value.filter((entry) => typeof entry === "string");
}
/** IPv4 interfaces of this machine, in OS order. */
function listIpv4() {
	const out = [];
	for (const [name, items] of Object.entries(networkInterfaces())) for (const item of items ?? []) {
		if (item.family !== "IPv4" && item.family !== 4) continue;
		out.push({
			address: item.address,
			name,
			internal: item.internal
		});
	}
	return out;
}
/** Every address the operator can pick as a listen target. */
function availableHosts() {
	const options = [{
		value: "0.0.0.0",
		label: "所有 IPv4 网卡",
		family: "IPv4",
		internal: false
	}];
	const seen = /* @__PURE__ */ new Set();
	for (const nic of listIpv4()) {
		if (seen.has(nic.address)) continue;
		seen.add(nic.address);
		options.push({
			value: nic.address,
			label: nic.internal ? `本机回环 ${nic.address}` : `${nic.name} ${nic.address}`,
			family: "IPv4",
			internal: nic.internal
		});
	}
	return options;
}
/** Every URL the current listeners actually answer on. */
function accessAddresses(status) {
	const port = status.port;
	const lan = listIpv4().filter((nic) => !nic.internal);
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	const push = (url, label, kind) => {
		if (seen.has(url)) return;
		seen.add(url);
		out.push({
			url,
			label,
			kind
		});
	};
	for (const host of status.hosts) if (host === "0.0.0.0" || host === "::") {
		// DSH >= 0.3 gates the raw host port behind a launch token, so the
		// loopback row points at the dshyes entry instead: it answers on the
		// same machine and exchanges the host cookie itself.
		push(`http://127.0.0.1:${String(port)}`, "本机", "loopback");
		for (const nic of lan) push(`http://${nic.address}:${String(port)}`, nic.name, "lan");
	} else if (host === "127.0.0.1" || host === "::1") push(`http://${host === "::1" ? "[::1]" : "127.0.0.1"}:${String(port)}`, "本机", "loopback");
	else push(`http://${host.includes(":") ? `[${host}]` : host}:${String(port)}`, "监听地址", "lan");
	return out;
}
/** Build the current view for the settings page. */
function stateView(server) {
	const status = server.status();
	return {
		status,
		localUrl: `http://127.0.0.1:${String(status.port)}`,
		publicUrl: status.publicUrl,
		addresses: accessAddresses(status),
		availableHosts: availableHosts()
	};
}
/**
* Dispatch one settings request. Admission has already happened at the mount.
* @param server - the listener whose state is being read or changed.
* @param request - the incoming request.
* @param response - the response to own.
*/
async function handleApi(server, request, response) {
	const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
	const path = requestUrl.pathname.slice(API_PREFIX.length) || "/";
	try {
		if (request.method === "GET" && path === "/state") {
			writeJson(response, 200, stateView(server));
			return;
		}
		if (request.method === "GET" && path === "/host-generation") {
			writeJson(response, 200, { gen: HOST_GENERATION });
			return;
		}
		if (request.method === "POST" && path === "/config") {
			if (!requireJson(request)) {
				writeJson(response, 415, { error: "content-type must be application/json" });
				return;
			}
			const body = await readJson(request);
			const result = await server.configure({
				enabled: typeof body.enabled === "boolean" ? body.enabled : void 0,
				hosts: asHosts(body.hosts),
				port: asInt(body.port),
				sessionDays: asInt(body.sessionDays),
				publicUrl: asString(body.publicUrl)
			});
			if (!result.ok) writeJson(response, 400, {
				ok: false,
				error: result.error
			});
			else writeJson(response, 200, {
				ok: true,
				...stateView(server)
			});
			return;
		}
		if (request.method === "POST" && path === "/password") {
			if (!requireJson(request)) {
				writeJson(response, 415, { error: "content-type must be application/json" });
				return;
			}
			const body = await readJson(request);
			const result = await server.setPassword(asString(body.next) ?? "");
			if (!result.ok) writeJson(response, 400, {
				ok: false,
				error: result.error
			});
			else writeJson(response, 200, {
				ok: true,
				...stateView(server)
			});
			return;
		}
		// Proxy settings + img-gen + ASR + model-probe + file-share + session
		// APIs to the DSH host. These routes are implemented on the Host side
		// (lib/host.js); without proxying them here, remote browsers (phone)
		// hit the 404 fallback below and the features silently break (voice
		// settings "not found", model editor probe dead, share/session menus 404).
			if (path.startsWith("/settings/") || path.startsWith("/img-gen")
				|| path === "/asr" || path === "/asr-settings" || path.startsWith("/asr-models")
				|| path === "/general"
				|| path === "/probe-model" || path === "/file-content"
				|| path === "/session/rename" || path === "/session/export" || path === "/session/delete"
				|| path === "/restart") {
			const target = await holdResolveTarget(() => server.resolveTarget(), request, () => {});
			if (target === void 0) {
				writeJson(response, 503, { error: "DSH host not ready" });
				return;
			}
			// Forward the query string too: ASR routes pass ?url=… for
			// explicit address probes, and dropping it made the host see
			// "no address" → a wrong "ASR not configured" error.
			const upstreamUrl = `http://127.0.0.1:${target.port}/dshyes/api${path}${requestUrl.search}`;
			const headers = { "content-type": "application/json" };
			if (target.cookie) headers["cookie"] = target.cookie;
			// Restart CSRF guard header: the host-side /restart route requires
			// it, and the generic proxy below only forwards content-type +
			// cookie — forward this one explicitly or remote (phone) restarts
			// would all die with 403.
			if (request.headers["x-dshyes-restart"]) headers["x-dshyes-restart"] = request.headers["x-dshyes-restart"];
			// Raw passthrough (not readJson): ASR transcription bodies are
			// base64 audio, far above the 64KB settings cap. 2MB ≈ 30s audio.
			let rawBody;
			if (request.method !== "GET") {
				rawBody = await readBodyUpTo(request, 2 * 1024 * 1024);
			}
			const upstream = await fetch(upstreamUrl, {
				method: request.method,
				headers,
				body: rawBody && rawBody.length ? rawBody.toString("utf8") : undefined,
			});
			const respBody = await upstream.text();
			// Preserve content-type for image responses
			const ct = upstream.headers.get("content-type") || "application/json";
			response.writeHead(upstream.status, { "content-type": ct });
			response.end(respBody);
			return;
		}
		writeJson(response, 404, { error: "not found" });
	} catch (error) {
		writeJson(response, 400, { error: error instanceof Error ? error.message : String(error) });
	}
}
// ../lib/types/host/auth.js
/**
* Password verification, signed session cookies, and login throttling.
*
* The listener is the only authentication boundary this package owns, so the
* primitives here are deliberately conservative: scrypt with a per-password
* salt, HMAC-signed stateless cookies bound to a password version, and a
* per-client failure window that blocks repeated guesses.
*/
const KEY_BYTES = 64;
const SALT_BYTES = 16;
const SECRET_BYTES = 32;
const COOKIE_VERSION = "v1";
function derive(password, salt, bytes) {
	return new Promise((resolve, reject) => {
		scrypt(password, salt, bytes, (error, key) => {
			if (error !== null) reject(error);
			else resolve(key);
		});
	});
}
/** Hash a new password with a fresh random salt. */
async function hashPassword(password) {
	const salt = randomBytes(SALT_BYTES);
	const derived = await derive(password, salt, KEY_BYTES);
	return {
		salt: salt.toString("hex"),
		hash: derived.toString("hex")
	};
}
/** Constant-time verification against stored material. */
async function verifyPassword(password, saltHex, hashHex) {
	let expected;
	try {
		expected = Buffer.from(hashHex, "hex");
	} catch {
		return false;
	}
	if (expected.byteLength !== KEY_BYTES) return false;
	const derived = await derive(password, Buffer.from(saltHex, "hex"), KEY_BYTES);
	return timingSafeEqual(derived, expected);
}
/** Fresh HMAC key for session cookies. */
function createSecret() {
	return randomBytes(SECRET_BYTES).toString("hex");
}
/** Encode and sign one session value. */
function signSession(secret, exp, pv) {
	const body = Buffer.from(JSON.stringify({
		exp,
		pv
	}), "utf8").toString("base64url");
	const signature = createHmac("sha256", secret).update(body).digest("base64url");
	return `${COOKIE_VERSION}.${body}.${signature}`;
}
/** Verify a session value; undefined for malformed, forged, expired, or stale-version cookies. */
function verifySession(value, secret, now) {
	const parts = value.split(".");
	if (parts.length !== 3 || parts[0] !== COOKIE_VERSION) return void 0;
	const body = parts[1] ?? "";
	const signature = parts[2] ?? "";
	const expected = createHmac("sha256", secret).update(body).digest("base64url");
	if (signature.length !== expected.length) return void 0;
	if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return void 0;
	let decoded;
	try {
		decoded = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
	} catch {
		return;
	}
	if (typeof decoded !== "object" || decoded === null) return void 0;
	const { exp, pv } = decoded;
	if (typeof exp !== "number" || !Number.isSafeInteger(exp) || exp <= now) return void 0;
	if (typeof pv !== "number" || !Number.isSafeInteger(pv)) return void 0;
	return {
		exp,
		pv
	};
}
/**
* Per-client failure window. Deliberately in-memory: a restart clears it, and
* persisting lockouts would let a remote attacker fill the state file.
*/
var LoginThrottle = class {
	attempts = /* @__PURE__ */ new Map();
	maxFailures;
	windowMs;
	blockMs;
	/**
	* @param maxFailures - failures inside one window before a block starts.
	* @param windowMs - length of the counting window.
	* @param blockMs - how long a triggered block lasts.
	*/
	constructor(maxFailures = 5, windowMs = 6e4, blockMs = 6e4) {
		this.maxFailures = maxFailures;
		this.windowMs = windowMs;
		this.blockMs = blockMs;
	}
	/**
	* Seconds the caller must wait, or 0 when a login attempt may proceed.
	* @param key - client identity (remote address).
	* @param now - current time in milliseconds.
	*/
	retryAfter(key, now = Date.now()) {
		const record = this.attempts.get(key);
		if (record === void 0) return 0;
		if (record.blockedUntil > now) return Math.ceil((record.blockedUntil - now) / 1e3);
		return 0;
	}
	/**
	* Record one failed attempt, starting a block once the window is exhausted.
	* @param key - client identity.
	* @param now - current time in milliseconds.
	*/
	recordFailure(key, now = Date.now()) {
		const existing = this.attempts.get(key);
		const record = existing === void 0 || now - existing.windowStart > this.windowMs ? {
			windowStart: now,
			failures: 0,
			blockedUntil: 0
		} : existing;
		record.failures += 1;
		if (record.failures >= this.maxFailures) {
			record.failures = 0;
			record.windowStart = now;
			record.blockedUntil = now + this.blockMs;
		}
		this.attempts.set(key, record);
		this.prune(now);
	}
	/** Forget a client after a successful login. */
	clear(key) {
		this.attempts.delete(key);
	}
	prune(now) {
		if (this.attempts.size < 1024) return;
		for (const [key, record] of this.attempts) if (record.blockedUntil <= now && now - record.windowStart > this.windowMs) this.attempts.delete(key);
	}
};
// ../lib/types/host/login-page.js
/**
* Minimal self-contained login page.
*
* It is served by this package's listener, not the DSH frontend: the browser
* has no DSH cookie yet, and the page must work before any asset loads. No
* external resources, no inline script — a plain form post keeps it usable on
* the oldest browser a tunnel might front, and keeps the password out of URLs.
*/
/** Escape text for HTML attribute or element context. */
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
}
/** Render the login page, optionally with an error or a setup hint. */
function renderLoginPage(options) {
	const error = options.error === void 0 ? "" : `<p class="error" role="alert">${escapeHtml(options.error)}</p>`;
	const whale = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 50 50" fill="none" class="whale"><path d="M48.8354 10.0479C48.3232 9.79199 48.1025 10.2798 47.8032 10.5278C47.7007 10.6079 47.6143 10.7119 47.5273 10.8076C46.7793 11.624 45.9048 12.1597 44.7622 12.0957C43.0923 12 41.666 12.5356 40.4058 13.8398C40.1377 12.2319 39.2476 11.272 37.8926 10.6558C37.1836 10.3359 36.4668 10.0156 35.9702 9.31982C35.6235 8.82373 35.5293 8.27197 35.356 7.72754C35.2456 7.3999 35.1353 7.06396 34.7651 7.00781C34.3633 6.94385 34.2056 7.2876 34.0479 7.57568C33.418 8.75195 33.1733 10.0479 33.1973 11.3599C33.2524 14.312 34.4736 16.6641 36.8999 18.3359C37.1758 18.5278 37.2466 18.7197 37.1597 19C36.9946 19.5757 36.7974 20.1357 36.624 20.7119C36.5137 21.0801 36.3486 21.1597 35.9624 21C34.6309 20.4321 33.481 19.5918 32.4644 18.5757C30.7393 16.8721 29.1792 14.9917 27.2334 13.52C26.7764 13.1758 26.3193 12.856 25.8467 12.5518C23.8618 10.584 26.1069 8.96777 26.627 8.77588C27.1704 8.57568 26.8159 7.8877 25.0591 7.896C23.3022 7.90381 21.6953 8.50391 19.647 9.30371C19.3477 9.42383 19.0322 9.51172 18.7095 9.58398C16.8501 9.22363 14.9199 9.14355 12.9033 9.37598C9.10596 9.80762 6.07275 11.6396 3.84326 14.7681C1.16455 18.5278 0.53418 22.7998 1.30664 27.2559C2.11768 31.9521 4.46582 35.8398 8.07373 38.8799C11.8159 42.0322 16.1255 43.5762 21.041 43.2803C24.0269 43.104 27.3516 42.6963 31.1016 39.4561C32.0469 39.936 33.0396 40.1279 34.686 40.272C35.9546 40.3921 37.1758 40.208 38.1211 40.0078C39.6021 39.688 39.4995 38.2881 38.9639 38.0322C34.623 35.9678 35.5762 36.8081 34.71 36.1279C36.9155 33.4639 40.2402 30.6958 41.54 21.728C41.6426 21.0161 41.5557 20.5679 41.54 19.9917C41.5322 19.6396 41.6108 19.5039 42.0049 19.4639C43.0923 19.3359 44.1479 19.0317 45.1167 18.4878C47.9292 16.9199 49.064 14.3438 49.3315 11.2559C49.3711 10.7837 49.3237 10.2959 48.8354 10.0479ZM24.3262 37.8398C20.1196 34.4639 18.0791 33.3521 17.2358 33.3999C16.4482 33.4482 16.5898 34.3682 16.7632 34.9678C16.9443 35.5601 17.1812 35.9683 17.5117 36.4878C17.7402 36.832 17.8979 37.3442 17.2832 37.728C15.9282 38.584 13.5728 37.4399 13.4624 37.3838C10.7207 35.7358 8.42822 33.5601 6.81348 30.584C5.25342 27.7197 4.34766 24.6479 4.19775 21.3677C4.1582 20.5757 4.38672 20.2959 5.15869 20.1519C6.17529 19.96 7.22314 19.9199 8.23926 20.0718C12.5327 20.7119 16.1885 22.6719 19.2529 25.7759C21.002 27.5439 22.3252 29.6558 23.6885 31.7202C25.1377 33.9121 26.6978 36 28.6831 37.7119C29.3843 38.312 29.9434 38.7681 30.479 39.104C28.8643 39.2881 26.1699 39.3281 24.3262 37.8398ZM26.3433 24.6001C26.3433 24.248 26.6191 23.9678 26.9658 23.9678C27.0444 23.9678 27.1152 23.9839 27.1782 24.0078C27.2651 24.04 27.3438 24.0879 27.4067 24.1602C27.5171 24.272 27.5801 24.4321 27.5801 24.6001C27.5801 24.9521 27.3042 25.2319 26.9575 25.2319C26.6108 25.2319 26.3433 24.9521 26.3433 24.6001ZM32.6064 27.8799C32.2046 28.0479 31.8027 28.1919 31.4165 28.208C30.8179 28.2397 30.1641 27.9922 29.8096 27.688C29.2583 27.2158 28.8643 26.9521 28.6987 26.1279C28.6279 25.7759 28.6675 25.2319 28.7305 24.9199C28.8721 24.248 28.7144 23.8159 28.2495 23.4238C27.8716 23.104 27.3911 23.0161 26.8633 23.0161C26.666 23.0161 26.4849 22.9277 26.3511 22.856C26.1304 22.7441 25.9492 22.4639 26.1226 22.1201C26.1777 22.0078 26.4458 21.7358 26.5088 21.688C27.2256 21.272 28.0527 21.4077 28.8169 21.7197C29.5259 22.0161 30.0615 22.5601 30.834 23.3281C31.6216 24.2559 31.7632 24.5117 32.2124 25.208C32.5669 25.752 32.8901 26.312 33.1104 26.9521C33.2446 27.3521 33.0713 27.6802 32.6064 27.8799Z" class="whale-fill"/></svg>`;
	return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DSH Yes In</title>
<style>
  :root { color-scheme: light dark; }
  
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center;
    background: #ffffff; color: #0f1115;
    font: 15px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  main { width: min(360px, calc(100vw - 32px)); padding: 24px; text-align: center; }
  .whale { width: 48px; height: 48px; margin: 0 auto 12px; display: block; opacity: .85; }
  .whale-fill { fill: #0f1115; }
  h1 { margin: 0 0 4px; font-size: 20px; font-weight: 600; }
  p.sub { margin: 0 0 20px; color: GrayText; font-size: 13px; }
  form { text-align: left; }
  label { display: block; margin-bottom: 6px; font-size: 13px; }
  input[type=password] {
    width: 100%; padding: 9px 11px; border-radius: 8px;
    border: 1px solid color-mix(in srgb, CanvasText 22%, transparent);
    background: color-mix(in srgb, CanvasText 4%, Canvas); color: inherit;
    font: inherit;
  }
  input[type=password]:focus-visible {
    outline: 2px solid AccentColor; outline-offset: 1px;
    border-color: transparent;
  }
  button {
    margin-top: 14px; width: 100%; padding: 10px 14px; border: 0; border-radius: 8px;
    background: AccentColor; color: AccentColorText; font: inherit; font-weight: 600;
    cursor: pointer;
  }
  button:disabled { opacity: .6; cursor: default; }
  p.error { margin: 0 0 14px; color: #d9534f; font-size: 13px; }
  p.setup {
    margin: 0 0 14px; padding: 9px 11px; border-radius: 8px; font-size: 13px;
    background: color-mix(in srgb, CanvasText 6%, Canvas);
  }
  @media (prefers-color-scheme: dark) {
    body { background: #1a1a1e; color: #f9fafb; }
    .whale-fill { fill: #f9fafb; }
    input[type=password] { border-color: rgba(255,255,255,.22); background: rgba(255,255,255,.04); }
    p.setup { background: rgba(255,255,255,.06); }
  }
</style>
</head>
<body>
<main>
  ${whale}
  <h1>DSH Yes In</h1>
  ${options.configured ? "" : "<p class=\"setup\" role=\"status\">尚未设置访问密码。请先在 DSH 设置 → 插件 → 远程访问 中设置密码。</p>"}
  ${error}
  <form method="post" action="./login" autocomplete="current-password">
    ${options.next === void 0 ? "" : `<input type="hidden" name="next" value="${escapeHtml(options.next)}">`}
    <label for="password">密码</label>
    <input id="password" name="password" type="password" required autofocus
      autocomplete="current-password" spellcheck="false">
    <button type="submit">登录</button>
  </form>
</main>
</body>
</html>`;
}
/** Render the first-use setup page: the first remote connection mints the password. */
function renderSetupPage(error) {
	const err = error === void 0 ? "" : `<p class="error" role="alert">${escapeHtml(error)}</p>`;
	const whale = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 50 50" fill="none" class="whale"><path d="M48.8354 10.0479C48.3232 9.79199 48.1025 10.2798 47.8032 10.5278C47.7007 10.6079 47.6143 10.7119 47.5273 10.8076C46.7793 11.624 45.9048 12.1597 44.7622 12.0957C43.0923 12 41.666 12.5356 40.4058 13.8398C40.1377 12.2319 39.2476 11.272 37.8926 10.6558C37.1836 10.3359 36.4668 10.0156 35.9702 9.31982C35.6235 8.82373 35.5293 8.27197 35.356 7.72754C35.2456 7.3999 35.1353 7.06396 34.7651 7.00781C34.3633 6.94385 34.2056 7.2876 34.0479 7.57568C33.418 8.75195 33.1733 10.0479 33.1973 11.3599C33.2524 14.312 34.4736 16.6641 36.8999 18.3359C37.1758 18.5278 37.2466 18.7197 37.1597 19C36.9946 19.5757 36.7974 20.1357 36.624 20.7119C36.5137 21.0801 36.3486 21.1597 35.9624 21C34.6309 20.4321 33.481 19.5918 32.4644 18.5757C30.7393 16.8721 29.1792 14.9917 27.2334 13.52C26.7764 13.1758 26.3193 12.856 25.8467 12.5518C23.8618 10.584 26.1069 8.96777 26.627 8.77588C27.1704 8.57568 26.8159 7.8877 25.0591 7.896C23.3022 7.90381 21.6953 8.50391 19.647 9.30371C19.3477 9.42383 19.0322 9.51172 18.7095 9.58398C16.8501 9.22363 14.9199 9.14355 12.9033 9.37598C9.10596 9.80762 6.07275 11.6396 3.84326 14.7681C1.16455 18.5278 0.53418 22.7998 1.30664 27.2559C2.11768 31.9521 4.46582 35.8398 8.07373 38.8799C11.8159 42.0322 16.1255 43.5762 21.041 43.2803C24.0269 43.104 27.3516 42.6963 31.1016 39.4561C32.0469 39.936 33.0396 40.1279 34.686 40.272C35.9546 40.3921 37.1758 40.208 38.1211 40.0078C39.6021 39.688 39.4995 38.2881 38.9639 38.0322C34.623 35.9678 35.5762 36.8081 34.71 36.1279C36.9155 33.4639 40.2402 30.6958 41.54 21.728C41.6426 21.0161 41.5557 20.5679 41.54 19.9917C41.5322 19.6396 41.6108 19.5039 42.0049 19.4639C43.0923 19.3359 44.1479 19.0317 45.1167 18.4878C47.9292 16.9199 49.064 14.3438 49.3315 11.2559C49.3711 10.7837 49.3237 10.2959 48.8354 10.0479ZM24.3262 37.8398C20.1196 34.4639 18.0791 33.3521 17.2358 33.3999C16.4482 33.4482 16.5898 34.3682 16.7632 34.9678C16.9443 35.5601 17.1812 35.9683 17.5117 36.4878C17.7402 36.832 17.8979 37.3442 17.2832 37.728C15.9282 38.584 13.5728 37.4399 13.4624 37.3838C10.7207 35.7358 8.42822 33.5601 6.81348 30.584C5.25342 27.7197 4.34766 24.6479 4.19775 21.3677C4.1582 20.5757 4.38672 20.2959 5.15869 20.1519C6.17529 19.96 7.22314 19.9199 8.23926 20.0718C12.5327 20.7119 16.1885 22.6719 19.2529 25.7759C21.002 27.5439 22.3252 29.6558 23.6885 31.7202C25.1377 33.9121 26.6978 36 28.6831 37.7119C29.3843 38.312 29.9434 38.7681 30.479 39.104C28.8643 39.2881 26.1699 39.3281 24.3262 37.8398ZM26.3433 24.6001C26.3433 24.248 26.6191 23.9678 26.9658 23.9678C27.0444 23.9678 27.1152 23.9839 27.1782 24.0078C27.2651 24.04 27.3438 24.0879 27.4067 24.1602C27.5171 24.272 27.5801 24.4321 27.5801 24.6001C27.5801 24.9521 27.3042 25.2319 26.9575 25.2319C26.6108 25.2319 26.3433 24.9521 26.3433 24.6001ZM32.6064 27.8799C32.2046 28.0479 31.8027 28.1919 31.4165 28.208C30.8179 28.2397 30.1641 27.9922 29.8096 27.688C29.2583 27.2158 28.8643 26.9521 28.6987 26.1279C28.6279 25.7759 28.6675 25.2319 28.7305 24.9199C28.8721 24.248 28.7144 23.8159 28.2495 23.4238C27.8716 23.104 27.3911 23.0161 26.8633 23.0161C26.666 23.0161 26.4849 22.9277 26.3511 22.856C26.1304 22.7441 25.9492 22.4639 26.1226 22.1201C26.1777 22.0078 26.4458 21.7358 26.5088 21.688C27.2256 21.272 28.0527 21.4077 28.8169 21.7197C29.5259 22.0161 30.0615 22.5601 30.834 23.3281C31.6216 24.2559 31.7632 24.5117 32.2124 25.208C32.5669 25.752 32.8901 26.312 33.1104 26.9521C33.2446 27.3521 33.0713 27.6802 32.6064 27.8799Z" class="whale-fill"/></svg>`;
	return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DSH Yes In · 首次设置</title>
<style>
  :root { color-scheme: light dark; }
  
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center;
    background: #ffffff; color: #0f1115;
    font: 15px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  main { width: min(360px, calc(100vw - 32px)); padding: 24px; text-align: center; }
  .whale { width: 48px; height: 48px; margin: 0 auto 12px; display: block; opacity: .85; }
  .whale-fill { fill: #0f1115; }
  h1 { margin: 0 0 4px; font-size: 20px; font-weight: 600; }
  p.sub { margin: 0 0 20px; color: GrayText; font-size: 13px; }
  form { text-align: left; }
  label { display: block; margin-bottom: 6px; font-size: 13px; }
  input[type=password] {
    width: 100%; padding: 9px 11px; border-radius: 8px;
    border: 1px solid color-mix(in srgb, CanvasText 22%, transparent);
    background: color-mix(in srgb, CanvasText 4%, Canvas); color: inherit;
    font: inherit;
  }
  input[type=password]:focus-visible {
    outline: 2px solid AccentColor; outline-offset: 1px;
    border-color: transparent;
  }
  button {
    margin-top: 14px; width: 100%; padding: 10px 14px; border: 0; border-radius: 8px;
    background: AccentColor; color: AccentColorText; font: inherit; font-weight: 600;
    cursor: pointer;
  }
  p.error { margin: 0 0 14px; color: #d9534f; font-size: 13px; }
</style>
</head>
<body>
<main>
  ${whale}
  <h1>DSH Yes In · 首次设置</h1>
  <p class="sub">尚未设置访问密码。请设置一个密码（至少 8 位），设置完成后此页面不再显示。</p>
  ${err}
  <form method="post" action="./login" autocomplete="new-password">
    <label for="password">新密码</label>
    <input id="password" name="password" type="password" required autofocus minlength="8"
      autocomplete="new-password" spellcheck="false">
    <label for="confirm">确认密码</label>
    <input id="confirm" name="confirm" type="password" required minlength="8"
      autocomplete="new-password" spellcheck="false">
    <button type="submit">设置密码</button>
  </form>
</main>
</body>
</html>`;
}
// ../lib/types/host/proxy.js
/**
* Reverse proxy onto the loopback DSH listener.
*
* The local Host binds `127.0.0.1` and sits behind a trust fence that accepts
* loopback, its own bind address, or a declared `trustedHosts` entry. Rather
* than asking a deployment to declare the public authority, this proxy
* presents the loopback authority to the Host and replays the Host's own
* browser cookie, so an external browser needs no DSH token and the profile
* needs no change.
*
* The Host's Origin fence is satisfied by REMOVING `Origin`: an absent Origin
* is accepted (a browser sends one on every fetch, so it cannot be absent
* there — the request arrives here from another hop, and this proxy is the
* one vouching for it). `sec-fetch-site` is likewise dropped because the
* upstream authority no longer matches what the browser saw.
*/
/** Headers that must not be replayed to the upstream Host. */
const DROPPED_REQUEST_HEADERS = [
	"host",
	"origin",
	"cookie",
	"referer",
	"forwarded",
	"x-forwarded-for",
	"x-forwarded-host",
	"x-forwarded-proto",
	"x-real-ip",
	"sec-fetch-site",
	"sec-fetch-mode",
	"sec-fetch-dest",
	"sec-fetch-user"
];
/** Hop-by-hop response headers owned by the socket, not the message. */
const DROPPED_RESPONSE_HEADERS = [
	"set-cookie",
	"connection",
	"keep-alive",
	"transfer-encoding",
	"upgrade",
	"proxy-authenticate",
	"proxy-authorization",
	"te",
	"trailer"
];
/** Request headers rewritten for the upstream authority. */
function upstreamHeaders(request, target) {
	const headers = {};
	for (const [name, value] of Object.entries(request.headers)) {
		if (value === void 0) continue;
		if (DROPPED_REQUEST_HEADERS.includes(name)) continue;
		headers[name] = value;
	}
	headers.host = `127.0.0.1:${String(target.port)}`;
	headers.cookie = target.cookie;
	return headers;
}
/**
 * Hold-and-wait around resolveTarget. Right after a restart, 8998 rebinds
 * ~2s before 8999's web entry advertises its launch token; a page navigation
 * landing in that window used to get the dead 503 text page. Instead, retry
 * every intervalMs up to holdMs so the request waits out the window and the
 * real page goes through; a genuinely dead host still errors after the
 * budget. Stops early if the client disconnects.
 */
async function holdResolveTarget(resolveTarget, request, log, holdMs = 15000, intervalMs = 500) {
	const deadline = Date.now() + holdMs;
	let held = false;
	for (;;) {
		let target;
		try {
			target = await resolveTarget();
		} catch (error) {
			if (!held) {
				held = true;
				log(`upstream not ready (${error instanceof Error ? error.message : String(error)}); holding request up to ${holdMs / 1000}s`);
			}
			target = void 0;
		}
		if (target !== void 0) return target;
		if (request.destroyed || Date.now() >= deadline) {
			if (held && !request.destroyed) log(`upstream still not ready after ${holdMs / 1000}s hold; giving up`);
			return void 0;
		}
		await new Promise((resolve) => setTimeout(resolve, intervalMs));
	}
}

/** Forward one HTTP request, streaming both directions. */
function forwardHttp(request, response, target) {
	const upstream = http.request({
		host: "127.0.0.1",
		port: target.port,
		path: request.url ?? "/",
		method: request.method,
		headers: upstreamHeaders(request, target)
	}, (upstreamResponse) => {
		const headers = {};
		for (const [name, value] of Object.entries(upstreamResponse.headers)) {
			if (value === void 0) continue;
			if (DROPPED_RESPONSE_HEADERS.includes(name)) continue;
			headers[name] = value;
		}
		// The main GUI HTML must never be served stale: dshyes injects fresh
		// client scripts (mic UI, pinch-guard, …) into it on every serve, so a
		// browser-cached copy silently drops new behavior. Force no-cache on
		// text/html only (assets stay on upstream's hashed-cache headers).
		if (String(headers["content-type"] || "").toLowerCase().includes("text/html")) {
			headers["cache-control"] = "no-cache, no-store, must-revalidate";
			headers["pragma"] = "no-cache";
			headers["expires"] = "0";
		}
		response.writeHead(upstreamResponse.statusCode ?? 502, upstreamResponse.statusMessage, headers);
		upstreamResponse.pipe(response);
		upstreamResponse.on("error", () => {
			response.destroy();
		});
	});
	upstream.on("error", () => {
		if (response.writableEnded) return;
		if (!response.headersSent) response.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
		response.end("上游 DSH 不可达");
	});
	// 上游假死保护：本地 DSH 接受连接但卡住不应答（事件循环瞬间卡死、重启后
	// 半死状态）时，代理不能无限等。2026-12-11 实机：重启后 8999 短暂不应答，
	// 此代理无限挂起，远程浏览器的前端重启探测跟着干挂 40s。setTimeout 是
	// socket 空闲超时——SSE/流式长响应每收到数据都会重置，不会误杀。
	upstream.setTimeout(15000, () => {
		upstream.destroy();
		if (response.writableEnded) return;
		if (!response.headersSent) response.writeHead(504, { "content-type": "text/plain; charset=utf-8" });
		response.end("上游 DSH 响应超时");
	});
	request.pipe(upstream);
	response.on("close", () => {
		upstream.destroy();
	});
}
/**
* Forward a WebSocket upgrade. The 101 handshake is replayed verbatim so the
* `Sec-WebSocket-Accept` the browser validates stays the upstream Host's.
* @param request - the browser's upgrade request (already authenticated).
* @param socket - the client socket to take over.
* @param head - bytes already read past the request line.
* @param target - upstream authority and cookie.
*/
function forwardUpgrade(request, socket, head, target, log) {
	const t0 = Date.now();
	const since = () => `${Date.now() - t0}ms`;
	const upstream = http.request({
		host: "127.0.0.1",
		port: target.port,
		path: request.url ?? "/",
		method: request.method,
		headers: upstreamHeaders(request, target)
	});
	upstream.on("upgrade", (upstreamResponse, upstreamSocket, upstreamHead) => {
		const lines = ["HTTP/1.1 101 Switching Protocols"];
		const raw = upstreamResponse.rawHeaders;
		for (let index = 0; index + 1 < raw.length; index += 2) lines.push(`${raw[index] ?? ""}: ${raw[index + 1] ?? ""}`);
		socket.write(`${lines.join("\r\n")}\r\n\r\n`);
		if (upstreamHead.length > 0) socket.write(upstreamHead);
		if (head.length > 0) upstreamSocket.write(head);
		log?.(`WS upgrade established ${request.url ?? ""} at ${since()}`);
		upstreamSocket.on("error", (error) => {
			log?.(`WS upstream error at ${since()}: ${error instanceof Error ? error.message : String(error)}`);
			socket.destroy();
		});
		socket.on("error", (error) => {
			log?.(`WS client error at ${since()}: ${error instanceof Error ? error.message : String(error)}`);
			upstreamSocket.destroy();
		});
		// Close 事件先后 = FIN 先到的一侧先关，用于定责浏览器侧/核心侧。
		upstreamSocket.on("close", () => log?.(`WS upstream closed at ${since()}`));
		socket.on("close", () => log?.(`WS client closed at ${since()}`));
		upstreamSocket.pipe(socket).pipe(upstreamSocket);
	});
	upstream.on("response", (upstreamResponse) => {
		socket.write(`HTTP/1.1 ${String(upstreamResponse.statusCode ?? 502)} ${upstreamResponse.statusMessage ?? ""}\r\ncontent-length: 0\r\nconnection: close\r\n\r\n`);
		socket.destroy();
	});
	upstream.on("error", () => {
		socket.destroy();
	});
	socket.on("error", () => {
		upstream.destroy();
	});
	upstream.end();
}
// ../lib/types/host/state.js
/**
* Persistent settings and credentials for the remote Web UI listener.
*
* Deliberately NOT a plugin `Config`: this package's host half must stay
* dependency-free (a schemastery Config would drag the harness's internal
* config library, and with it a vendored build of cordis, into the bundle).
* The file lives next to the other DSH state so it survives plugin upgrades
* and is intentionally excluded from the DSH settings UI.
*/
/** Absolute path of this plugin's state file. */
function statePath() {
	const home = process.env.DSH_HOME ?? join(homedir(), ".dsh");
	return join(home, ".dshyes", "dshyes.json");
}
const DEFAULT_HOSTS = ["127.0.0.1"];
const DEFAULT_PORT = 39321;
const DEFAULT_SESSION_DAYS = 30;
/** Fresh state with no password configured yet. */
function defaultState() {
	return {
		version: 1,
		enabled: false,
		hosts: [...DEFAULT_HOSTS],
		port: DEFAULT_PORT,
		sessionDays: DEFAULT_SESSION_DAYS,
		publicUrl: "",
		auth: null
	};
}
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function clampInt(value, fallback, min, max) {
	if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) return fallback;
	return value;
}
/** sessionDays: -1 = never expire; 1–365 = bounded. */
function clampSessionDays(value, fallback) {
	if (value === -1) return -1;
	if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 365) return fallback;
	return value;
}
function normalizeHost(value) {
	if (typeof value !== "string") return void 0;
	const host = value.trim();
	if (host.length === 0 || host.length > 64 || /[\s/]/.test(host)) return void 0;
	return host;
}
function normalizeHosts(value) {
	const unique = [...new Set((Array.isArray(value) ? value : []).map(normalizeHost).filter((host) => host !== void 0))];
	return unique.length > 0 ? unique : [...DEFAULT_HOSTS];
}
function normalizeAuth(value) {
	if (!isRecord(value)) return null;
	const { salt, hash, secret, version } = value;
	if (typeof salt !== "string" || salt.length === 0) return null;
	if (typeof hash !== "string" || hash.length === 0) return null;
	if (typeof secret !== "string" || secret.length < 32) return null;
	return {
		salt,
		hash,
		secret,
		version: typeof version === "number" && Number.isInteger(version) && version > 0 ? version : 1
	};
}
/** Coerce a parsed file into the current shape, discarding unusable fields field by field. */
function normalizeState(value) {
	const base = defaultState();
	if (!isRecord(value)) return base;
	return {
		version: 1,
		enabled: value.enabled === true,
		hosts: normalizeHosts(value.hosts),
		port: clampInt(value.port, base.port, 1, 65535),
		sessionDays: clampSessionDays(value.sessionDays, base.sessionDays),
		publicUrl: typeof value.publicUrl === "string" ? value.publicUrl.trim() : "",
		auth: normalizeAuth(value.auth)
	};
}
/** Read the current state, falling back to defaults on a missing or unreadable file. */
function readState() {
	let raw;
	try {
		raw = readFileSync(statePath(), "utf8");
	} catch {
		return defaultState();
	}
	try {
		return normalizeState(JSON.parse(raw));
	} catch {
		return defaultState();
	}
}
/** Replace the state atomically (write a sibling temp file, then rename). */
function writeState(state) {
	const target = statePath();
	mkdirSync(dirname(target), { recursive: true });
	const temp = `${target}.${String(process.pid)}.tmp`;
	try {
		writeFileSync(temp, `${JSON.stringify(state, null, 2)}\n`, { mode: 384 });
		renameSync(temp, target);
	} catch (error) {
		rmSync(temp, { force: true });
		throw error;
	}
}
// ../lib/types/host/server.js
/**
* The remote Web UI listener: its own login, its own session cookie, and a
* reverse proxy onto the loopback DSH Host.
*
* Lifecycle contract: `start()` never throws past a recorded `lastError` — a
* port already in use must not take the DSH Host down with it. The listener is
* plain HTTP on loopback; TLS (if any) belongs to whatever forwards to it,
* which is why the session cookie is deliberately not marked `Secure`.
*/
/** Cookie carrying this plugin's own session (never the DSH Host cookie). */
const COOKIE_NAME = "dshyes";
const LOGIN_PATH = "/__remote/login";
const LOGOUT_PATH = "/__remote/logout";
const HEALTH_PATH = "/__remote/health";
const MIN_PASSWORD_LENGTH = 8;
const MAX_FORM_BYTES = 65536;
/** How long one minted upstream cookie is reused before minting again. */
const UPSTREAM_COOKIE_TTL_MS = 3e5;
function cookieValue(header, name) {
	if (header === void 0) return void 0;
	for (const segment of header.split(";")) {
		const at = segment.indexOf("=");
		if (at === -1) continue;
		if (segment.slice(0, at).trim() === name) return segment.slice(at + 1).trim();
	}
}
/** Only same-origin relative paths are accepted as post-login destinations. */
function safeNext(value) {
	if (value === null || value.length === 0) return void 0;
	if (!value.startsWith("/") || value.startsWith("//")) return void 0;
	return value;
}
function readForm(request) {
	return new Promise((resolve, reject) => {
		const chunks = [];
		let size = 0;
		request.on("data", (chunk) => {
			size += chunk.length;
			if (size > MAX_FORM_BYTES) {
				reject(/* @__PURE__ */ new Error("form body too large"));
				request.destroy();
				return;
			}
			chunks.push(chunk);
		});
		request.on("end", () => {
			resolve(Buffer.concat(chunks).toString("utf8"));
		});
		request.on("error", reject);
	});
}
/** Bracketed form of an address literal for use inside a URL. */
function urlHost(host) {
	return host.includes(":") ? `[${host}]` : host;
}
/** Set equality for listen addresses. */
function sameHosts(left, right) {
	if (left.length !== right.length) return false;
	const a = [...left].sort();
	const b = [...right].sort();
	return a.every((host, index) => host === b[index]);
}
/** The listener, its state, and its throttling. */
var RemoteAccessServer = class {
	state;
	servers = [];
	throttle = new LoginThrottle();
	upstream;
	lastError;
	/** Pending rebind after a settings response has been flushed. */
	rebindTimer;
	options;
	/** @param options - Host facilities; read lazily so a late Host listener is picked up. */
	constructor(options) {
		this.options = options;
		this.state = readState();
	}
	/** Current persisted state (read-only view). */
	getState() {
		return this.state;
	}
	/** Renderable status for the settings page. */
	status() {
		return {
			listening: this.servers.length > 0,
			enabled: this.state.enabled,
			hosts: this.state.hosts,
			port: this.state.port,
			error: this.lastError,
			hasPassword: this.state.auth !== null,
			sessionDays: this.state.sessionDays,
			publicUrl: this.state.publicUrl
		};
	}
	/**
	* Bind the configured port. A failure is recorded and leaves the DSH Host
	* untouched; callers re-read {@link status} instead of catching.
	* @returns settlement after a successful bind or a recorded failure.
	*/
	async start() {
		this.options.log("start requested");
		await this.stop();
		this.state = readState();
		if (!this.state.enabled) {
			this.lastError = void 0;
			this.options.log("disabled: not listening");
			return;
		}
		// No password yet: the listener still starts, serving the first-use
		// setup page (the first remote connection mints the password).
		if (this.state.auth === null) {
			this.options.log("no password yet: listening in setup mode");
		}
		const port = this.state.port;
		const created = [];
		const failures = [];
		for (const host of this.state.hosts) {
			this.options.log(`binding http://${urlHost(host)}:${String(port)}`);
			const server = http.createServer((request, response) => {
				this.handleRequest(request, response);
			});
			server.on("upgrade", (request, socket, head) => {
				this.handleUpgrade(request, socket, head);
			});
			server.on("error", (error) => {
				this.lastError = error.message;
				this.options.log(`listener error: ${error.message}`);
			});
			try {
				await new Promise((resolve, reject) => {
					const onError = (error) => {
						server.off("listening", onListening);
						reject(error);
					};
					const onListening = () => {
						server.off("error", onError);
						resolve();
					};
					server.once("error", onError);
					server.once("listening", onListening);
					server.listen(port, host);
				});
				created.push(server);
				this.options.log(`listening on http://${urlHost(host)}:${String(port)}`);
			} catch (error) {
				const message = error instanceof Error ? error.message : String(error);
				failures.push(`${host}: ${message}`);
				this.options.log(`cannot listen on ${host}:${String(port)}: ${message}`);
				server.close();
			}
		}
		this.servers = created;
		this.lastError = failures.length > 0 ? failures.join("; ") : void 0;
	}
	/**
	* Close every listener and every open connection. `closeAllConnections` is
	* required because SSE and WebSocket sockets never end on their own.
	* @returns settlement after all sockets are released.
	*/
	async stop() {
		if (this.rebindTimer !== void 0) {
			clearTimeout(this.rebindTimer);
			this.rebindTimer = void 0;
		}
		const servers = this.servers;
		this.servers = [];
		this.upstream = void 0;
		if (servers.length === 0) return;
		await Promise.all(servers.map((server) => new Promise((resolve) => {
			server.close(() => {
				resolve();
			});
			server.closeAllConnections();
		})));
	}
	/**
	* Persist a settings change; a port change rebinds the listener.
	* @param patch - partial settings.
	* @returns the new status or a validation error.
	*/
	async configure(patch) {
		if (patch.enabled === true && this.state.auth === null) return {
			ok: false,
			error: "请先设置访问密码"
		};
		if (patch.hosts !== void 0) {
			if (patch.hosts.length === 0) return {
				ok: false,
				error: "至少选择一个监听地址"
			};
			if (patch.hosts.some((host) => host.trim().length === 0 || host.length > 64 || /[\s/]/.test(host))) return {
				ok: false,
				error: "监听地址不合法"
			};
		}
		if (patch.port !== void 0 && (!Number.isInteger(patch.port) || patch.port < 1 || patch.port > 65535)) return {
			ok: false,
			error: "端口必须是 1-65535 的整数"
		};
		if (patch.sessionDays !== void 0 && patch.sessionDays !== -1 && (!Number.isInteger(patch.sessionDays) || patch.sessionDays < 1 || patch.sessionDays > 365)) return {
			ok: false,
			error: "会话有效期必须是 -1（永久）或 1-365 天"
		};
		const rebind = patch.enabled !== void 0 && patch.enabled !== this.state.enabled || patch.port !== void 0 && patch.port !== this.state.port || patch.hosts !== void 0 && !sameHosts(patch.hosts, this.state.hosts);
		this.state = normalizeState({
			...this.state,
			...patch.enabled === void 0 ? {} : { enabled: patch.enabled },
			...patch.hosts === void 0 ? {} : { hosts: patch.hosts },
			...patch.port === void 0 ? {} : { port: patch.port },
			...patch.sessionDays === void 0 ? {} : { sessionDays: patch.sessionDays },
			...patch.publicUrl === void 0 ? {} : { publicUrl: patch.publicUrl }
		});
		try {
			writeState(this.state);
		} catch (error) {
			return {
				ok: false,
				error: `保存失败：${error instanceof Error ? error.message : String(error)}`
			};
		}
		if (rebind) this.scheduleRebind();
		return {
			ok: true,
			status: this.status()
		};
	}
	/**
	* Rebind after the current response is flushed. Closing the listener while
	* this very request is still writing would drop the answer the settings page
	* is waiting for, so the rebind is deferred one tick.
	*/
	scheduleRebind() {
		if (this.rebindTimer !== void 0) clearTimeout(this.rebindTimer);
		this.rebindTimer = setTimeout(() => {
			this.rebindTimer = void 0;
			this.start();
		}, 50);
	}
	/**
	* Set or replace the access password. Admission already happened at the
	* mount, so no previous password is required; every change rotates the
	* signing secret and the session version, so all previously issued sessions
	* stop verifying.
	* @param next - new password.
	* @returns success with the new status, or a user-facing error.
	*/
	async setPassword(next) {
		if (next.length < MIN_PASSWORD_LENGTH) return {
			ok: false,
			error: `密码至少 ${String(MIN_PASSWORD_LENGTH)} 位`
		};
		const auth = this.state.auth;
		const { salt, hash } = await hashPassword(next);
		this.state = {
			...this.state,
			auth: {
				salt,
				hash,
				secret: createSecret(),
				version: (auth?.version ?? 0) + 1
			}
		};
		try {
			writeState(this.state);
		} catch (error) {
			return {
				ok: false,
				error: `保存失败：${error instanceof Error ? error.message : String(error)}`
			};
		}
		return {
			ok: true,
			status: this.status()
		};
	}
	async handleRequest(request, response) {
		try {
			const url = new URL(request.url ?? "/", "http://remote.invalid");
			if (url.pathname.startsWith("/__remote/")) this.options.log(`route ${request.method ?? ""} ${url.pathname}${url.search}`);
			if (url.pathname === HEALTH_PATH) {
				this.json(response, 200, {
					ok: true,
					hasPassword: this.state.auth !== null
				});
				return;
			}
			if (url.pathname === "/dshyes/api" || url.pathname.startsWith(`/dshyes/api/`)) {
				// Loopback requests come from the DSH host's proxy (already authed
				// by DSH itself) — skip dshyes password auth for those.
				const isLoopback = request.socket?.remoteAddress === "127.0.0.1" || request.socket?.remoteAddress === "::1";
				if (!isLoopback && !this.authenticated(request)) {
					this.text(response, 401, "unauthorized");
					return;
				}
				await handleApi(this, request, response);
				return;
			}
			if (url.pathname === LOGIN_PATH) {
				await this.handleLogin(request, response, url);
				return;
			}
			if (url.pathname === LOGOUT_PATH) {
				await this.handleLogout(request, response);
				return;
			}
			if (!this.authenticated(request)) {
				this.options.log(`unauthorized ${request.method} ${url.pathname} cookie=${request.headers.cookie === void 0 ? "none" : "present"}`);
				this.redirect(response, `${LOGIN_PATH}?next=${encodeURIComponent(`${url.pathname}${url.search}`)}`);
				return;
			}
			const target = await holdResolveTarget(
				() => this.resolveTarget(),
				request,
				(message) => this.options.log(message),
			);
			if (target === void 0) {
				this.text(response, 503, "本地 DSH 尚未就绪");
				return;
			}
			forwardHttp(request, response, target);
		} catch (error) {
			this.options.log(`request failed: ${error instanceof Error ? error.message : String(error)}`);
			if (!response.headersSent) this.text(response, 500, "internal error");
			else response.destroy();
		}
	}
	async handleLogin(request, response, url) {
		const auth = this.state.auth;
		if (request.method === "GET") {
			if (auth === null) {
				this.html(response, 200, renderSetupPage());
				return;
			}
			this.html(response, 200, renderLoginPage({
				configured: true,
				next: safeNext(url.searchParams.get("next"))
			}));
			return;
		}
		if (request.method !== "POST") {
			this.text(response, 405, "method not allowed");
			return;
		}
		const client = request.socket.remoteAddress ?? "unknown";
		const wait = this.throttle.retryAfter(client);
		if (wait > 0) {
			this.html(response, 429, renderLoginPage({
				configured: auth !== null,
				error: `尝试过于频繁，请 ${String(wait)} 秒后再试`
			}));
			return;
		}
		if (auth === null) {
			// First-use setup: mint the password from the first remote connection.
			const setupForm = new URLSearchParams(await readForm(request));
			const newPassword = setupForm.get("password") ?? "";
			const confirm = setupForm.get("confirm") ?? "";
			const setupNext = safeNext(setupForm.get("next"));
			if (newPassword.length < MIN_PASSWORD_LENGTH) {
				this.html(response, 400, renderSetupPage(`密码至少 ${String(MIN_PASSWORD_LENGTH)} 位`));
				return;
			}
			if (newPassword !== confirm) {
				this.html(response, 400, renderSetupPage("两次输入的密码不一致"));
				return;
			}
			const material = await hashPassword(newPassword);
			const fresh = {
				...this.state,
				auth: {
					salt: material.salt,
					hash: material.hash,
					secret: createSecret(),
					version: 1
				}
			};
			writeState(fresh);
			this.state = fresh;
			this.throttle.clear(client);
			this.options.log(`password set by first connection ${client}`);
			response.writeHead(303, {
				location: setupNext ?? "./login",
				"cache-control": "no-store",
				"referrer-policy": "no-referrer"
			});
			response.end();
			return;
		}
		const form = new URLSearchParams(await readForm(request));
		const password = form.get("password") ?? "";
		const next = safeNext(form.get("next"));
		if (!await verifyPassword(password, auth.salt, auth.hash)) {
			this.throttle.recordFailure(client);
			this.options.log(`login rejected ${client} version=${String(auth.version)}`);
			this.html(response, 401, renderLoginPage({
				configured: true,
				error: "密码错误",
				next
			}));
			return;
		}
		this.throttle.clear(client);
		const days = this.state.sessionDays;
		const expiresAt = days === -1 ? Number.MAX_SAFE_INTEGER : Date.now() + days * 864e5;
		this.options.log(`login accepted ${client} version=${String(auth.version)} next=${next ?? "/"}`);
		const maxAge = days === -1 ? "31536000" : String(days * 86400);
		response.writeHead(303, {
			location: next ?? "/",
			"cache-control": "no-store",
			"referrer-policy": "no-referrer",
			"set-cookie": `${COOKIE_NAME}=${signSession(auth.secret, expiresAt, auth.version)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax`
		});
		response.end();
	}
	async handleLogout(request, response) {
		if (request.method !== "POST") {
			this.text(response, 405, "method not allowed");
			return;
		}
		response.writeHead(303, {
			location: LOGIN_PATH,
			"cache-control": "no-store",
			"set-cookie": `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`
		});
		response.end();
	}
	async handleUpgrade(request, socket, head) {
		if (!this.authenticated(request)) {
			socket.write("HTTP/1.1 401 Unauthorized\r\ncontent-length: 0\r\nconnection: close\r\n\r\n");
			socket.destroy();
			return;
		}
		let target;
		try {
			target = await this.resolveTarget();
		} catch (error) {
			this.options.log(`WS upgrade failed: ${error instanceof Error ? error.message : String(error)}`);
			target = void 0;
		}
		if (target === void 0) {
			socket.write("HTTP/1.1 503 Service Unavailable\r\ncontent-length: 0\r\nconnection: close\r\n\r\n");
			socket.destroy();
			return;
		}
		forwardUpgrade(request, socket, head, target, (message) => this.options.log(message));
	}
	authenticated(request) {
		const auth = this.state.auth;
		if (auth === null) return false;
		const raw = cookieValue(request.headers.cookie, COOKIE_NAME);
		if (raw === void 0) return false;
		const session = verifySession(raw, auth.secret, Date.now());
		return session !== void 0 && session.pv === auth.version;
	}
	/** Mint (or reuse) the DSH Host's own browser cookie for the current loopback port. */
	async resolveTarget() {
		const port = this.options.internalPort();
		if (port === void 0 || port <= 0) return void 0;
		const cached = this.upstream;
		if (cached !== void 0 && cached.port === port && Date.now() - cached.at < UPSTREAM_COOKIE_TTL_MS) return {
			port,
			cookie: cached.cookie
		};
		const response = await fetch(this.options.authenticatedUrl(port), { redirect: "manual" });
		const raw = (typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [])[0] ?? response.headers.get("set-cookie") ?? "";
		await response.body?.cancel().catch(() => void 0);
		const cookie = raw.split(";", 1)[0]?.trim() ?? "";
		if (cookie.length === 0) throw new Error("DSH Host did not return an authentication cookie");
		this.upstream = {
			port,
			cookie,
			at: Date.now()
		};
		return {
			port,
			cookie
		};
	}
	json(response, status, value) {
		const body = JSON.stringify(value);
		response.writeHead(status, {
			"content-type": "application/json; charset=utf-8",
			"content-length": Buffer.byteLength(body),
			"cache-control": "no-store"
		});
		response.end(body);
	}
	text(response, status, body) {
		response.writeHead(status, {
			"content-type": "text/plain; charset=utf-8",
			"content-length": Buffer.byteLength(body),
			"cache-control": "no-store"
		});
		response.end(body);
	}
	html(response, status, body) {
		response.writeHead(status, {
			"content-type": "text/html; charset=utf-8",
			"content-length": Buffer.byteLength(body),
			"cache-control": "no-store",
			"referrer-policy": "no-referrer"
		});
		response.end(body);
	}
	redirect(response, location) {
		response.writeHead(302, {
			location,
			"cache-control": "no-store"
		});
		response.end();
	}
};
// ../lib/types/index.js
/** Diagnostic sink: Host stdout is owned by Electron, so a file is the only observable channel. */
function log(message) {
	console.warn(`[dshyes] ${message}`);
	try {
		const home = process.env.DSH_HOME ?? join(homedir(), ".dsh");
		const dir = join(home, ".dshyes");
		mkdirSync(dir, { recursive: true });
		appendFileSync(join(dir, "dshyes.log"), `${(/* @__PURE__ */ new Date()).toISOString()} ${message}\n`);
	} catch {}
}
/**
* Start the listener and expose the loopback-only settings API.
* @param ctx - Host context carrying `webServer`.
*/
function apply(ctx) {
	log("apply entered");
	// DSH >= 0.3 removed connection.authenticatedUrl: the launch token moved
	// into host-authentication-token, which contributes the signed entry URL
	// through the `webserver/entry-url` event instead of an injectable service.
	// WebApp emits that event once per process at startup, so a plugin loaded
	// later (or hot-reloaded) would miss it; dshyes therefore also synthesizes
	// the emit once itself — the emit is synchronous, so the token provider's
	// listener populates `entries` before the call returns.
	let launchToken;
	const captureFromEntries = (entries) => {
		for (const entry of entries) {
			try {
				const token = new URL(entry.url).searchParams.get("token");
				if (typeof token === "string" && token !== "") {
					launchToken = token;
					log("captured DSH host launch token from entry URL");
					return true;
				}
			} catch {}
		}
		return false;
	};
	ctx.on("webserver/entry-url", (baseUrl, entries) => {
		// Entries are appended synchronously in listener order; scan once the
		// whole emit has run so this listener's own registration order cannot
		// matter.
		queueMicrotask(() => captureFromEntries(entries));
	});
	ctx.inject(["webServer"], (scoped) => {
		log("services resolved");
		if (launchToken === void 0) {
			try {
				const entries = [];
				ctx.emit(scoped.webServer, "webserver/entry-url", `http://127.0.0.1:${String(scoped.webServer.port)}/`, entries);
				captureFromEntries(entries);
			} catch (error) {
				log(`entry-url capture failed: ${String(error)}`);
			}
		}
		const server = new RemoteAccessServer({
			internalPort: () => scoped.webServer.port,
			authenticatedUrl: (port) => {
				if (launchToken === void 0) throw new Error("DSH host launch token is not ready yet; the Web entry has not advertised an authenticated URL");
				const url = new URL(`http://127.0.0.1:${String(port)}/`);
				url.searchParams.set("token", launchToken);
				return url.href;
			},
			log
		});
		server.start();
		scoped.effect(() => scoped.webServer.register({
			kind: "prefix",
			path: API_PREFIX,
			handler: (request, response) => {
				// Admission is enforced by the WebServer itself (auth defaults
				// to "required" since DSH 0.3); connection.requestRejection is
				// gone, so no in-handler check is needed.
				(async () => {
					await handleApi(server, request, response);
				})();
			}
		}), "dshyes: settings API");
		scoped.effect(() => () => {
			server.stop();
		}, "dshyes: listener");
	});
}
export { apply };
