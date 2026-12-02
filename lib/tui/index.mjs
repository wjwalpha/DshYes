/**
 * dshyes-tui — minimal interactive TUI on top of the running dsh web.
 *
 * Connects via HTTP to 127.0.0.1:8999 (no WebSocket, no own host).
 * Reads the launch token from web.log on every invocation, exchanges it
 * for an API cookie, and dispatches slash commands + free-form prompts.
 */
import readline from "node:readline";
import {
  sessionList, sessionPrompt, sessionSelectModel, sessionRename,
  sessionEvents, fmtTokens, fmtTime, readToken, getCookie, WEB_BASE,
} from "./client.mjs";

const VERSION = "0.1.0";
const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
  gray: "\x1b[90m",
};
const dim = s => `${ANSI.dim}${s}${ANSI.reset}`;
const bold = s => `${ANSI.bold}${s}${ANSI.reset}`;

function line() { console.log("─".repeat(Math.min(process.stdout.columns || 80, 100))); }

function help() {
  console.log(`
${bold("dshyes-tui")}  本地 TUI — 走 dsh web 的 HTTP API，不启动自己的 host

${bold("斜线指令")}
  ${dim("/sessions")}           列出最近会话
  ${dim("/use <id>")}           切换当前会话（或用上面列表里的缩写）
  ${dim("/model")}              显示当前模型
  ${dim("/model <provider/model>")}  切换模型
  ${dim("/title <new title>")}  重命名当前会话
  ${dim("/clear")}              清屏
  ${dim("/help")}               显示本帮助
  ${dim("/quit")} / ${dim("/exit")}      退出

${bold("其他")}
  输入任意文本 → 发送给当前会话（排队模式），随后显示响应事件流。

${dim("连接")} ${WEB_BASE}`);
}

function statusLine(session, model) {
  const proj = session?.projections?.values || {};
  const title = proj.title || session?.sessionId || "(无会话)";
  const tok = proj.tokenUsage || {};
  const inTok = tok.uncachedInputTokens ?? tok.inputTokens ?? 0;
  const outTok = tok.outputTokens ?? 0;
  const cwd = proj.workingDirectory || session?.cwd || "";
  console.log(
    `${bold("dshyes-tui")} ${dim("·")} ${ANSI.cyan}${title}${ANSI.reset}` +
    (cwd ? ` ${dim("·")} ${dim(cwd)}` : ""),
  );
  if (model) {
    console.log(`${dim("    模型")} ${ANSI.green}${model.provider}/${model.model}${ANSI.reset}` +
      (model.reasoningEffort ? ` ${dim("·")} ${model.reasoningEffort}` : "") +
      ` ${dim("·")} ${dim("↑" + fmtTokens(inTok) + " ↓" + fmtTokens(outTok))}`);
  } else {
    console.log(`${dim("    模型")} (未知)`);
  }
  line();
}

async function refreshModel(session) {
  if (!session) return null;
  const proj = session.projections?.values || {};
  const sel = proj.modelSelection;
  if (sel) {
    const last = sel.lastUsed;
    if (last?.provider && last?.model) return { provider: last.provider, model: last.model, reasoningEffort: last.reasoningEffort };
  }
  const cur = sel?.next;
  if (cur?.provider && cur?.model) return { provider: cur.provider, model: cur.model, reasoningEffort: cur.reasoningEffort };
  return null;
}

