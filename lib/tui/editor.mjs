// dshyes-tui — fullscreen external editor for the composer draft.
// Spawns $EDITOR/$VISUAL in an alternate screen; falls back to message.
import { spawn } from "node:child_process";
import { writeFileSync, readFileSync, unlinkSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TMP_FILE = join(tmpdir(), `dshyes-tui-draft-${process.pid}.md`);

export function openEditor(initialText, { editor } = {}) {
  return new Promise((resolve, reject) => {
    let carried;
    try {
      writeFileSync(TMP_FILE, initialText ?? "", "utf8");
    } catch (e) {
      return reject(new Error(`draft file: ${e.message}`));
    }
    const cmd = editor || process.env.VISUAL || process.env.EDITOR || "vi";
    // Spawn directly without shell — command is the user-provided editor;
    // do NOT interpolate args through a shell.
    const proc = spawn(cmd, [TMP_FILE], { stdio: "inherit" });
    proc.on("error", (e) => reject(new Error(`editor spawn: ${e.message}`)));
    proc.on("exit", (code) => {
      if (code !== 0) return reject(new Error(`editor exited with code ${code}`));
      try {
        carried = readFileSync(TMP_FILE, "utf8");
      } catch {
        return reject(new Error("draft file unreadable"));
      }
      try { unlinkSync(TMP_FILE); } catch { /* ignore */ }
      resolve(carried ?? "");
    });
  });
}

export function editorAvailable() {
  return !!(process.env.VISUAL || process.env.EDITOR || "vi");
}
