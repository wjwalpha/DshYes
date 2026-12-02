// dshyes-tui — notifications. Best-effort; never throws.
// Detects the terminal and picks the right mechanism:
//   Ghostty / WezTerm → OSC 777  ·  Kitty / Ghostty-with-OSC99 → OSC 99
//   iTerm2 / WezTerm / Warp → title prefix (OSC 0 + prefix)
//   Windows Terminal / Windows Console → PowerShell beep
//   everything else → bell
// Kind "success" / "info" / "warning" / "error" shapes the title prefix.
export function notify(title, body = "", kind = "info") {
  try {
    const term = detectTerminal();
    const prefix = kindPrefix(kind);
    const bellOnly = !term.capable;
    const safeTitle = sanitize(prefix + " " + title);
    const tag = sanitize(kind === "success" ? "✓" : kind === "error" ? "✗" : kind === "warning" ? "⚠" : "●");

    if (term.osc777) {
      // OSC 777: Notification title, body
      process.stdout.write(`\x1b]777;notify;${tag} ${safeTitle};${sanitize(body)}\x07`);
    } else if (term.osc99) {
      // OSC 99: iTerm2-style notification (Kitty/WezTerm also accepts)
      process.stdout.write(`\x1b]99;9;${sanitize(tag)};${safeTitle}\x07`);
    } else if (term.titlePrefix) {
      // iTerm2 / WezTerm / Warp: terminal title with prefix
      process.stdout.write(`\x1b]0;${tag} ${safeTitle}\x07`);
    }
    if (term.bell || bellOnly) {
      process.stdout.write("\x07");
    }
  } catch { /* ignore */ }
}

function kindPrefix(kind) {
  if (kind === "success") return "[done]";
  if (kind === "error") return "[error]";
  if (kind === "warning") return "[warn]";
  return "[info]";
}

function detectTerminal() {
  const env = process.env;
  const termProgram = (env.TERM_PROGRAM || env.TERM || "").toLowerCase();
  const isWindows = process.platform === "win32" || env.WT_SESSION != null || env.ConEmuANSI != null;
  if (isWindows) return { bell: true, osc777: false, osc99: false, titlePrefix: false };
  if (termProgram.includes("ghostty")) return { bell: true, osc777: true, osc99: false, titlePrefix: true };
  if (termProgram.includes("wezterm")) return { bell: true, osc777: true, osc99: false, titlePrefix: false };
  if (termProgram.includes("kitty")) return { bell: false, osc777: false, osc99: true, titlePrefix: false };
  if (termProgram.includes("iterm") || termProgram.includes("warp")) return { bell: true, osc777: false, osc99: false, titlePrefix: true };
  if (termProgram.includes("vscode") || termProgram.includes("code")) return { bell: true, osc777: false, osc99: false, titlePrefix: true };
  return { bell: true, osc777: false, osc99: false, titlePrefix: false };
}

function sanitize(s) {
  return String(s ?? "dshyes-tui").replace(/[\x00-\x1f\x07\\]/g, " ").slice(0, 90);
}