export async function runTui({ session: initialSession } = {}) {
  // Initial connection
  let sessions;
  try {
    sessions = await sessionList();
  } catch (e) {
    console.error(`${ANSI.red}✗ 无法连接 dsh web：${e.message}${ANSI.reset}\n`);
    console.error("请确认 dshyes.service 已启动（dshyes status），web.log 中有启动 token。");
    process.exit(1);
  }
  if (!sessions.length) {
    console.error(`${ANSI.yellow}没有任何会话。请先在 web 界面新建一个。${ANSI.reset}`);
    process.exit(1);
  }

  // Pick session: prefer the most recently active
  sessions.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  let active = initialSession
    ? sessions.find((s) => s.sessionId === initialSession) || sessions.find((s) => s.sessionId.startsWith(initialSession))
    : sessions[0];
  if (!active) {
    console.error(`${ANSI.red}✗ 找不到会话: ${initialSession}${ANSI.reset}`);
    process.exit(1);
  }
  let model = await refreshModel(active);

  // Header
  console.clear();
  statusLine(active, model);
  console.log(dim(`  会话 ${active.sessionId.slice(0, 16)}…  上次活动 ${fmtTime(active.updatedAt)}`));
  console.log(dim(`  输入 /help 查看指令；/quit 退出。`));

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  rl.setPrompt(`${ANSI.cyan}›${ANSI.reset} `);
  rl.prompt();

  const ask = () => new Promise(resolve => rl.question("", resolve));

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const input = (await ask()).trim();
    if (!input) { rl.prompt(); continue; }

    // Slash commands
    if (input.startsWith("/")) {
      const [cmd, ...rest] = input.slice(1).split(/\s+/);
      const arg = rest.join(" ").trim();
      const c = cmd.toLowerCase();

      if (c === "quit" || c === "exit" || c === "q") {
        console.log(dim("再见。"));
        rl.close();
        process.exit(0);
      } else if (c === "help" || c === "h") {
        help();
      } else if (c === "clear") {
        console.clear();
        statusLine(active, model);
      } else if (c === "sessions") {
        console.log(bold("会话列表（按最近活动排序）"));
        for (let i = 0; i < Math.min(sessions.length, 20); i++) {
          const s = sessions[i];
          const p = s.projections?.values || {};
          const m = p.modelSelection?.lastUsed;
          const mark = s.sessionId === active.sessionId ? "→" : " ";
          console.log(`  ${mark} ${String(i + 1).padStart(2)}. ${m ? `${m.provider}/${m.model}` : "(未知模型)"}  ${dim(fmtTime(s.updatedAt))}  ${(p.title || s.sessionId).slice(0, 40)}`);
        }
        console.log(dim(`  输入 /use <编号> 切换`));
      } else if (c === "use") {
        // Accept either 1-based index or sessionId prefix
        const idx = parseInt(arg, 10);
        if (!isNaN(idx) && idx >= 1 && idx <= sessions.length) {
          active = sessions[idx - 1];
        } else {
          const match = sessions.find(s => s.sessionId.startsWith(arg) || s.sessionId.includes(arg));
          if (match) active = match;
          else { console.log(`${ANSI.red}✗ 未找到会话: ${arg}${ANSI.reset}`); rl.prompt(); continue; }
        }
        model = await refreshModel(active);
        console.clear();
        statusLine(active, model);
        console.log(dim(`  已切换到 ${active.sessionId.slice(0, 16)}…`));
      } else if (c === "model") {
        if (!arg) {
          if (model) console.log(`当前模型：${ANSI.green}${model.provider}/${model.model}${ANSI.reset}${model.reasoningEffort ? " · " + model.reasoningEffort : ""}`);
          else console.log("(当前模型未知)");
        } else {
          // Parse "provider/model"
          const [provider, modelName] = arg.split("/");
          if (!provider || !modelName) {
            console.log(`${ANSI.red}✗ 格式：/model <provider/model>${ANSI.reset}`);
            rl.prompt(); continue;
          }
          try {
            console.log(dim(`切换模型 ${provider}/${modelName}…`));
            await sessionSelectModel({ sessionId: active.sessionId, provider, model: modelName });
            model = { provider, model: modelName };
            console.log(`${ANSI.green}✓ 已切换到 ${provider}/${modelName}${ANSI.reset}`);
          } catch (e) {
            console.log(`${ANSI.red}✗ 切换失败：${e.message}${ANSI.reset}`);
          }
        }
      } else if (c === "title") {
        if (!arg) { console.log("用法：/title <新标题>"); rl.prompt(); continue; }
        try {
          await sessionRename({ sessionId: active.sessionId, title: arg });
          // Best-effort update local projection
          active.projections.values.title = arg;
          console.log(`${ANSI.green}✓ 已重命名为: ${arg}${ANSI.reset}`);
        } catch (e) {
          console.log(`${ANSI.red}✗ 重命名失败：${e.message}${ANSI.reset}`);
        }
      } else {
        console.log(`${ANSI.red}✗ 未知指令 /${c}${ANSI.reset}。输入 /help 查看。`);
      }
      rl.prompt();
      continue;
    }

    // Free-form input → prompt
    console.log(`\n${dim("用户:")} ${input}`);
    try {
      await sessionPrompt({ sessionId: active.sessionId, text: input, mode: "queue" });
      console.log(`${ANSI.green}✓ 已发送${ANSI.reset}（排队模式）`);
    } catch (e) {
      console.log(`${ANSI.red}✗ 发送失败：${e.message}${ANSI.reset}`);
      rl.prompt();
      continue;
    }

    // Stream recent events as the response arrives
    console.log(dim("— 响应流 —"));
    let cursor;
    try {
      const ev = await sessionEvents({ sessionId: active.sessionId, maxMessages: 30 });
      cursor = ev.cursor;
      for (const r of ev.records || []) {
        renderEvent(r);
      }
    } catch (e) {
      console.log(dim(`(无法读取事件: ${e.message})`));
    }
    console.log(dim("— 发送完毕 —"));
    // Refresh model/status after each turn
    try {
      const fresh = await sessionList();
      const updated = fresh.find(s => s.sessionId === active.sessionId);
      if (updated) { active = updated; model = await refreshModel(active); }
    } catch {}
    statusLine(active, model);
    rl.prompt();
  }
}

