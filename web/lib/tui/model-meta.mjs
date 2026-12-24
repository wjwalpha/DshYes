// Per-model context window + pricing estimates for the ctx%/cost HUD.
//
// IMPORTANT: these are ESTIMATES, not billed figures. DSH's wire does not expose
// a context-window or cost field, so we match the model id against a small table
// of well-known families and fall back to `null` (→ the HUD shows "—") when the
// model is unknown. The cost label is always prefixed with "≈" to make clear it
// is an approximation, and /cost prints the same caveat.

// Each entry: ctxWindow (tokens), inPerM / outPerM (USD per 1,000,000 tokens).
// Keys are lower-cased substrings matched against the model id.
const TABLE = [
  // DeepSeek family
  { match: "deepseek", ctxWindow: 128_000, inPerM: 0.28, outPerM: 0.42 },
  { match: "ds-2",     ctxWindow: 128_000, inPerM: 0.28, outPerM: 0.42 },
  // Qwen / local harness models (no public price → cost 0, known ctx)
  { match: "qwen",     ctxWindow: 262_144, inPerM: 0,    outPerM: 0 },
  { match: "inkling",  ctxWindow: 262_144, inPerM: 0,    outPerM: 0 },
  { match: "swift",    ctxWindow: 262_144, inPerM: 0,    outPerM: 0 },
  // OpenAI
  { match: "gpt-4o",   ctxWindow: 128_000, inPerM: 2.5,  outPerM: 10.0 },
  { match: "gpt-4.1",  ctxWindow: 128_000, inPerM: 2.0,  outPerM: 8.0 },
  { match: "gpt-4",    ctxWindow: 128_000, inPerM: 30.0, outPerM: 60.0 },
  { match: "gpt-3.5",  ctxWindow: 128_000, inPerM: 0.5,  outPerM: 1.5 },
  { match: "o1",       ctxWindow: 200_000, inPerM: 15.0, outPerM: 60.0 },
  // Anthropic
  { match: "claude-sonnet", ctxWindow: 200_000, inPerM: 3.0,  outPerM: 15.0 },
  { match: "claude-opus",   ctxWindow: 200_000, inPerM: 15.0, outPerM: 75.0 },
  { match: "claude-haiku",  ctxWindow: 200_000, inPerM: 0.25, outPerM: 1.25 },
  { match: "claude",        ctxWindow: 200_000, inPerM: 3.0,  outPerM: 15.0 },
  // Google
  { match: "gemini-2", ctxWindow: 1_000_000, inPerM: 1.25, outPerM: 5.0 },
  { match: "gemini-1", ctxWindow: 1_000_000, inPerM: 0.15, outPerM: 0.7 },
  { match: "gemini",   ctxWindow: 1_000_000, inPerM: 0.15, outPerM: 0.7 },
  // xAI
  { match: "grok",     ctxWindow: 131_072, inPerM: 3.0, outPerM: 15.0 },
];

/**
 * Look up model metadata by id. Returns { ctxWindow, inPerM, outPerM } or null
 * when no family matches (caller then renders "—").
 * @param {string|null|undefined} modelId
 */
export function modelMeta(modelId) {
  if (!modelId || typeof modelId !== "string") return null;
  const id = modelId.toLowerCase();
  for (const row of TABLE) {
    if (id.includes(row.match)) return row;
  }
  return null;
}

/**
 * Compute context usage % + estimated cost from token counts.
 * @param {{ inTok?: number, outTok?: number }} tokens
 * @param {string|null} modelId
 * @returns {{ ctxPct: number|null, cost: number|null, ctxWindow: number|null }}
 *   ctxPct/cost are null when the model is unknown (HUD renders "—").
 */
export function computeUsage({ inTok = 0, outTok = 0 } = {}, modelId) {
  const meta = modelMeta(modelId);
  if (!meta) return { ctxPct: null, cost: null, ctxWindow: null };
  const ctxPct = meta.ctxWindow > 0 ? Math.min(999, Math.round((inTok / meta.ctxWindow) * 100)) : null;
  const cost = (inTok * meta.inPerM + outTok * meta.outPerM) / 1_000_000;
  return { ctxPct, cost, ctxWindow: meta.ctxWindow };
}

/** Format a cost in dollars: "$0.0042" → "$0.004" style (4 sig-ish). */
export function fmtCost(usd) {
  if (usd == null || !Number.isFinite(usd)) return null;
  if (usd === 0) return "$0";
  if (usd < 0.01) return "$" + usd.toFixed(4);
  if (usd < 1) return "$" + usd.toFixed(3);
  return "$" + usd.toFixed(2);
}
