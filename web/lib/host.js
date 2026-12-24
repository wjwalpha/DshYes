/**
 * dshyes host half — LAN / multi-device access for the Web GUI.
 *
 * One self-contained bundle that provides:
 *
 * 1. A boot-critical browser polyfill: the DSH UI calls crypto.randomUUID()
 *    in RPC-id minting, message ids and draft attachments. That Web API only
 *    exists in secure contexts (HTTPS, or http://localhost / 127.0.0.1), so on
 *    a plain-HTTP origin it is undefined and every RPC throws — sessions and
 *    models never render. The bootstrap below declares the trusted-remote
 *    transport and fills crypto.randomUUID via crypto.getRandomValues
 *    (available in insecure contexts too).
 *
 * 2. A "LAN access" panel injected into the served index.html: a small fixed
 *    button that opens a dialog with the entry URL and a scannable QR code, so
 *    phones / other devices join the same Web GUI (and therefore the same
 *    persisted sessions) with one scan. Pure vanilla JS + a vendored
 *    single-file QR encoder; no client-runtime API, no build step.
 *
 * 3. dshyes's mobile API: provider settings, voice ASR, image generation,
 *    session rename/export/delete, file-content and the /dshyes/api/* proxy
 *    onto the loopback DSH host (lib/lan, lib/sessions, lib/provider-editor,
 *    lib/voice, lib/imggen, lib/settings, lib/api).
 *
 * The DSH host keeps its STOCK loopback bind; all off-machine traffic goes
 * through the vendored dshyes half (lib/remote/) — password-gated,
 * reverse-proxying onto 127.0.0.1. This half only injects the polyfill and
 * the QR panel.
 *
 * Plugin contract: { name, inject, apply }. The tap is registered on the
 * webServer service; `inject: ["webServer", "connection"]` keeps activation
 * ordered after the webserver row exists, so a cold boot can no longer
 * silently no-op.
 *
 * Removing this bundle restores the stock page exactly
 * (ctx.effect disposes the tap on row teardown).
 */

import { homedir } from "node:os";
import { join } from "node:path";

import { apply as archiveApply, inject as archiveHostInject } from "./archive/index.js";
import {
  injectBlock,
  panelTarget,
  remotePortFromState,
  createProxyHandler,
} from "./lan/index.js";
import { generalHandler, readGeneralSettings } from "./settings/index.js";
import { createSettingsHandler, createProbeModelHandler } from "./provider-editor/index.js";
import { createAsrSettingsHandler, createAsrModelsHandler, createAsrHandler } from "./voice/index.js";
import { createImgGenHandler } from "./imggen/index.js";
import {
  createFileContentHandler,
  createSessionRenameHandler,
  createSessionExportHandler,
  createSessionDeleteHandler,
} from "./sessions/index.js";
import { applyHa } from "./homeassistant/index.js";
import { applyMapTools } from "./maptools/index.js";
import { applyTmeet } from "./tmeet/index.js";
import { createRestartHandler, injectRestartScript, injectGenerationScript } from "./restart/index.js";
import { HOST_GENERATION } from "./restart/generation.js";

export const name = "dshyes";

export const inject = [...new Set(["webServer", "connection", "tools", "skills", ...archiveHostInject])];

// Module-level disposals — re-run guard pattern: each ctx.effect/inject
// disposes the previous registration before setting the new one.
let disposeSettings;
let disposeTap;
let disposeProxy;
let disposeImgGen;
let disposeAsrSettings;
let disposeAsrModels;
let disposeAsr;
let disposeProbeModel;
let disposeRestartTap;
let disposeRestartRoute;
let disposeGenTap;

