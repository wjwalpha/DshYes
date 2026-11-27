/**
 * Home Assistant integration — registers 14 ha_* tools + the tools/pre-execute
 * approval gate, and ties the WebSocket listener to this plugin's lifetime.
 *
 * Settings come from the general-settings file (~/.dsh/.dshyes/dshyes-general.json):
 *   haEnabled, haBaseUrl, haToken, haRequireApproval, haAllowedDomains
 */
import { HomeAssistantClient, HomeAssistantWsClient } from "./homeassistant.js";
import { registerTools } from "./tools.js";
import { readHaSettings } from "./config.js";

/** Tools that change (or can be abused to change) Home Assistant state. */
const SENSITIVE_TOOLS = new Set(["ha_call_service", "ha_render_template"]);

export function applyHa(ctx, config = readHaSettings()) {
  if (!config.enabled) return;

  const client = new HomeAssistantClient(config.baseUrl, "", config.timeoutMs, async () => config.token);

  const ws = new HomeAssistantWsClient(config.baseUrl, "", {
    enabled: config.wsEnabled,
    bufferSize: config.eventBufferSize,
  }, async () => config.token);

  ctx.effect(() => {
    void ws.start();
    return () => ws.dispose();
  }, "dshyes: ha websocket");

  registerTools(ctx, client, ws, config);

  // Approval + allowlist policy on the tools/pre-execute waterfall.
  ctx.on("tools/pre-execute", async (exec, next) => {
    if (!exec.name.startsWith("ha_")) return next();

    if (exec.name === "ha_call_service" && config.allowedDomains.length > 0) {
      const args = exec.arguments;
      const domain = typeof args?.domain === "string" ? args.domain : undefined;
      if (domain && !config.allowedDomains.includes(domain)) {
        return {
          kind: "deny",
          reason: `dshyes: service domain "${domain}" is not in allowedDomains (${config.allowedDomains.join(", ")}).`,
        };
      }
    }

    if (config.requireApproval && SENSITIVE_TOOLS.has(exec.name)) {
      return {
        kind: "ask",
        reason: `dshyes: "${exec.name}" changes Home Assistant state — approve to continue.`,
      };
    }

    return next();
  });
}
