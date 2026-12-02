// dshyes-tui — desktop-style notification via OSC 0 (visible on many terminals)
// plus the classic bell. Best-effort only: never throws.
export function notify(title, _body) {
  try {
    // OSC 0 sets the terminal title; some terminals surface it as-is.
    process.stdout.write(`\x1b]0;${sanitize(title)}\x07`);
  } catch { /* ignore */ }
  try { process.stdout.write("\x07"); } catch { /* ignore */ }
}

function sanitize(s) {
  return String(s ?? "dshyes-tui").replace(/[\x00-\x1f\x07\\]/g, " ").slice(0, 80);
}