function applyDshyes(ctx) {
  // Ensure ~/.npm-global/bin is on PATH for this process, so child-process
  // spawns (e.g. the plugin manager's `pnpm add`) resolve pnpm even when the
  // web process was started daemonized with a bare system PATH (PPID 1).
  const npmGlobalBin = join(homedir(), ".npm-global", "bin");
  if (process.env.PATH && !process.env.PATH.split(":").includes(npmGlobalBin)) {
    process.env.PATH = npmGlobalBin + ":" + process.env.PATH;
  }

  ctx.effect(
    () => {
      // Re-run guard: dispose the previous registrations first.
      if (disposeSettings) { try { disposeSettings(); } catch {} disposeSettings = void 0; }
      if (disposeTap) { try { disposeTap(); } catch {} disposeTap = void 0; }

      // Register settings API
      const settingsHandler = createSettingsHandler();
      disposeSettings = ctx.webServer.register({ kind: "prefix", path: "/dshyes/api/settings", handler: settingsHandler });

      // Register ASR settings API
      const asrSettingsHandler = createAsrSettingsHandler();
      disposeAsrSettings = ctx.webServer.register({ kind: "prefix", path: "/dshyes/api/asr-settings", handler: asrSettingsHandler });

      // Register ASR models API
      const asrModelsHandler = createAsrModelsHandler();
      disposeAsrModels = ctx.webServer.register({ kind: "prefix", path: "/dshyes/api/asr-models", handler: asrModelsHandler });

      // Register probe-model API
      const probeModelHandler = createProbeModelHandler();
      disposeProbeModel = ctx.webServer.register({ kind: "prefix", path: "/dshyes/api/probe-model", handler: probeModelHandler });

      // Register ASR transcription API
      const asrHandler = createAsrHandler();
      disposeAsr = ctx.webServer.register({ kind: "prefix", path: "/dshyes/api/asr", handler: asrHandler });

      // Register img-gen API
      const imgGenHandler = createImgGenHandler();
      disposeImgGen = ctx.webServer.register({ kind: "prefix", path: "/dshyes/api/img-gen", handler: imgGenHandler });

      // Register index tap
      disposeTap = ctx.webServer.tapIndex((html) => injectBlock(html, panelTarget(ctx)));

      // Restart-service client script (account-menu「重启服务」项). Separate
      // tap: the LAN panel's injectBlock no-ops without a panel target, and
      // the restart button must show on every served page, local and remote.
      disposeRestartTap = ctx.webServer.tapIndex((html) => injectRestartScript(html));

      // 代际自检脚本：页面记住加载自哪一代宿主，发现宿主重启/升级就
      // 自动刷新跟上，杜绝旧前端在服务端换代后踩脏状态。
      disposeGenTap = ctx.webServer.tapIndex((html) => injectGenerationScript(html));

      return () => {
        try { disposeSettings?.(); } catch {}
        disposeSettings = void 0;
        try { disposeImgGen?.(); } catch {}
        disposeImgGen = void 0;
        try { disposeAsrSettings?.(); } catch {}
        disposeAsrSettings = void 0;
        try { disposeAsrModels?.(); } catch {}
        disposeAsrModels = void 0;
        try { disposeAsr?.(); } catch {}
        disposeAsr = void 0;
        try { disposeProbeModel?.(); } catch {}
        disposeProbeModel = void 0;
        try { disposeTap?.(); } catch {}
        disposeTap = void 0;
        try { disposeRestartTap?.(); } catch {}
        disposeRestartTap = void 0;
        try { disposeGenTap?.(); } catch {}
        disposeGenTap = void 0;
      };
    },
    "dshyes: LAN access + trusted remote bootstrap + settings + img-gen API",
  );

  // Register /dshyes/api/* proxy on the DSH host.
  // Settings handler is registered in the ctx.effect above.
  ctx.inject(["webServer"], (wsCtx) => {
    // Re-run guard: dispose the previous proxy registration first.
    if (disposeProxy) { try { disposeProxy(); } catch {} disposeProxy = void 0; }
    const remotePort = remotePortFromState();

    // ── dshyes mobile API: general prefs (Enter-key mode, shared across devices) ──
    wsCtx.webServer.register({
      kind: "exact",
      path: "/dshyes/api/general",
      handler: generalHandler,
    });

    // ── 代际端点：页面自检脚本轮询它，发现宿主换代即自动刷新 ──
    wsCtx.webServer.register({
      kind: "exact",
      path: "/dshyes/api/host-generation",
      handler: (request, response) => {
        response.writeHead(200, { "content-type": "application/json" });
        response.end(JSON.stringify({ gen: HOST_GENERATION }));
      },
    });

    // ── dshyes mobile API: file-content (for file-share) ──
    wsCtx.webServer.register({
      kind: "exact",
      path: "/dshyes/api/file-content",
      handler: createFileContentHandler(),
    });

    // ── dshyes mobile API: session rename ──
    wsCtx.webServer.register({
      kind: "exact",
      path: "/dshyes/api/session/rename",
      handler: createSessionRenameHandler(),
    });

    // ── dshyes mobile API: session export ──
    wsCtx.webServer.register({
      kind: "exact",
      path: "/dshyes/api/session/export",
      handler: createSessionExportHandler(),
    });

    // ── dshyes mobile API: session delete ──
    wsCtx.webServer.register({
      kind: "exact",
      path: "/dshyes/api/session/delete",
      handler: createSessionDeleteHandler(),
    });

    // ── dshyes API: restart the dsh web service (GUI 重启按钮) ──
    if (disposeRestartRoute) { try { disposeRestartRoute(); } catch {} disposeRestartRoute = void 0; }
    disposeRestartRoute = wsCtx.webServer.register({
      kind: "exact",
      path: "/dshyes/api/restart",
      handler: createRestartHandler(),
    });

    // ── Proxy handler: forward other /dshyes/api/* to the DSH host ──
    disposeProxy = wsCtx.webServer.register({ kind: "prefix", path: "/dshyes/api", handler: createProxyHandler(remotePort) });

    return () => {
      try { disposeProxy?.(); } catch {}
      disposeProxy = void 0;
      try { disposeRestartRoute?.(); } catch {}
      disposeRestartRoute = void 0;
    };
  });
}

// ─── Archive-manager ported from @michengai/dsh-archive-manager ─────────────
// The archive plugin's server-side half (settings routes, workspace registry
// hook, host binding) is inlined into this bundle via lib/archive/. The remote
// client talks to it through DSH's built-in RPC system; the archive's own
// three HTTP endpoints (sidebar-entry / sidebar-favorite-star / open-in-explorer)
// are registered by its apply() call and disposed in the returned dispose.
export async function apply(ctx) {
  // dshyes's own registration (LAN panel, QR, proxy, mobile APIs) stays
  // synchronous; the archive half is async.
  applyDshyes(ctx);
  applyHa(ctx);
  applyMapTools(ctx);
  try {
    applyTmeet(ctx);
  } catch (err) {
    console.error("[dshyes] tmeet apply failed:", err);
  }
  let archiveDispose = null;
  try {
    if (readGeneralSettings().archiveWorkspaceEnabled !== false) archiveDispose = await archiveApply(ctx);
  } catch (err) {
    console.error("[dshyes] archive-manager apply failed:", err);
  }
  return async () => {
    try { if (typeof archiveDispose === "function") await archiveDispose(); } catch (e) {}
  };
}
