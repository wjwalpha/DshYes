// Web-parity session visibility: mirror how the web GUI (dsh-better-sidebar)
// groups and lists sessions — side-thread subagent sessions (origin="subagent"
// with a "Side: " title) and sessions with no title at all are hidden from
// the session tree. The TUI picker/overlays use the same rule so the count
// matches the web view.
export function webVisibleSessions(sessions) {
  return (sessions || []).filter(s => {
    const title = (s?.projections?.values?.title || "").trim();
    if (!title) return false;
    if (s?.origin === "subagent" && title.startsWith("Side: ")) return false;
    return true;
  });
}

export function hiddenSessionCount(sessions) {
  return (sessions || []).length - webVisibleSessions(sessions).length;
}

export function sessionTitle(s) {
  return (s?.projections?.values?.title || "").trim() || s?.sessionId || "?";
}
