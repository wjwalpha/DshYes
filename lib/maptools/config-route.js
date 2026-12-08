/**
 * GET/POST /dshyes/api/map/config — map tools settings route.
 *
 * GET  → non-secret summary (`hasMapAmapKey`, provider, timeout, configPath);
 *        the key itself is never echoed, so the settings input starts blank on
 *        every load and a blank left untouched is never written.
 * POST → apply a whitelisted `{provider, amapKey, timeoutMs}` patch to
 *        dshyes-general.json and rebuild the provider clients + tool
 *        instances so the save is live immediately ("工具已重建").
 *
 * Ported from dsh-map-tools' lib/config-route.js. Two deliberate deviations:
 *   - the loopback-only fence is dropped: dshyes exposes the Web GUI to phones
 *     through its password-gated remote entry, and every other dshyes route
 *     (general PUT, session delete) follows the same trust model;
 *   - the `?open=true` open-in-editor affordance is dropped: the settings file
 *     is shared with the rest of dshyes and is managed from the settings UI.
 */
import { readBody } from "../api/read-body.js";
import { applyMapConfigPatch, mapConfigSummary } from "./config.js";

const MAX_BODY = 64 * 1024;

export function createMapConfigHandler(reload) {
  return async (req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    try {
      if (req.method === "GET") {
        send(200, mapConfigSummary());
        return;
      }
      if (req.method !== "POST") {
        res.writeHead(405).end();
        return;
      }
      const raw = await readBody(req);
      if (raw.length > MAX_BODY) {
        send(413, { error: "config payload too large" });
        return;
      }
      const patch = JSON.parse(raw.toString("utf8"));
      const summary = applyMapConfigPatch({
        provider: patch.provider,
        amapKey: patch.amapKey,
        timeoutMs: typeof patch.timeoutMs === "number" ? patch.timeoutMs : undefined,
      });
      send(200, summary);
      // Rebuild the tool instances so the saved provider/key/timeout is live
      // immediately; a rebuild failure must not lose the saved config.
      try {
        reload?.();
      } catch (err) {
        console.error("[dshyes] map tools reload failed:", err);
      }
    } catch (err) {
      send(400, { error: String(err?.message ?? err) });
    }
  };
}
