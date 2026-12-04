// Durable session events (session/follow frames + sessionEvents reconcile)
// carry a tool call's `arguments` as a JSON *string*. Parse it into an object
// so structured payloads (e.g. ask_user_question's `questions`) are usable;
// fall back to the raw string on parse failure or non-string input.
export function parseToolArguments(raw) {
  if (typeof raw !== "string") return raw;
  try { return JSON.parse(raw); } catch (_) { return raw; }
}