function renderEvent(record) {
  const ev = record?.event;
  if (!ev) return;
  const type = ev.type;
  if (type === "assistant/message" || type === "assistant/text" || type === "message/assistant") {
    const content = ev.data?.message?.content;
    if (Array.isArray(content)) {
      for (const c of content) {
        if (c?.type === "text" && c.text) console.log(`\n${ANSI.magenta}${stripAnsi(c.text)}${ANSI.reset}`);
        else if (c?.type === "reasoning" && c.text) console.log(dim(`  [推理] ${stripAnsi(c.text.slice(0, 200))}${c.text.length > 200 ? "…" : ""}`));
      }
    } else if (ev.data?.text) {
      console.log(`\n${ANSI.magenta}${stripAnsi(ev.data.text)}${ANSI.reset}`);
    }
  } else if (type === "user/message" || type === "message/user") {
    // Skip user echo — already printed at input
  } else if (type === "tool/call") {
    const name = ev.data?.name || "?";
    const callId = ev.data?.callId || "";
    console.log(`${ANSI.yellow}  🔧 ${name}${callId ? " (" + callId.slice(0, 8) + ")" : ""}${ANSI.reset}`);
  } else if (type === "tool/result") {
    const callId = ev.data?.callId || "";
    console.log(dim(`  ← ${callId.slice(0, 12)} ${JSON.stringify(ev.data?.result ?? ev.data).slice(0, 120)}`));
  } else if (type === "turn/start" || type === "turn/end") {
    console.log(dim(`  ${type}`));
  } else if (type === "error") {
    console.log(`${ANSI.red}✗ ${ev.data?.message ?? JSON.stringify(ev.data).slice(0, 200)}${ANSI.reset}`);
  }
}

function stripAnsi(s) { return s.replace(/\x1b\[[0-9;]*m/g, ""); }

if (import.meta.url === `file://${process.argv[1]}`) {
  runTui().catch((e) => { console.error(e); process.exit(1); });
}
