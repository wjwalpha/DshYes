/**
 * Home Assistant settings — stored in the dshyes general settings file
 * (~/.dsh/.dshyes/dshyes-general.json) alongside the other general keys.
 */
import { readGeneralSettings } from "../settings/index.js";

export const HA_DEFAULT_BASE_URL = "http://homeassistant.local:8123";
export const HA_EVENT_BUFFER_SIZE = 50;

export function readHaSettings() {
  const general = readGeneralSettings();
  const allowed = Array.isArray(general.haAllowedDomains)
    ? general.haAllowedDomains
        .map((d) => (typeof d === "string" ? d.trim() : ""))
        .filter(Boolean)
    : [];
  return {
    enabled: general.haEnabled === true,
    baseUrl: typeof general.haBaseUrl === "string" && general.haBaseUrl.trim()
      ? general.haBaseUrl.trim()
      : HA_DEFAULT_BASE_URL,
    token: typeof general.haToken === "string" ? general.haToken : "",
    requireApproval: general.haRequireApproval !== false,
    allowedDomains: allowed,
    timeoutMs: 15000,
    maxHistoryEvents: 200,
    wsEnabled: true,
    eventBufferSize: HA_EVENT_BUFFER_SIZE,
  };
}
