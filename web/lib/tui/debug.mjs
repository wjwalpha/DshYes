// Temporary instrumentation for the ask_user_question answer path.
// Enabled with DSHYES_TUI_DEBUG=1; log location via DSHYES_TUI_DEBUG_LOG
// (default /tmp/tui-debug.log). Debugging must never break the TUI.
import fs from "node:fs";

const DBG = !!process.env.DSHYES_TUI_DEBUG;
const LOG = process.env.DSHYES_TUI_DEBUG_LOG || "/tmp/tui-debug.log";

export function dbg(...parts) {
  if (!DBG) return;
  try {
    const line = parts.map(p => {
      if (typeof p === "string") return p;
      try { return JSON.stringify(p); } catch (_) { return String(p); }
    }).join(" ");
    fs.appendFileSync(LOG, `[${new Date().toISOString()}] ${line}\n`);
  } catch (_) { /* never throw from debug */ }
}

export function initDebug() {
  if (!DBG) return;
  dbg("=== debug session start ===", { pid: process.pid, cwd: process.cwd() });
  process.on("unhandledRejection", (r) => {
    dbg("UNHANDLED_REJECTION", r instanceof Error ? `${r.message}\n${r.stack}` : String(r));
  });
  process.on("uncaughtException", (e) => {
    dbg("UNCAUGHT_EXCEPTION", `${e?.message}\n${e?.stack}`);
  });
}
