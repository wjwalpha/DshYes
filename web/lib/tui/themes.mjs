// dshyes-tui — named themes. Mutable in place so importers see live values.
import { BRAND, THEME as stylesTheme } from "./styles.mjs";

export const THEMES = {
  "whale-cyan": {
    accent: "#0891b2",
    accentDim: "#155e75",
    bg: "#0e1117",
    bgPanel: "#161b22",
    fg: "#e6edf3",
    fgDim: "#8b949e",
    fgMuted: "#6e7d8c",
    border: "#30363d",
    borderDim: "#21262d",
    userBg: "#0e2a3a",
    userFg: "#7dd3f0",
    assistantBg: "#11161c",
    assistantFg: "#c9d1d9",
    tool: "#d97706",
    error: "#f85149",
  },
  "whale-light": {
    accent: "#1e5fa8",
    accentDim: "#102a4a",
    bg: "#ffffff",
    bgPanel: "#f4f6f9",
    fg: "#0e1117",
    fgDim: "#566271",
    fgMuted: "#7d8a99",
    border: "#d4d8dc",
    borderDim: "#e8eaed",
    userBg: "#dde8f5",
    userFg: "#0e1117",
    assistantBg: "#f0f4f9",
    assistantFg: "#0e1117",
    tool: "#b45309",
    error: "#dc2626",
  },
  "mono": {
    accent: "#404040",
    accentDim: "#6b7280",
    bg: "#ffffff",
    bgPanel: "#f1f1f1",
    fg: "#111111",
    fgDim: "#4b5563",
    fgMuted: "#6b7280",
    border: "#d1d5db",
    borderDim: "#e5e7eb",
    userBg: "#e5e7eb",
    userFg: "#111111",
    assistantBg: "#f5f5f5",
    assistantFg: "#111111",
    tool: "#4b5563",
    error: "#b91c1c",
  },
  "dusk": {
    accent: "#a78bfa",
    accentDim: "#5b21b6",
    bg: "#1a1036",
    bgPanel: "#241640",
    fg: "#e6ddf7",
    fgDim: "#b8a6d8",
    fgMuted: "#8c7ca8",
    border: "#3b2a5c",
    borderDim: "#2a1d45",
    userBg: "#2e1f52",
    userFg: "#c4b5fd",
    assistantBg: "#241640",
    assistantFg: "#d9cce8",
    tool: "#f59e0b",
    error: "#f87171",
  },
};

export const THEME_NAMES = Object.keys(THEMES);

let current = { ...THEMES["whale-light"] };
let currentName = "whale-light";

export function setTheme(name) {
  const t = THEMES[name];
  if (!t) return null;
  current = { ...t };
  currentName = name;
  // Mutate the shared THEME object in styles.mjs in place so every
  // component sees the change on the next render without re-import.
  Object.assign(stylesTheme, current);
  return current;
}
export function getTheme() { return current; }
export function getThemeName() { return currentName; }
export function listThemes() { return THEME_NAMES.slice(); }

export { BRAND };
