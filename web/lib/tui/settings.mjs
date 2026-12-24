// dshyes-tui — persisted user settings (language / theme / pins / shortcuts).
// Stored as JSON in ~/.dsh/.dshyes/tui-settings.json (small, never secret).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";

export const SETTINGS_PATH = join(homedir(), ".dsh", ".dshyes", "tui-settings.json");

export const DEFAULTS = {
  language: "zh",
  theme: "whale-light",
  pinned: [],
  helpShown: false,
  whale: true,
};

export function loadSettings() {
  try {
    if (!existsSync(SETTINGS_PATH)) return { ...DEFAULTS };
    const data = JSON.parse(readFileSync(SETTINGS_PATH, "utf8"));
    return { ...DEFAULTS, ...(data || {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(partial) {
  try {
    const current = loadSettings();
    const next = { ...current, ...partial };
    mkdirSync(dirname(SETTINGS_PATH), { recursive: true });
    writeFileSync(SETTINGS_PATH, JSON.stringify(next, null, 2), "utf8");
    return next;
  } catch {
    return null;
  }
}

export function togglePin(id) {
  const s = loadSettings();
  const pinned = new Set(s.pinned || []);
  if (pinned.has(id)) pinned.delete(id); else pinned.add(id);
  const next = [...pinned];
  saveSettings({ pinned: next });
  return next;
}

export function getSettingsPath() { return SETTINGS_PATH; }
