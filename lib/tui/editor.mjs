// dshyes-tui — fullscreen external editor for the composer draft.
// Spawns $EDITOR/$VISUAL in an alternate screen; falls back to message.
import { spawn } from "node:child_process";
import { writeFileSync, readFileSync, unlinkSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { getSettingsPath } from "./settings.mjs";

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

/** Open the settings JSON in the external editor. Returns the re-saved settings (or null on cancel). */
export async function openSettingsFile() {
  const settingsPath = getSettingsPath();
  ensureFile(settingsPath);
  return openEditorAt(settingsPath);
}

function ensureFile(path) {
  if (existsSync(path)) return;
  try {
    writeFileSync(path, JSON.stringify({ language: "zh", theme: "whale-cyan", pinned: [] }, null, 2), "utf8");
  } catch { /* leave it to openEditorAt */ }
}

function openEditorAt(path) {
  return new Promise((resolve, reject) => {
    const cmd = process.env.VISUAL || process.env.EDITOR || "vi";
    const proc = spawn(cmd, [path], { stdio: "inherit" });
    proc.on("error", (e) => reject(new Error(`editor spawn: ${e.message}`)));
    proc.on("exit", (code) => {
      if (code !== 0) return reject(new Error(`editor exited with code ${code}`));
      let carried = null;
      try { carried = readFileSync(path, "utf8"); } catch { return reject(new Error("settings file unreadable")); }
      try {
        const parsed = JSON.parse(carried);
        resolve(parsed);
      } catch {
        reject(new Error("settings file is not valid JSON — kept as-is"));
      }
    });
  });
}
