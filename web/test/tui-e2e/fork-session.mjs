// Fork/delete a session so the E2E TUI can attach without touching the original.
// Usage:
//   node test/tui-e2e/fork-session.mjs fork   <sessionId>   → prints JSON incl. new fork id
//   node test/tui-e2e/fork-session.mjs delete <sessionId>   → prints {"ok":true}
import { sessionFork, sessionDelete } from "../../lib/tui/client.mjs";

const mode = process.argv[2];
const sessionId = process.argv[3];
if (mode === "fork") {
  const r = await sessionFork({ sessionId });
  console.log(JSON.stringify(r));
} else if (mode === "delete") {
  const r = await sessionDelete({ sessionId });
  console.log(JSON.stringify(r));
} else {
  console.error("usage: fork-session.mjs <fork|delete> <sessionId>");
  process.exit(1);
}
