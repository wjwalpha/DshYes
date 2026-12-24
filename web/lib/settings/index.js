import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { readBody } from "../api/read-body.js";

export const GENERAL_SETTINGS_PATH = join(
  process.env.DSH_HOME || join(homedir(), ".dsh"),
  ".dshyes",
  "dshyes-general.json",
);

export function readGeneralSettings() {
  try {
    return JSON.parse(readFileSync(GENERAL_SETTINGS_PATH, "utf8"));
  } catch {
    return {};
  }
}

/**
 * GET/PUT /dshyes/api/general — tiny key/value prefs for browser-side behavior
 * (enterSends: Enter = send vs newline, plus the HA toggle/config). Stored
 * server-side so phone and desktop share one setting; PUT merges.
 */
export const generalHandler = async (req, res) => {
  try {
    if (req.method === "GET") {
      const settings = readGeneralSettings();
      // The map amap key is never echoed here: /dshyes/api/map/config exposes
      // only `hasMapAmapKey`. A PUT that round-trips this GET cannot clobber
      // the stored key either — Object.assign only overwrites keys present in
      // the body, and the sanitized GET never carries `mapAmapKey`.
      if (Object.hasOwn(settings, "mapAmapKey")) delete settings.mapAmapKey;
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, ...settings }));
    } else if (req.method === "PUT") {
      const data = JSON.parse((await readBody(req)).toString("utf8"));
      const merged = Object.assign(readGeneralSettings(), data);
      if (!existsSync(dirname(GENERAL_SETTINGS_PATH))) mkdirSync(dirname(GENERAL_SETTINGS_PATH), { recursive: true });
      writeFileSync(GENERAL_SETTINGS_PATH, JSON.stringify(merged, null, 2));
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, ...merged }));
    } else {
      res.writeHead(405, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "Method not allowed" }));
    }
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(err) }));
  }
};
