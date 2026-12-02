// dshyes-tui — @ mention: fuzzy-filter local files under the session cwd.
// Used by the composer to offer @file / @path completion.
import { readdirSync, statSync } from "node:fs";
import { join, relative, basename } from "node:path";

const SKIP = new Set(["node_modules", ".git", ".next", "dist", "build", ".cache", "coverage", ".turbo", ".DS_Store", "__pycache__"]);
const MAX_DEPTH = 4;
const MAX_FILES = 400;

export function listFiles(cwd, limit = MAX_FILES) {
  const out = [];
  const walk = (dir, depth) => {
    if (depth > MAX_DEPTH || out.length >= limit) return;
    let entries;
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (SKIP.has(e.name) || e.name.startsWith(".")) continue;
      const abs = join(dir, e.name);
      let st;
      try { st = statSync(abs); } catch { continue; }
      if (st.isDirectory()) { walk(abs, depth + 1); continue; }
      if (!st.isFile()) continue;
      try { out.push(relative(cwd, abs)); } catch { /* outside cwd — skip */ }
      if (out.length >= limit) return;
    }
  };
  walk(cwd, 0);
  out.sort((a, b) => a.split("/").length - b.split("/").length || a.length - b.length || a.localeCompare(b));
  return out;
}

/** Fuzzy subsequence match; returns score (lower = better) or -1 on no match. */
export function fuzzyScore(query, target) {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  if (q.length === 0) return 0;
  let qi = 0;
  let score = 0;
  let prev = -2;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      // boundary bonus
      const isBoundary = ti === 0 || t[ti - 1] === "/" || t[ti - 1] === "-" || t[ti - 1] === "_" || t[ti - 1] === ".";
      if (isBoundary) score -= 3;
      if (qi > 0 && t[ti - 1] === q[qi - 1]) score -= 2;
      score += 1;
      prev = ti;
      qi++;
    }
  }
  if (qi < q.length) return -1;
  // prefer shorter target, penalize gaps
  score += (t.length - q.length) * 0.3;
  if (prev === -1) return -1;
  if (t.startsWith(q)) score -= 5;
  return score;
}

export function findMentions(cwd, query, { limit = 8 } = {}) {
  if (!query) {
    // empty: return top-level/shallow files
    return listFiles(cwd, 30).slice(0, limit);
  }
  const scored = [];
  for (const f of listFiles(cwd, 120)) {
    const s = fuzzyScore(query, f);
    if (s >= 0) scored.push([s, f]);
  }
  scored.sort((a, b) => a[0] - b[0]);
  return scored.slice(0, limit).map(([, f]) => f);
}
