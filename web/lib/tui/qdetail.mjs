/**
 * qdetail — question `detail` extraction helpers for QuestionCard.
 *
 * Host-originated questions (e.g. plan-mode review via interaction.ask) carry
 * a `detail` field: the full plan markdown under review. dsh-tui renders it
 * "between the question and the answer surface"; we do the same, capped so a
 * pathological plan can't blow up the terminal. The wire also allows a
 * localized detail shape ({ en: string, [locale]: string }) on approval
 * intents — pickLocalizedDetail handles both.
 *
 * Zero dependencies, pure functions — unit-testable without ink.
 */

/** Max detail lines rendered before collapsing with a "… +N 行" marker. */
export const DETAIL_MAX_LINES = 80;

/** Normalize a wire `detail` value (string | localized object | null) to a string. */
export function pickLocalizedDetail(detail) {
  if (detail == null) return "";
  if (typeof detail === "string") return detail;
  if (typeof detail === "object") {
    const zh = detail.zh;
    if (typeof zh === "string") return zh;
    const en = detail.en;
    if (typeof en === "string") return en;
    for (const v of Object.values(detail)) if (typeof v === "string") return v;
    return "";
  }
  return String(detail);
}

/** Split into lines, collapsing beyond `maxLines` with a "… +N 行" marker. */
export function capDetailLines(text, maxLines = DETAIL_MAX_LINES) {
  const lines = String(text ?? "").split("\n");
  if (lines.length <= maxLines) return lines;
  return [...lines.slice(0, maxLines), `… +${lines.length - maxLines} 行`];
}

/** Detail lines for one question item (empty array when no detail). */
export function questionDetailLines(q, maxLines = DETAIL_MAX_LINES) {
  if (!q || q.detail == null) return [];
  return capDetailLines(pickLocalizedDetail(q.detail), maxLines);
}

/** True when the question declares a plan-review presentation intent. */
export function isPlanReview(q) {
  return q?.intent?.kind === "plan-review";
}