import { existsSync, readFileSync } from "node:fs";
import { homedir, networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Marker comment so the injected block is greppable in served HTML. */
export const MARKER = "<!--dshyes-->";

/**
 * LAN IPv4 addresses (private ranges first), for the panel to advertise.
 */
export function lanAddresses() {
  const os = process.getBuiltinModule("os");
  const addrs = Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === "IPv4" && !i.internal)
    .map((i) => i.address);
  const rank = (ip) => {
    const p = ip.split(".").map(Number);
    if (p[0] === 192 && p[1] === 168) return 0;
    if (p[0] === 10) return 0;
    if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return 0;
    if (p[0] === 100 && p[1] >= 64 && p[1] <= 127) return 1;
    return 2;
  };
  return [...new Set(addrs)].sort((a, b) => rank(a) - rank(b));
}

/**
 * The one URL the panel should advertise.
 *
 * - Backend binds a concrete LAN IP (non-stock configuration): that IP on
 *   the backend port.
 * - Backend binds loopback (stock, the normal case): the dshyes entry
 *   — the only listener reachable off-machine — read from its state file
 *   (~/.dsh/.dshyes/dshyes.json: hosts 0.0.0.0 + port, password-gated).
 */
export function panelTarget(ctx) {
  let bound;
  try {
    const addr = ctx.webServer?.server?.address?.();
    bound = addr;
  } catch {
    return null;
  }
  if (!bound) return null;
  const parts = String(bound.address).split(".").map(Number);
  if (!(bound.address === "::1" || parts[0] === 127)) {
    return { host: bound.address, port: bound.port };
  }
  // loopback backend: advertise the dshyes entry.
  try {
    const statePath = join(
      process.env.DSH_HOME || join(homedir(), ".dsh"),
      ".dshyes",
      "dshyes.json",
    );
    if (!existsSync(statePath)) return null;
    const state = JSON.parse(readFileSync(statePath, "utf8"));
    if (!state?.enabled || !state?.port) return null;
    const host =
      Array.isArray(state.hosts) && state.hosts.includes("0.0.0.0")
        ? lanAddresses()[0]
        : state.hosts?.[0];
    if (!host) return null;
    return { host, port: state.port };
  } catch {
    return null;
  }
}

/**
 * Build the injected <head> block:
 *   <script> polyfill bootstrap (transport + randomUUID) </script>
 *   <script> vendored QR encoder (used by the settings page) </script>
 * `null` target yields an empty block (nothing injected).
 */
export function buildInjectedBlock(_target) {
  if (!_target) return "";
  const polyfill =
    "<script>(function(){var g=globalThis;" +
    "if(!g.__DSH_TRANSPORT__){g.__DSH_TRANSPORT__={" +
    "ownsHost:true,fetch:function(input,init){return g.fetch(input,init)}}}" +
    "var c=g.crypto;if(!c){try{c=g.crypto={}}catch(e){return}}" +
    "if(typeof c.randomUUID==='function')return;" +
    "c.randomUUID=function(){var b=new Uint8Array(16);c.getRandomValues(b);" +
    "b[6]=b[6]&15|64;b[8]=b[8]&63|128;var h='';" +
    "for(var i=0;i<16;i++){h+=b[i].toString(16).padStart(2,'0')}" +
    "return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)}})();</script>";

  const qrLib = readFileSync(join(__dirname, "..", "vendor", "qrcode.js"), "utf8");

  return `${MARKER}${polyfill}<script>${qrLib}</script>`;
}

/** Inject the block as the first child of <head> (runs before everything). */
export function injectBlock(html, _target) {
  const block = buildInjectedBlock(_target ?? null);
  if (!block) return html;
  const head = html.indexOf("<head>");
  if (head === -1) return html;
  return html.slice(0, head + 6) + block + html.slice(head + 6);
}

/** Read the remote listener port from the state file (port+1 = DSH host port). */
export function remotePortFromState() {
  try {
    const statePath = join(
      process.env.DSH_HOME || join(homedir(), ".dsh"),
      ".dshyes",
      "dshyes.json",
    );
    if (!existsSync(statePath)) return null;
    const state = JSON.parse(readFileSync(statePath, "utf8"));
    if (!state?.enabled || !state?.port) return null;
    return state.port;
  } catch {
    return null;
  }
}

/** Reverse-proxy /dshyes/api/* onto the DSH host on the remote port. */
export function createProxyHandler(remotePort) {
  return async (req, res) => {
    if (!remotePort) {
      res.writeHead(503, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "remote port not available" }));
      return;
    }
    try {
      const { readBody } = await import("../api/read-body.js");
      const body = await readBody(req);
      const upstream = await fetch(`http://127.0.0.1:${remotePort}${req.url}`, {
        method: req.method,
        headers: { ...req.headers, host: `127.0.0.1:${remotePort}` },
        body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
        redirect: "manual",
      });
      const respBody = await upstream.text();
      res.writeHead(upstream.status, Object.fromEntries(upstream.headers));
      res.end(respBody);
    } catch {
      if (!res.headersSent) {
        res.writeHead(502, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "bad gateway" }));
      } else {
        res.destroy();
      }
    }
  };
}
