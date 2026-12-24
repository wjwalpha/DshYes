// Filesystem helpers for project-aware dsh-tui features:
//  - custom slash commands (.claude/commands/*.md)
//  - project docs detection (CLAUDE.md / AGENTS.md / .cursorrules)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const DOC_NAMES = ["CLAUDE.md", "AGENTS.md", ".cursorrules", "CLAUDE.local.md"];

/**
 * List project instruction docs present under `cwd` (top-level only).
 * @returns {Array<{name: string, path: string, bytes: number}>}
 */
export function findProjectDocs(cwd) {
  if (!cwd) return [];
  const out = [];
  for (const name of DOC_NAMES) {
    const p = path.join(cwd, name);
    try {
      const st = fs.statSync(p);
      if (st.isFile()) out.push({ name, path: p, bytes: st.size });
    } catch (_) { /* absent */ }
  }
  return out;
}

/**
 * Resolve a custom slash command to its expanded prompt text.
 * Looks in <cwd>/.claude/commands/<cmd>.md and ~/.claude/commands/<cmd>.md.
 * Supports $ARGUMENTS (raw arg string) and $1 (first arg token).
 * @returns {{text: string, path: string}|null}
 */
export function expandCustomCommand(cwd, cmd, arg) {
  if (!cmd) return null;
  if (!/^[\w.-]+$/.test(cmd)) return null; // no path traversal
  const candidates = [];
  if (cwd) candidates.push(path.join(cwd, ".claude", "commands", `${cmd}.md`));
  try {
    candidates.push(path.join(os.homedir(), ".claude", "commands", `${cmd}.md`));
  } catch (_) { /* no home */ }
  for (const p of candidates) {
    let body;
    try { body = fs.readFileSync(p, "utf8"); } catch (_) { continue; }
    const firstToken = (arg || "").trim().split(/\s+/)[0];
    const text = body.trim().replaceAll("$ARGUMENTS", arg || "").replaceAll("$1", firstToken);
    return { text, path: p };
  }
  return null;
}
