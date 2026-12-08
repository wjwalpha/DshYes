/**
 * dshyes map tools settings — stored in the dshyes general settings file
 * (~/.dsh/.dshyes/dshyes-general.json) alongside the other general keys,
 * following the same flat-key pattern as the Home Assistant settings
 * (haEnabled / haBaseUrl / haToken → mapProvider / mapAmapKey / mapTimeoutMs).
 *
 * The amap key is never echoed by GET /dshyes/api/map/config (summary only:
 * `hasMapAmapKey`), and the general settings GET strips `mapAmapKey` so the
 * settings page never broadcasts it. It is written only through an explicit
 * POST body (map config route, or a general PUT that carries it).
 *
 * Ported from dsh-map-tools' lib/config.js + lib/config-file.js; the
 * schemastery Schema is replaced by plain constants + validation because
 * dshyes carries no schema dependency (its settings are flat JSON keys).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { GENERAL_SETTINGS_PATH, readGeneralSettings } from "../settings/index.js";

export const MAP_PROVIDER_AMAP = "amap";
export const MAP_PROVIDER_OSM = "osm";
export const MAP_DEFAULT_TIMEOUT_MS = 15000;
export const MAP_TIMEOUT_MIN_MS = 100;
export const MAP_TIMEOUT_MAX_MS = 600000;
/** Amap key application console — surfaced in the settings UI and error texts. */
export const AMAP_APPLY_URL = "https://console.amap.com/dev/key/app";
/** Provider rate limit for Amap; below the common 3 QPS cap to avoid 10021 quota errors. */
export const MAP_DEFAULT_MAX_QPS = 2;

/** Effective settings: file values win, everything else falls back to defaults. */
export function readMapSettings() {
  const general = readGeneralSettings();
  const timeout = Number(general.mapTimeoutMs);
  return {
    provider: general.mapProvider === MAP_PROVIDER_OSM ? MAP_PROVIDER_OSM : MAP_PROVIDER_AMAP,
    amapKey: typeof general.mapAmapKey === "string" ? general.mapAmapKey.trim() : "",
    timeoutMs:
      Number.isFinite(timeout) && timeout >= MAP_TIMEOUT_MIN_MS && timeout <= MAP_TIMEOUT_MAX_MS
        ? Math.round(timeout)
        : MAP_DEFAULT_TIMEOUT_MS,
    maxQps: MAP_DEFAULT_MAX_QPS,
    // Photon only speaks zh/en; keep the ported default.
    language: "zh",
  };
}

/** Summary safe to return to the browser: never contains the key itself. */
export function mapConfigSummary() {
  const s = readMapSettings();
  return {
    ok: true,
    mapProvider: s.provider,
    hasMapAmapKey: s.amapKey !== "",
    mapTimeoutMs: s.timeoutMs,
    configPath: GENERAL_SETTINGS_PATH,
  };
}

/**
 * Apply a whitelisted patch `{ provider?, amapKey?, timeoutMs? }` to the
 * general settings file. `amapKey === ""` deletes the key (explicit clear);
 * absent fields are left untouched. Throws on invalid input. Returns the
 * fresh summary.
 */
export function applyMapConfigPatch(patch) {
  if (patch === null || typeof patch !== "object" || Array.isArray(patch)) {
    throw new Error("config payload must be an object");
  }
  if (patch.provider !== undefined && patch.provider !== MAP_PROVIDER_AMAP && patch.provider !== MAP_PROVIDER_OSM) {
    throw new Error("provider must be 'amap' or 'osm'");
  }
  if (patch.amapKey !== undefined) {
    if (typeof patch.amapKey !== "string") throw new Error("amapKey must be a string");
  }
  if (patch.timeoutMs !== undefined) {
    const t = Number(patch.timeoutMs);
    if (!Number.isFinite(t) || t < MAP_TIMEOUT_MIN_MS || t > MAP_TIMEOUT_MAX_MS) {
      throw new Error(`timeoutMs must be an integer between ${MAP_TIMEOUT_MIN_MS} and ${MAP_TIMEOUT_MAX_MS}`);
    }
    patch.timeoutMs = Math.round(t);
  }
  const general = readGeneralSettings();
  if (patch.provider !== undefined) general.mapProvider = patch.provider;
  if (patch.amapKey !== undefined) {
    const key = patch.amapKey.trim();
    if (key === "") delete general.mapAmapKey;
    else general.mapAmapKey = key;
  }
  if (patch.timeoutMs !== undefined) general.mapTimeoutMs = patch.timeoutMs;
  const dir = dirname(GENERAL_SETTINGS_PATH);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(GENERAL_SETTINGS_PATH, JSON.stringify(general, null, 2));
  return mapConfigSummary();
}
