/**
 * dshyes-tui — session-reference mention encoding/decoding.
 *
 * Client-side port of @deepseek-ai/dsh-session-reference's wire format
 * (lib/index.js), so @session mentions typed in the TUI are understood by
 * the gateway-side agent exactly like the ones the web GUI produces.
 *
 * Wire format:  @[<label>](dsh-session:<base64url(JSON.stringify(sessionId))>)
 * Bare form:    dsh-session:<base64url> (also accepted when parsing).
 *
 * Escaping in the label: backslash and ] are escaped with a backslash, so
 * arbitrary titles survive the markdown-ish mention syntax.
 */

const SESSION_REFERENCE_SCHEME = "dsh-session:";

/** Escape a mention label (backslash and ] get a backslash). */
export function escapeLabel(label) {
  return String(label).replace(/\\/g, "\\\\").replace(/\]/g, "\\]");
}

/** Encode a session id into its `dsh-session:` reference URI. */
export function encodeSessionReferenceUri(sessionId) {
  return (
    SESSION_REFERENCE_SCHEME +
    Buffer.from(JSON.stringify(sessionId), "utf8").toString("base64url")
  );
}

/** Decode a `dsh-session:` URI back to the session id. */
export function decodeSessionReferenceUri(uri) {
  if (typeof uri !== "string" || !uri.startsWith(SESSION_REFERENCE_SCHEME)) {
    throw new Error("SESSION_REFERENCE_INVALID_REFERENCE");
  }
  const b64 = uri.slice(SESSION_REFERENCE_SCHEME.length);
  if (!/^[A-Za-z0-9_-]+$/.test(b64)) throw new Error("SESSION_REFERENCE_INVALID_REFERENCE");
  let id;
  try {
    id = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
  } catch {
    throw new Error("SESSION_REFERENCE_INVALID_REFERENCE");
  }
  if (typeof id !== "string" || !id) throw new Error("SESSION_REFERENCE_INVALID_REFERENCE");
  return id;
}

/** Build the full mention string for a session reference. */
export function formatSessionReferenceMention({ sessionId, label } = {}) {
  return `@[${escapeLabel(label ?? sessionId)}](${encodeSessionReferenceUri(sessionId)})`;
}

const MENTION_RE = /@\[((?:\\.|[^\\\]])*)\]\((dsh-session:[^\s)]*)\)|(dsh-session:[A-Za-z0-9_-]+)/gu;

/**
 * Parse session references out of user text.
 *
 * Returns { text, references } where `text` has each mention replaced by
 * `@label` (bare URIs by `@<decoded id>`), and `references` is the ordered,
 * deduplicated list of { sessionId, label } actually found. Invalid or
 * malformed references are left verbatim in `text` and contribute nothing.
 */
export function parseSessionReferenceText(text) {
  const src = String(text ?? "");
  const references = [];
  const seen = new Set();
  let out = "";
  let last = 0;
  let m;
  MENTION_RE.lastIndex = 0;
  while ((m = MENTION_RE.exec(src)) !== null) {
    out += src.slice(last, m.index);
    last = m.index + m[0].length;
    if (m[3] !== undefined) {
      // Bare URI form.
      try {
        const sessionId = decodeSessionReferenceUri(m[3]);
        if (!seen.has(sessionId)) { seen.add(sessionId); references.push({ sessionId, label: sessionId }); }
        out += "@" + sessionId;
      } catch {
        out += m[3]; // leave invalid references untouched
      }
      continue;
    }
    try {
      const sessionId = decodeSessionReferenceUri(m[2]);
      const label = m[1].replace(/\\([\\\]])/g, "$1"); // unescape \\ and \]
      if (!seen.has(sessionId)) { seen.add(sessionId); references.push({ sessionId, label }); }
      out += "@" + label;
    } catch {
      out += m[0]; // leave invalid references untouched
    }
  }
  out += src.slice(last);
  return { text: out, references };
}