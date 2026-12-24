/**
 * Post-turn reconciliation: collect durable events newer than a watermark,
 * paginating backwards through `session/events` until the window is covered.
 *
 * The old one-shot poll (`maxMessages: 30`) silently truncated long turns —
 * most turns run past two minutes and can commit hundreds of events, so
 * assistant messages the live stream never rendered stayed missing.
 *
 * Pagination contract (dsh-api-session-controller `paginate`/`history`):
 *   - request: { throughSeq?, beforeSeq?, maxMessages? }
 *   - throughSeq: inclusive log cut; omitted = latest observed cursor
 *   - beforeSeq: exclusive upper offset of an older page
 *   - response: { cursor, records, hasMore }; hasMore = older events remain
 *   - pages are contiguous slices [cut, end) of the event log (cut aligned to
 *     the message budget), so walking `beforeSeq = min(seq of previous page)`
 *     backwards collects every event exactly once, newest page first.
 */

/**
 * Collect records with `event.seq > afterSeq`, newest-first pages walked
 * backwards, returned chronologically and deduped by seq.
 *
 * @param fetchPage - async ({ throughSeq, beforeSeq, maxMessages }) =>
 *   { records, cursor, hasMore } (the session/events response shape).
 * @param opts.afterSeq    - watermark; only events with seq > afterSeq (default 0).
 * @param opts.maxMessages - message budget per page (default 200).
 * @param opts.maxPages    - safety cap on page requests (default 10).
 * @returns {Promise<Array>} records, chronological, deduped.
 */
export async function collectFreshEvents(fetchPage, opts = {}) {
  const afterSeq = Number.isSafeInteger(opts.afterSeq) ? opts.afterSeq : 0;
  const maxMessages = Number.isSafeInteger(opts.maxMessages) && opts.maxMessages > 0 ? opts.maxMessages : 200;
  const maxPages = Number.isSafeInteger(opts.maxPages) && opts.maxPages > 0 ? opts.maxPages : 10;
  const fresh = [];
  const seen = new Set();
  let beforeSeq;
  let throughSeq;
  for (let page = 0; page < maxPages; page++) {
    let res;
    try {
      res = await fetchPage({ throughSeq, beforeSeq, maxMessages });
    } catch (_) {
      break; // best-effort: keep whatever earlier pages gave us
    }
    // Pin the log cut after the first page so the window stays stable even
    // while the agent keeps committing events in the background.
    if (throughSeq === undefined && Number.isSafeInteger(res?.cursor)) throughSeq = res.cursor;
    const records = Array.isArray(res?.records) ? res.records : [];
    if (records.length === 0) break;
    let minSeq = Infinity;
    for (const rec of records) {
      const seq = rec?.event?.seq;
      if (!Number.isSafeInteger(seq)) continue;
      if (seq < minSeq) minSeq = seq;
      if (seq > afterSeq && !seen.has(seq)) {
        seen.add(seq);
        fresh.push(rec);
      }
    }
    if (!res?.hasMore) break; // reached the log start
    if (!Number.isFinite(minSeq) || minSeq <= afterSeq) break; // window covered
    beforeSeq = minSeq; // next page: strictly older events
  }
  fresh.sort((a, b) => (a?.event?.seq ?? 0) - (b?.event?.seq ?? 0));
  return fresh;
}