import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { render, Box, Text, useInput } from "ink";
import { execFile } from "node:child_process";
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import { Whale } from "./components/Whale.mjs";
import { historyFromRecords } from "./history.mjs";
import { webVisibleSessions } from "./sessions.mjs";
import { MessagesList, estimateLines } from "./components/MessagesList.mjs";
import { StatusLine } from "./components/StatusLine.mjs";
import { PromptInput } from "./components/PromptInput.mjs";
import { SessionsList } from "./components/SessionsList.mjs";
import { SidePanel } from "./components/SidePanel.mjs";
import { HistorySearch } from "./components/HistorySearch.mjs";
import { Launchpad } from "./components/Launchpad.mjs";
import { AgentView } from "./components/AgentView.mjs";
import { SetupWizard } from "./components/SetupWizard.mjs";
import { QuestionCard } from "./components/QuestionCard.mjs";
import { TodoPanel } from "./components/TodoPanel.mjs";
import { DetailsOverlay } from "./components/DetailsOverlay.mjs";
import { parseToolArguments } from "./tool-args.mjs";
import { collectFreshEvents } from "./reconcile.mjs";
import { THEME, BRAND } from "./styles.mjs";
import { loadSettings, saveSettings, togglePin as togglePinPersist } from "./settings.mjs";
import { setLang, getLang } from "./i18n.mjs";
import { setTheme, getTheme, getThemeName, listThemes } from "./themes.mjs";
import { notify } from "./notify.mjs";
import { openEditor, openSettingsFile } from "./editor.mjs";
import {
  readToken, getCookie, call, sessionList, sessionPrompt, sessionEvents, sessionFollow,
  sessionSelectModel, sessionRename, sessionCancel, sessionFork, sessionDelete, sessionExport, fmtTokens,
  sessionState, answerQuestion, eventsStream, answerRemoteEvent,
  getSharedCookie, resetSharedCookie,
  commandsExecute, sessionReferenceCandidates,
  modelCatalog, skillsList,
} from "./client.mjs";
import { findProjectDocs, expandCustomCommand } from "./project-files.mjs";
import { parseSessionReferenceText, formatSessionReferenceMention } from "./sessionref.mjs";
import { parseSkillCommand, renderSkillInvocation } from "./skillcmd.mjs";
import { ModelOverlay } from "./components/ModelOverlay.mjs";
import { computeUsage, fmtCost } from "./model-meta.mjs";
import { dbg, initDebug } from "./debug.mjs";

initDebug();

const MAX_MESSAGES = 200;
const HISTORY_PATH = join(homedir(), ".dsh", ".dshyes", "tui-history.json");
const EXPORTS_DIR = join(homedir(), ".dsh", ".dshyes", "exports");

// Built-in slash commands — anything not in this set may resolve to a
// .claude/commands/<cmd>.md custom command (dsh-tui parity).
const KNOWN_SLASH = new Set([
  "whale", "bubble", "quit", "exit", "q", "clear", "help", "h", "sessions",
  "resume", "home", "use", "switch", "status", "model", "lang", "theme",
  "settings", "config", "title", "new", "fork", "export", "delete", "destroy",
  "cost", "token", "redraw", "clear-screen", "about", "pin", "unpin", "pinned",
  "setup", "agentview", "launchpad", "welcome", "vim", "compact", "details",
]);

const INITIAL_SETTINGS = loadSettings();
setLang(INITIAL_SETTINGS.language || "zh");
setTheme(INITIAL_SETTINGS.theme || "whale-light");

function fmtTime(ms) {
  if (!ms) return "?";
  const d = new Date(ms);
  const diff = Date.now() - d.getTime();
  if (diff < 60_000) return `${Math.floor(diff / 1000)}s前`;
  if (diff < 3600_000) return `${Math.floor(diff / 60_000)}m前`;
  if (diff < 86400_000) return `${Math.floor(diff / 3600_000)}h前`;
  return d.toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" });
}

function getBranch(cwd) {
  return new Promise((resolve) => {
    if (!cwd) return resolve(null);
    execFile("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd }, (err, stdout) => {
      if (err) return resolve(null);
      const b = String(stdout || "").trim();
      resolve(b === "HEAD" ? "(detached)" : (b || null));
    });
  });
}

async function refreshModel(session) {
  if (!session) return null;
  const proj = session.projections?.values || {};
  const sel = proj.modelSelection;
  if (sel?.lastUsed?.provider && sel?.lastUsed?.model) return sel.lastUsed;
  if (sel?.next?.provider && sel?.next?.model) return sel.next;
  return null;
}

function statusLine(session) {
  const proj = session?.projections?.values || {};
  const m = proj.modelSelection?.lastUsed;
  const tok = proj.tokenUsage || {};
  const inTok = tok.uncachedInputTokens ?? tok.inputTokens ?? 0;
  const outTok = tok.outputTokens ?? 0;
  const { ctxPct, cost } = computeUsage({ inTok, outTok }, m);
  return {
    title: proj.title || session?.sessionId || "(no session)",
    model: m,
    inTok,
    outTok,
    ctxPct,
    cost,
    cwd: proj.workingDirectory || null,
    branch: null,
    updatedAt: session?.updatedAt,
  };
}

function fmtHelpLines() {
  return [
    "斜线指令",
    "  /sessions /resume /home   浏览历史对话（含 ★ 星标）",
    "  /use <编号|前缀>           直接切换到指定对话",
    "  /status                   显示当前对话状态",
    "  /model [provider/model]   切换模型（无参数打开键盘选择器）",
    "  /lang [zh|en]             显示/切换语言",
    "  /theme [name]             显示/切换主题",
    "  /title <标题>             重命名当前对话",
    "  /fork                     把当前会话分岔到新会话",
    "  /export                   把当前会话导出为 JSONL 文件",
    "  /delete                   删除当前会话（需确认）",
    "  /pin [编号|前缀]          切换星标（默认当前会话）",
    "  /pinned                   列出星标会话",
    "  /setup                    进入配置向导",
    "  /agentview                实时事件流（Esc 关闭）",
    "  /compact                  压缩上下文（需网关挂载压缩服务）",
    "  /details                  转录显示细节（工具卡片/推理内容）",
    "  /skill:<名称> [说明]      手动载入技能到对话",
    "  /launchpad /welcome       启动台",
    "  Launchpad: 1-6 功能 · ↑↓ 选会话 · Enter 切换",
    "  /cost                     估算 token 用量",
    "  /redraw                   重绘画布",
    "  /whale                      切换 Whale 动画",
    "  /clear                    清空对话框",
    "  /help                     显示本帮助",
    "  /quit /exit /q            退出",
    "",
    "快捷键",
    "  Ctrl+B           打开/关闭侧栏",
    "  Ctrl+R           历史搜索",
    "  Ctrl+E           外部编辑器（新窗口）",
    "  Ctrl+O           工具卡片 折叠/展开/隐藏 循环",
    "  Ctrl+Shift+E      完整编辑器（同上）",
    "  Ctrl+L           重绘画布",
    "  Esc              分层关闭",
    "  Tab              补全当前输入",
    "  ↑/↓              历史回溯 / 光标移动",
    "  PageUp / PageDown  翻阅历史消息",
    "  Shift+Enter / Option+Enter  换行",
  ];
}

function readHistory() {
  try {
    if (!existsSync(HISTORY_PATH)) return [];
    const data = JSON.parse(readFileSync(HISTORY_PATH, "utf8"));
    return Array.isArray(data) ? data.slice(-200) : [];
  } catch { return []; }
}

function writeHistory(entries) {
  try {
    mkdirSync(dirname(HISTORY_PATH), { recursive: true });
    writeFileSync(HISTORY_PATH, JSON.stringify(entries.slice(-200), null, 2), "utf8");
  } catch { /* ignore */ }
}

// ─────────────────────────────────────────────────────────────────────────
// Memoized header — re-renders only when props actually change. The Whale
// inside it is also memoized, so parent re-renders (messages, suggestions,
// typing) never touch the header subtree; the only whale re-renders come
// from its own internal state machine.
// ─────────────────────────────────────────────────────────────────────────
function HeaderBox({ whaleOn, busy, streaming, overlay, headerCwd, headerBranch, headerModel, headerTitle, lang, theme, vimMode }) {
  return React.createElement(
    Box,
    { flexDirection: "row", justifyContent: "space-between", borderBottomStyle: "single", borderBottomColor: THEME.border, paddingX: 1, marginBottom: 1 },
    React.createElement(Whale, { width: 40, animated: whaleOn && !busy && !streaming && overlay === null, working: busy || streaming }),
    React.createElement(
      Box,
      { flexDirection: "column", justifyContent: "center", paddingLeft: 2 },
      React.createElement(Text, { color: THEME.accent, bold: true }, "● dshyes-tui"),
      React.createElement(Text, { color: THEME.fgMuted }, headerCwd + (headerBranch ? ` (${headerBranch})` : "")),
      React.createElement(Text, { color: THEME.fg }, headerTitle),
      React.createElement(Text, { color: THEME.fgDim }, `${headerModel}  ·  ${lang}  ·  ${theme}  ·  ${vimMode === "normal" ? "NORMAL" : "INSERT"}`),
    ),
  );
}
const MemoizedHeaderBox = React.memo(HeaderBox);

export function App({ sessionId: initialSessionId, onExit, clearScreen }) {
  const [sessions, setSessions] = useState([]);
  const [hiddenCount, setHiddenCount] = useState(0);
  const [sessionId, setSessionId] = useState(initialSessionId || null);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [queueItems, setQueueItems] = useState([]);
  // ask_user_question state
  const [pendingQuestion, setPendingQuestion] = useState(null); // {callId, questions, sessionId}
  const [questionAnswers, setQuestionAnswers] = useState({});   // {[qid]: {selected:[], custom?}}
  const [questionSelIdx, setQuestionSelIdx] = useState(0);
  const [questionActiveId, setQuestionActiveId] = useState(null);
  const [questionAnswered, setQuestionAnswered] = useState(false);
  // null | 'sessions' | 'launchpad' | 'setup' | 'agentview'
  // Start on the launchpad so recent sessions are visible on entry.
  const [overlay, setOverlay] = useState("launchpad");
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);
  const [sidePanel, setSidePanel] = useState(false);
  const [status, setStatus] = useState(null);
  const [model, setModel] = useState(null);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState(() => readHistory());
  const [historyIndex, setHistoryIndex] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(false);
  // Triggers a plain re-render so ink repaints after a screen clear. The
  // header is NOT keyed by this — remounting it would replay the whale intro.
  const [redrawNonce, setRedrawNonce] = useState(0);
  void redrawNonce;
  const [lang, setLangState] = useState(getLang());
  const [theme, setThemeState] = useState(getThemeName());
  const [pinned, setPinned] = useState(() => INITIAL_SETTINGS.pinned || []);
  const [vimMode, setVimMode] = useState("insert");
  const [whaleOn, setWhaleOn] = useState(() => INITIAL_SETTINGS.whale !== false);
  const [scrollOffset, setScrollOffset] = useState(0);
  // Plan strip (todo/write events) + transcript visibility (/details + Ctrl+O).
  const [todos, setTodos] = useState([]);
  const [toolVisibility, setToolVisibility] = useState("collapsed");
  const [showReasoning, setShowReasoning] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);
  // Keyboard model picker (/model with no argument — dsh-tui parity).
  const [modelOverlayOpen, setModelOverlayOpen] = useState(false);
  const [catalog, setCatalog] = useState(null);

  // Launch: first thing — clear the screen, then repaint (Ctrl+L semantics).
  useEffect(() => {
    clearScreen?.();
    setRedrawNonce(n => n + 1);
  }, [clearScreen]);

  const messagesRef = useRef([]);
  const cursorRef = useRef(0);
  const cookieRef = useRef(null);
  const busyRef = useRef(false);
  const editorBusyRef = useRef(false);
  // Cancellation: submitPrompt registers a resolver here; Esc/Ctrl+C while
  // running calls it to exit the turn-end await early.
  const cancelRef = useRef(null);
  // Idle Ctrl+C double-press guard (dsh-tui semantics): first press warns,
  // a second within 800ms exits.
  const exitPressRef = useRef(0);
  // Mirror of pendingQuestion state for use inside handleEvent closures.
  const pendingQuestionRef = useRef(null);
  useEffect(() => { pendingQuestionRef.current = pendingQuestion; }, [pendingQuestion]);

  // --- $events waterfall stream: answers OPEN ask_user_question requests ---
  // The gateway forwards question waterfalls only to peers connected with
  // interactions=answer; unanswered frames are re-delivered on (re)connect.
  const eventsRef = useRef(null);
  const eventsClientIdRef = useRef(null);
  const questionEventIdsRef = useRef(new Map()); // callId → waterfall eventId
  const questionFrameBufRef = useRef([]);        // frames not yet matched to a card

  const handleEventsFrame = useCallback((frame) => {
    if (!frame) return;
    if (frame.type === "cancel") {
      // Resolved elsewhere (answered in web GUI / timed out / aborted): drop
      // the association. The durable tool/result via session/follow clears
      // the card itself.
      dbg("events: cancel frame", { eventId: frame.eventId });
      for (const [callId, eid] of questionEventIdsRef.current) {
        if (eid === frame.eventId) questionEventIdsRef.current.delete(callId);
      }
      questionFrameBufRef.current = questionFrameBufRef.current.filter(f => f.eventId !== frame.eventId);
      return;
    }
    if (frame.type !== "waterfall" || frame.event !== "user-questions/request") {
      if (frame.type !== "emit") dbg("events: frame ignored", { type: frame.type, event: frame.event });
      return;
    }
    const eventId = frame.eventId;
    if (!eventId) return;
    const callId = frame.request?.wait?.callId;
    dbg("events: waterfall frame", { eventId, agentId: frame.agentId ?? null, timedCallId: callId ?? null, hasPendingCard: !!pendingQuestionRef.current, bufLen: questionFrameBufRef.current.length });
    if (callId) {
      questionEventIdsRef.current.set(callId, eventId);
      dbg("events: correlated by timed callId", { callId, eventId });
      return;
    }
    // Untimed (blocking) requests carry no callId — correlate with the card
    // created by the durable tool/call event, or buffer until it arrives.
    const pq = pendingQuestionRef.current;
    if (pq && frame.agentId === pq.sessionId) {
      questionEventIdsRef.current.set(pq.callId, eventId);
      dbg("events: correlated to pending card", { callId: pq.callId, eventId });
      return;
    }
    // Host-originated asks (e.g. plan-mode review via interaction.ask) never
    // log an ask_user_question tool/call event — the waterfall frame is the
    // only carrier of the questions. Build the card straight from the frame.
    const frameQuestions = frame.request?.questions;
    if (Array.isArray(frameQuestions) && frameQuestions.length > 0) {
      const synthCallId = `frame:${eventId}`;
      const card = { callId: synthCallId, questions: frameQuestions, sessionId: frame.agentId || sessionId };
      pendingQuestionRef.current = card;
      setPendingQuestion(card);
      setQuestionAnswers({});
      setQuestionAnswered(false);
      setQuestionActiveId(frameQuestions[0]?.id || null);
      setQuestionSelIdx(0);
      questionEventIdsRef.current.set(synthCallId, eventId);
      dbg("question: card created (waterfall frame)", { eventId, nQuestions: frameQuestions.length, agentId: frame.agentId ?? null });
      pushMessage({ role: "question", text: `❓ ${frameQuestions.length} 个问题`, callId: synthCallId, status: "pending" });
      return;
    }
    questionFrameBufRef.current.push({ eventId, agentId: frame.agentId });
    if (questionFrameBufRef.current.length > 10) questionFrameBufRef.current.shift();
    dbg("events: buffered (no card match yet)", { eventId, agentId: frame.agentId ?? null, pqSession: pq?.sessionId ?? null });
  }, []);

  useEffect(() => {
    let disposed = false;
    let retryTimer = null;
    let attempts = 0;
    const start = async () => {
      if (disposed) return;
      try {
        // The $events websocket claims this peer (ownsSocket). A peer that
        // previously held the $events socket is disposed server-side when
        // the socket closes, so always mint a fresh one via the shared
        // memo — every HTTP call must ride the same peer (gateway validates
        // $events/result with client.peer !== peer).
        resetSharedCookie();
        const cookie = await getSharedCookie();
        if (disposed) return;
        cookieRef.current = cookie;
        dbg("events: cookie acquired (interactions=answer)");
        const stream = eventsStream({
          cookie,
          onFrame: handleEventsFrame,
          onError: scheduleRetry,
          onClose: scheduleRetry,
        });
        eventsRef.current = stream;
        const clientId = await stream.ready;
        if (disposed) { stream.close(); return; }
        eventsClientIdRef.current = clientId;
        attempts = 0;
        dbg("events: stream READY", { clientId });
      } catch (_) {
        eventsRef.current = null;
        dbg("events: start FAILED", { err: _.message });
        scheduleRetry();
      }
    };
    const scheduleRetry = () => {
      if (disposed || retryTimer) return;
      if (attempts === 10) {
        // Question cards ride on this stream. Dying silently here would
        // leave the agent blocked on an ask_user_question nobody can
        // answer — back off to 30s, keep retrying, and warn once.
        dbg("events: retry budget exhausted (10); slowing to 30s");
        resetSharedCookie();
        cookieRef.current = null;
        pushMessage({ role: "system", text: "⚠️ $events 流断开已超 30 秒，提问卡片可能收不到；正在自动重连…" });
      }
      const delay = attempts >= 10 ? 30000 : 3000;
      attempts += 1;
      dbg("events: retry scheduled", { attempt: attempts, delay });
      retryTimer = setTimeout(() => { retryTimer = null; start(); }, delay);
    };
    start();
    return () => {
      disposed = true;
      if (retryTimer) clearTimeout(retryTimer);
      try { eventsRef.current?.close(); } catch (_) {}
      eventsRef.current = null;
      eventsClientIdRef.current = null;
    };
  }, [handleEventsFrame]);

  const pushMessage = useCallback((msg) => {
    messagesRef.current = [...messagesRef.current, msg].slice(-MAX_MESSAGES);
    setMessages(messagesRef.current);
    setScrollOffset(0);
  }, []);

  const replaceLastReasoning = useCallback((text, finalized = false) => {
    const cur = messagesRef.current;
    const idx = [...cur].reverse().findIndex(m => m.role === "reasoning" && !m.finalized);
    // Finalizing with nothing open is a no-op (prevents duplicate append on
    // reconcile when the stream already finalized the message in place).
    if (idx === -1 && finalized) return;
    const next = [...cur];
    if (idx === -1) {
      messagesRef.current = [...cur, { role: "reasoning", text, finalized }].slice(-MAX_MESSAGES);
    } else {
      const realIdx = cur.length - 1 - idx;
      next[realIdx] = { role: "reasoning", text, finalized };
      messagesRef.current = next.slice(-MAX_MESSAGES);
    }
    setMessages(messagesRef.current);
    setScrollOffset(0);
  }, []);

  const updateTool = useCallback((callId, patch) => {
    if (!callId) return;
    const cur = messagesRef.current;
    const idx = [...cur].reverse().findIndex(m => m.role === "tool" && m.callId === callId);
    if (idx === -1) return;
    const next = [...cur];
    const realIdx = cur.length - 1 - idx;
    next[realIdx] = { ...next[realIdx], ...patch };
    messagesRef.current = next.slice(-MAX_MESSAGES);
    setMessages(messagesRef.current);
    setScrollOffset(0);
  }, []);

  const replaceLastAssistant = useCallback((text, finalized = false) => {
    const cur = messagesRef.current;
    const idx = [...cur].reverse().findIndex(m => m.role === "assistant" && !m.finalized);
    // Finalizing with nothing open is a no-op (prevents duplicate append on
    // reconcile when the stream already finalized the message in place).
    if (idx === -1 && finalized) return;
    const next = [...cur];
    if (idx === -1) {
      messagesRef.current = [...cur, { role: "assistant", text, finalized }].slice(-MAX_MESSAGES);
    } else {
      const realIdx = cur.length - 1 - idx;
      next[realIdx] = { role: "assistant", text, finalized };
      messagesRef.current = next.slice(-MAX_MESSAGES);
    }
    setMessages(messagesRef.current);
    setScrollOffset(0);
  }, []);

  // Load initial session list
  useEffect(() => {
    (async () => {
      try {
        const token = readToken();
        const cookie = await getSharedCookie();
        const list = await sessionList({ cookie });
        if (!list.length) {
          setError("没有任何会话。请先在 web 界面新建一个。");
          return;
        }
        list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        const clean = webVisibleSessions(list);
        setHiddenCount(list.length - clean.length);
        setSessions(clean);
        const pick = initialSessionId
          ? list.find(s =>
              s.sessionId === initialSessionId ||
              s.sessionId?.startsWith(initialSessionId) ||
              s.title === initialSessionId ||
              s.title?.startsWith(initialSessionId) ||
              (s.projections?.values?.title === initialSessionId) ||
              (s.projections?.values?.title?.startsWith(initialSessionId))
            )
          : list[0];
        if (!pick) { setError(`找不到会话: ${initialSessionId}`); return; }
        setSessionId(pick.sessionId);
        const m = await refreshModel(pick);
        setModel(m);
        const st = statusLine(pick);
        st.branch = await getBranch(st.cwd);
        setStatus(st);
        // 欢迎语/历史消息统一由 session-change effect 处理
      } catch (e) { setError(String(e)); }
    })();
  }, [initialSessionId]);

  // Refresh status when session changes
  useEffect(() => {
    if (!sessionId) return;
    (async () => {
      try {
        const cookie = cookieRef.current || (await getSharedCookie());
        const fresh = await sessionList({ cookie });
        const sel = fresh.find(s => s.sessionId === sessionId);
        if (sel) {
          const clean = webVisibleSessions(fresh);
          setHiddenCount(fresh.length - clean.length);
          setSessions(clean);
          const st = statusLine(sel);
          st.branch = await getBranch(st.cwd);
          setStatus(st);
          setModel(await refreshModel(sel));
          // One-shot queue check on session mount/change (QueueDock).
          try {
            const qst = await sessionState({ sessionId, cookie });
            setQueueItems(Array.isArray(qst?.queue) ? qst.queue : []);
          } catch (_) { /* best-effort */ }
        }
        setTodos([]);
        setMessages([]); messagesRef.current = [];
        // 加载历史对话（微信式：用户/助手交替）
        let hist = [];
        try {
          const probe = await sessionEvents({ sessionId, maxMessages: 200, cookie });
          const mapped = historyFromRecords(probe?.records);
          hist = mapped.slice(-MAX_MESSAGES);
          // Seed the plan strip from the latest todo/write in history.
          const recs = probe?.records || [];
          for (let i = recs.length - 1; i >= 0; i--) {
            const ev = recs[i]?.event;
            if (ev?.type === "todo/write" && Array.isArray(ev?.data?.todos)) { setTodos(ev.data.todos); break; }
          }
        } catch (_) { /* 历史加载失败也允许现场继续 */ }
        if (hist.length) {
          messagesRef.current = [...hist];
          setMessages([...hist]);
          setScrollOffset(0);
        } else {
          pushMessage({ role: "system", text: `欢迎使用 dshyes-tui · /help 查看命令 · Ctrl+B 侧栏 · Ctrl+E 外部编辑` });
        }
      } catch (_) { /* ignore */ }
    })();
  }, [sessionId]);

  const switchTo = async (s) => {
    setSessionId(s.sessionId);
    setOverlay(null);
    setInput("");
    setHistoryIndex(null);
    setBusy(false); setStreaming(false);
  };

  // Working directory for project-scoped lookups (docs, custom commands).
  const cwdForDocs = useCallback(() => status?.cwd || process.cwd(), [status]);

  const submitPrompt = async (text) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    pushMessage({ role: "user", text });
    setInput("");
    setHistory(prev => {
      const next = [...prev, text].slice(-200);
      writeHistory(next);
      return next;
    });
    setHistoryIndex(null);
    let notified = false;
    let turnEndShown = false;
    const turnStart = Date.now();
    let notifyTitle = "dshyes-tui";
    let follow = null;
    try {
      const cookie = cookieRef.current || (await getSharedCookie());
      notifyTitle = status?.title || (sessionId || "会话").slice(0, 16);
      let maxSeqBefore = 0;
      try {
        const probe = await sessionEvents({ sessionId, maxMessages: 1, cookie });
        maxSeqBefore = probe?.cursor ?? 0;
      } catch (_) { maxSeqBefore = 0; }
      // Highest durable seq the live stream has consumed; reconcile only
      // processes events ABOVE it, so stream-already-applied events are
      // never re-handled (the old re-process duplicated multi-step turns).
      let maxSeenSeq = maxSeqBefore;

      // --- Durable upsert: land the durable text on a message of `role`,
      //     finalized. 1) If a non-finalized (currently-streaming) message of
      //     this role exists, finalize it in place. 2) Otherwise, if the last
      //     finalized one already carries this exact text, no-op (idempotent
      //     reconcile). 3) Else create a fresh finalized message (new step, or
      //     no prior message). Multi-step safe, no duplicates.
      const applyDurable = (role, text) => {
        if (!text) return;
        const cur = messagesRef.current;
        const openIdx = [...cur].reverse().findIndex(m => m.role === role && !m.finalized);
        if (openIdx !== -1) {
          const next = [...cur];
          const ri = cur.length - 1 - openIdx;
          next[ri] = { ...next[ri], text, finalized: true };
          messagesRef.current = next.slice(-MAX_MESSAGES);
          setMessages(messagesRef.current);
          setScrollOffset(0);
          return;
        }
        let lastIdx = -1;
        for (let i = cur.length - 1; i >= 0; i--) if (cur[i].role === role) { lastIdx = i; break; }
        if (lastIdx !== -1 && cur[lastIdx].text === text) return; // already applied
        messagesRef.current = [...cur, { role, text, finalized: true }].slice(-MAX_MESSAGES);
        setMessages(messagesRef.current);
        setScrollOffset(0);
      };

      // --- Durable-event handler (shared by stream frames and reconcile poll) ---
      const handleEvent = (ev) => {
        const type = ev?.type;
        const data = ev?.data || {};
        if (type === "turn/end") {
          if (!notified) { notified = true; notify(notifyTitle, "回复已到达 · dshyes-tui"); }
          if (!turnEndShown) {
            turnEndShown = true;
            pushMessage({ role: "system", text: `✓ 本轮耗时 ${((Date.now() - turnStart) / 1000).toFixed(1)}s` });
          }
        }
        if (type === "assistant/message" || type === "assistant/text" || type === "message/assistant") {
          const content = data?.message?.content;
          let reasoning = "";
          let text = "";
          if (Array.isArray(content)) {
            for (const c of content) {
              if (c?.type === "reasoning" && c.text) reasoning += (reasoning ? "\n" : "") + c.text;
              else if (c?.type === "text" && c.text) text += (text ? "\n" : "") + c.text;
            }
          } else if (data?.text) {
            text = data.text;
          } else if (data?.message) {
            text = typeof data.message === "string" ? data.message : JSON.stringify(data.message);
          }
          // Per-step finalize + reconcile with the durable content.
          applyDurable("reasoning", reasoning);
          applyDurable("assistant", text);
        } else if (type === "tool/call" || type === "tool/call/started") {
          const name = data?.name || data?.tool || "?";
          const callId = typeof data?.callId === "string" ? data.callId : undefined;
          // Durable events carry `arguments` as a JSON *string*; parse it so
          // structured payloads (e.g. ask_user_question.questions) are usable.
          const args = parseToolArguments(data?.arguments);
          // Special-case: ask_user_question → interactive question card
          if (name === "ask_user_question") {
            const questions = args?.questions || [];
            // A blocking waterfall frame may have built this card before the
            // durable tool/call event arrived. Adopt it and remap the answer
            // eventId to the durable callId so tool/result cleanup matches.
            const prevCard = pendingQuestionRef.current;
            if (prevCard && typeof prevCard.callId === "string" && prevCard.callId.startsWith("frame:")) {
              const evId = questionEventIdsRef.current.get(prevCard.callId);
              const adopted = { callId: callId || prevCard.callId, questions: questions.length ? questions : prevCard.questions, sessionId };
              if (callId && evId != null) {
                questionEventIdsRef.current.delete(prevCard.callId);
                questionEventIdsRef.current.set(callId, evId);
              }
              setPendingQuestion(adopted);
              pendingQuestionRef.current = adopted;
              dbg("question: card adopted from waterfall frame", { callId: adopted.callId, eventId: evId ?? null });
              return;
            }
            const pq = { callId, questions, sessionId };
            setPendingQuestion(pq);
            // Sync the ref NOW: a blocking waterfall frame can arrive before
            // React re-renders, and handleEventsFrame reads the ref to
            // correlate it (the useEffect mirror would be one render too late).
            pendingQuestionRef.current = pq;
            setQuestionAnswers({});
            setQuestionAnswered(false);
            setQuestionActiveId(questions[0]?.id || null);
            setQuestionSelIdx(0);
            // Correlate a $events waterfall frame that arrived BEFORE this
            // durable event (blocking requests carry no callId to match on):
            if (callId) {
              const buf = questionFrameBufRef.current;
              const idx = buf.findIndex(f => f.agentId === sessionId || f.agentId === undefined);
              if (idx >= 0) {
                questionEventIdsRef.current.set(callId, buf[idx].eventId);
                dbg("question: buf-matched waterfall frame", { callId, eventId: buf[idx].eventId });
                buf.splice(idx, 1);
              }
            }
            dbg("question: card created (tool/call)", { callId, nQuestions: questions.length, mappedEventIds: questionEventIdsRef.current.has(callId) ?? false });
            pushMessage({ role: "question", text: `❓ ${questions.length} 个问题`, callId, status: "pending" });
            return;
          }
          // Store the argument text (bounded) — display truncation now happens
          // at render time so Ctrl+O / /details can expand it (dsh-tui parity).
          const detailRaw = typeof args === "string" ? args : (args ? JSON.stringify(args) : undefined);
          const detail = detailRaw && detailRaw.length > 8000 ? detailRaw.slice(0, 8000) + "\n…(截断)" : detailRaw;
          pushMessage({ role: "tool", text: `🔧 ${name}`, detail, callId, status: "running", startedAt: Date.now() });
        } else if (type === "tool/result") {
          const message = data?.message;
          const source = typeof message === "object" && message !== null ? message.source : undefined;
          const callId = typeof source === "object" && source !== null ? source.callId : data?.callId;
          let outcome = "";
          if (Array.isArray(message?.content)) {
            outcome = message.content.filter(b => b?.type === "text").map(b => b.text || "").join("").trim();
          } else if (typeof message === "string") {
            outcome = message;
          } else if (message?.text) {
            outcome = message.text;
          }
          const hasError = data?.error !== undefined && data?.error !== null;
          const toolMsg = [...messagesRef.current].reverse().find(m => m.role === "tool" && m.callId === callId);
          const durationMs = toolMsg?.startedAt ? Date.now() - toolMsg.startedAt : undefined;
          updateTool(callId, { status: hasError ? "error" : "ok", resultText: outcome.length > 8000 ? outcome.slice(0, 8000) + "\n…(截断)" : outcome, durationMs });
          // Clear pending question if this is the ask_user_question result
          if (pendingQuestionRef.current?.callId === callId) {
            pendingQuestionRef.current = null;
            setPendingQuestion(null);
            setQuestionAnswers({});
            setQuestionAnswered(false);
            dbg("question: card cleared by tool/result", { callId });
          }
          questionEventIdsRef.current.delete(callId);
        } else if (type === "todo/write") {
          // Plan strip (dsh-tui parity): live todo list from the agent.
          setTodos(Array.isArray(data?.todos) ? data.todos : []);
        } else if (type === "turn/start") {
          setTodos([]); // turn-scoped strip: cleared at each new turn
        } else if (type === "compaction/start") {
          pushMessage({ role: "system", text: "⏳ 正在压缩上下文…" });
        } else if (type === "compaction/end" || type === "compaction/summary") {
          pushMessage({ role: "system", text: "… 更早的上下文已被压缩 …" });
        } else if (type === "error") {
          const msg = data?.message ?? JSON.stringify(data).slice(0, 200);
          setError(String(msg));
        }
      };

      // --- Frame handler: per-token streaming from the assistant-stream frames ---
      let reasoningAcc = "";
      let textAcc = "";
      let resolveTurnEnd;
      const turnEnd = new Promise((res) => { resolveTurnEnd = res; });
      // Expose an early-exit so Esc/Ctrl+C can interrupt the await below.
      cancelRef.current = () => resolveTurnEnd();
      const handleFrame = (frame) => {
        if (frame?.type === "assistant-stream") {
          const f = frame.frame;
          if (!f) return;
          if (f.type === "start") {
            reasoningAcc = "";
            textAcc = "";
          } else if (f.type === "chunk") {
            const c = f.chunk;
            if (c?.type === "reasoning-delta" && c.text) {
              reasoningAcc += c.text;
              replaceLastReasoning(reasoningAcc, false);
            } else if (c?.type === "text-delta" && c.text) {
              textAcc += c.text;
              replaceLastAssistant(textAcc, false);
            }
          }
        } else if (frame?.type === "event") {
          const ev = frame.event;
          if (ev && (ev.seq ?? 0) > maxSeqBefore) handleEvent(ev);
          if (Number.isSafeInteger(ev?.seq) && ev.seq > maxSeenSeq) maxSeenSeq = ev.seq;
        }
      };

      // Open the live follow stream BEFORE sending the prompt so no chunk is missed.
      // The follow WS needs its OWN fresh peer: the shared peer already owns
      // the $events socket, and the gateway allows one WS per peer (409).
      const followCookie = await getCookie();
      follow = sessionFollow({
        sessionId,
        cookie: followCookie,
        onFrame: (frame) => {
          handleFrame(frame);
          if (frame?.type === "event" && frame.event?.type === "turn/end"
              && (frame.event.seq ?? 0) > maxSeqBefore) {
            resolveTurnEnd();
          }
        },
      });
      await follow.ready;
      setStreaming(true);

      // Approval/interaction detection + queue tracking: poll session/state
      // while the turn runs. Question waterfalls are answered right here via
      // the $events stream — the notice is suppressed while a card is on
      // screen. Approvals still live in the web GUI (no forwarded waterfall).
      // Also mirrors any queued messages into the QueueDock (status line 📥).
      let approvalNoted = false;
      const approvalTimer = setInterval(async () => {
        try {
          const st = await sessionState({ sessionId, cookie });
          const pending = st?.pendingInput;
          if (Array.isArray(pending) && pending.length > 0) {
            const isQuestion = pending.includes("question");
            const cardVisible = isQuestion && !!pendingQuestionRef.current;
            if (!approvalNoted && !cardVisible) {
              approvalNoted = true;
              const kind = pending.includes("approval") ? "审批" : (isQuestion ? "提问" : "输入");
              const where = isQuestion ? "问题卡片未显示，请在 web 界面处理" : "请在 web 界面处理";
              pushMessage({ role: "system", text: `⏳ 等待${kind} · ${where}（会话已暂停）` });
            }
          }
          // QueueDock: mirror queued messages into state (status line shows count).
          const q = st?.queue;
          setQueueItems(Array.isArray(q) ? q : []);
        } catch (_) { /* best-effort */ }
      }, 2000);

      await sessionPrompt({ sessionId, text, mode: "queue", cookie });

      // Wait for turn/end. A fixed total timeout would cut off long turns
      // (more than half of real turns exceed 2 minutes), so use a liveness
      // check instead: when the idle timer fires, ask session/state whether
      // the agent is still running (or legitimately waiting for input) and
      // re-arm if so. Give up only on real silence with a dead/stalled
      // session — and say so on screen instead of freezing.
      const IDLE_MS = 120000;
      let stallTimer = null;
      let stalled = false;
      const armIdle = () => {
        if (stallTimer) clearTimeout(stallTimer);
        stallTimer = setTimeout(async () => {
          let st = null;
          try {
            st = await Promise.race([
              sessionState({ sessionId, cookie }),
              new Promise((r) => setTimeout(() => r(null), 8000)),
            ]);
          } catch (_) { /* host unresponsive */ }
          const alive = st?.running === true
            || (Array.isArray(st?.pendingInput) && st.pendingInput.length > 0);
          if (alive) { armIdle(); return; }
          stalled = true;
          resolveTurnEnd();
        }, IDLE_MS);
      };
      armIdle();
      await turnEnd;
      if (stallTimer) clearTimeout(stallTimer);
      if (stalled) {
        pushMessage({ role: "system", text: "⚠️ 本轮长时间无活动，已停止跟随（后台可能仍在运行；发送新消息即可对账）" });
      }
      clearInterval(approvalTimer);
      setQueueItems([]);

      // Reconcile: collect every durable event the live stream never consumed
      // (seq > maxSeenSeq) via backwards pagination through session/events,
      // then finalize. The old one-shot maxMessages:30 poll truncated long
      // turns AND re-processed stream-applied events (duplicating assistant
      // messages on multi-step turns).
      try {
        const fresh = await collectFreshEvents(
          (page) => sessionEvents({ sessionId, ...page, cookie }),
          { afterSeq: maxSeenSeq },
        );
        for (const rec of fresh) {
          const ev = rec?.event;
          if (Number.isSafeInteger(ev?.seq) && ev.seq > maxSeenSeq) maxSeenSeq = ev.seq;
          if (ev && (ev.type === "assistant/message" || ev.type === "assistant/text" || ev.type === "message/assistant")) {
            handleEvent(ev);
          }
        }
      } catch (_) { /* reconcile is best-effort */ }

      // Finalize any remaining non-finalized assistant/reasoning.
      const last = messagesRef.current[messagesRef.current.length - 1];
      if (last?.role === "assistant" && !last.finalized) replaceLastAssistant(last.text, true);
      const lastReasoning = [...messagesRef.current].reverse().find(m => m.role === "reasoning" && !m.finalized);
      if (lastReasoning) replaceLastReasoning(lastReasoning.text, true);
    } catch (e) { setError(String(e)); }
    finally {
      follow?.close();
      cancelRef.current = null;
      setBusy(false); busyRef.current = false;
      setStreaming(false);
      try {
        const fresh = await sessionList({ cookie: cookieRef.current });
        const updated = fresh.find(s => s.sessionId === sessionId);
        if (updated) {
          setSessions(fresh);
          const st = statusLine(updated);
          const branch = await getBranch(st.cwd);
          st.branch = branch;
          setStatus(st);
          setModel(await refreshModel(updated));
        }
      } catch (_) {}
    }
  };

  const doFork = async () => {
    try {
      const cookie = cookieRef.current || (await getSharedCookie());
      const result = await sessionFork({ sessionId, cookie });
      const newId = result?.sessionId;
      if (newId) {
        pushMessage({ role: "system", text: `✓ 已分岔到新会话: ${newId.slice(0, 16)}…（/use ${newId.slice(0, 12)} 或 /sessions 切换）` });
        const fresh = await sessionList({ cookie });
        setSessions(fresh.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
      } else {
        pushMessage({ role: "system", text: "✗ 分岔失败：未返回新会话 id" });
      }
    } catch (e) {
      pushMessage({ role: "system", text: `✗ 分岔失败：${e.message}` });
    }
  };

  const doExport = async () => {
    try {
      const cookie = cookieRef.current || (await getSharedCookie());
      const text = await sessionExport({ sessionId, cookie });
      mkdirSync(EXPORTS_DIR, { recursive: true });
      const outPath = join(EXPORTS_DIR, `${sessionId.slice(0, 12)}.jsonl`);
      writeFileSync(outPath, text, "utf8");
      pushMessage({ role: "system", text: `✓ 已导出到: ${outPath}` });
    } catch (e) {
      pushMessage({ role: "system", text: `✗ 导出失败：${e.message}` });
    }
  };

  const doDelete = async () => {
    try {
      const cookie = cookieRef.current || (await getSharedCookie());
      await sessionDelete({ sessionId, cookie });
      pushMessage({ role: "system", text: `✓ 会话已删除: ${sessionId.slice(0, 16)}…` });
      const fresh = await sessionList({ cookie });
      setSessions(fresh.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)));
      const next = fresh.find(s => s.sessionId !== sessionId);
      if (next) { setSessionId(next.sessionId); }
      else { setSessionId(fresh[0]?.sessionId || null); }
    } catch (e) {
      pushMessage({ role: "system", text: `✗ 删除失败：${e.message}` });
    } finally {
      setPendingDelete(false);
    }
  };

  const handleExternalEditor = async () => {
    if (busyRef.current || editorBusyRef.current) return;
    if (!process.stdin.isTTY) {
      pushMessage({ role: "system", text: "✗ 外部编辑需要 TTY（当前不是终端）" });
      return;
    }
    editorBusyRef.current = true;
    let carried;
    try {
      process.stdin.setRawMode(false);
      carried = await openEditor(input || "# 草稿\n\n");
      process.stdin.setRawMode(true);
    } catch (e) {
      try { process.stdin.setRawMode(true); } catch {}
      pushMessage({ role: "system", text: `✗ 编辑器失败：${e.message}` });
      editorBusyRef.current = false;
      return;
    }
    editorBusyRef.current = false;
    if (carried === undefined || !carried.trim()) {
      pushMessage({ role: "system", text: "✗ 草稿为空，未保存" });
      return;
    }
    setInput(carried);
    pushMessage({ role: "system", text: "✓ 外部编辑器保存成功" });
  };

  const pinTarget = (arg) => {
    if (!arg) {
      return sessions.find(s => s.sessionId === sessionId) || sessions[0] || null;
    }
    const idx = parseInt(arg, 10);
    if (!isNaN(idx) && idx >= 1 && idx <= sessions.length) return sessions[idx - 1];
    return sessions.find(s => s.sessionId?.startsWith(arg) || s.sessionId?.includes(arg) || (s.projections?.values?.title?.startsWith(arg))) || null;
  };

  const doPin = (arg) => {
    const target = pinTarget(arg);
    if (!target) { pushMessage({ role: "system", text: `✗ 未找到会话: ${arg}` }); return; }
    const id = target.sessionId;
    const before = pinned || [];
    const next = before.includes(id) ? before.filter(x => x !== id) : [...before, id];
    setPinned(next);
    saveSettings({ pinned: next });
    const proj = target.projections?.values || {};
    pushMessage({ role: "system", text: `${next.includes(id) ? "★ 已星标" : "☆ 已取消星标"}: ${proj.title || id.slice(0, 16)}…` });
  };

  const doUnpin = (arg) => {
    const target = pinTarget(arg);
    if (!target) { pushMessage({ role: "system", text: `✗ 未找到会话: ${arg}` }); return; }
    const id = target.sessionId;
    const next = (pinned || []).filter(x => x !== id);
    setPinned(next);
    saveSettings({ pinned: next });
    pushMessage({ role: "system", text: `☆ 已取消星标: ${(target.projections?.values?.title || id.slice(0, 16))}…` });
  };

  const doSetLang = (arg) => {
    const v = (arg || "").toLowerCase();
    if (!v) { pushMessage({ role: "system", text: `当前语言：${lang}（用法：/lang zh|en）` }); return; }
    if (v !== "zh" && v !== "en") { pushMessage({ role: "system", text: `✗ 不支持的语言：${v}（支持 zh / en）` }); return; }
    setLang(v);
    setLangState(v);
    saveSettings({ language: v });
    pushMessage({ role: "system", text: `✓ 语言已切换为 ${v}` });
  };

  const doSetTheme = (arg) => {
    const v = (arg || "").toLowerCase();
    if (!v) {
      pushMessage({ role: "system", text: `当前主题：${theme}\n可用：${listThemes().join(" / ")}\n用法：/theme <name>` });
      return;
    }
    const names = listThemes();
    if (!names.includes(v)) { pushMessage({ role: "system", text: `✗ 未知主题：${v}\n可用：${names.join(" / ")}` }); return; }
    setTheme(v);
    setThemeState(getThemeName());
    saveSettings({ theme: v });
    pushMessage({ role: "system", text: `✓ 主题已切换为 ${v}` });
  };

  const doSetup = () => {
    setOverlay("setup");
  };

  const handleSetupDone = ({ language, theme: newTheme, model: newModel }) => {
    if (language) { setLang(language); setLangState(language); saveSettings({ language }); }
    if (newTheme) { setTheme(newTheme); setThemeState(getThemeName()); saveSettings({ theme: newTheme }); }
    if (newModel && newModel.includes("/")) {
      const parts = newModel.split("/");
      if (parts.length === 2) {
        (async () => {
          try {
            await sessionSelectModel({ sessionId, provider: parts[0], model: parts[1], cookie: cookieRef.current });
            setModel({ provider: parts[0], model: parts[1] });
            pushMessage({ role: "system", text: `✓ 已切换模型到 ${newModel}` });
          } catch (e) { pushMessage({ role: "system", text: `✗ 模型切换失败：${e.message}` }); }
          saveSettings({ model: newModel });
        })();
      }
    }
    setOverlay(null);
    pushMessage({ role: "system", text: "✓ 配置已更新" });
  };

  // Model choice from the /model keyboard overlay (dsh-tui parity): switch
  // the session's model; same route + effort as current → an "already" note
  // instead of a redundant switch call.
  const handleModelSelect = async ({ provider, model: mid, reasoningEffort }) => {
    setModelOverlayOpen(false);
    const m = model || {};
    if (m.provider === provider && m.model === mid && (m.reasoningEffort || null) === (reasoningEffort || null)) {
      pushMessage({ role: "system", text: `ℹ️ 已是当前模型：${provider}/${mid}${reasoningEffort ? " · " + reasoningEffort : ""}` });
      return;
    }
    try {
      await sessionSelectModel({ sessionId, provider, model: mid, reasoningEffort, cookie: cookieRef.current });
      setModel({ provider, model: mid, ...(reasoningEffort ? { reasoningEffort } : {}) });
      pushMessage({ role: "system", text: `✓ 已切换模型：${provider}/${mid}${reasoningEffort ? " · " + reasoningEffort : ""}（新步骤生效）` });
    } catch (e) {
      pushMessage({ role: "system", text: `✗ 切换失败：${e.message}` });
    }
  };

  // Steering (dsh-tui parity): while a turn is running, new user input is
  // injected into the running turn instead of being dropped. Wire:
  // session/prompt mode:"steer" → commands.ts `agent.steer(message)`.
  // The gateway reports code 'session/steer-unavailable' when the agent is
  // not actually running (turn ended between render and submit) — fall back
  // to queue mode, which starts the next turn.
  const sendSteering = async (text) => {
    pushMessage({ role: "user", text, steering: true });
    setInput("");
    setHistory(prev => {
      const next = [...prev, text].slice(-200);
      writeHistory(next);
      return next;
    });
    setHistoryIndex(null);
    try {
      const cookie = cookieRef.current || (await getSharedCookie());
      await sessionPrompt({ sessionId, text, mode: "steer", cookie });
      pushMessage({ role: "system", text: "↪ 已转向：消息将插入当前步骤" });
    } catch (e) {
      const msg = String(e?.message || e);
      if (msg.includes("steer-unavailable")) {
        try {
          const cookie = cookieRef.current || (await getSharedCookie());
          await sessionPrompt({ sessionId, text, mode: "queue", cookie });
          pushMessage({ role: "system", text: "↪ 当前无进行中步骤，已改为排队" });
        } catch (e2) {
          pushMessage({ role: "system", text: `✗ 排队失败：${e2?.message || e2}` });
        }
      } else {
        pushMessage({ role: "system", text: `✗ 转向失败：${msg}` });
      }
    }
  };

  // Route user text: idle → full turn lifecycle; busy → steering.
  const dispatchPrompt = (text) => (busyRef.current ? sendSteering(text) : submitPrompt(text));

  const handleSubmit = async (text) => {
    if (pendingDelete) {
      const trimmed = text.trim().toLowerCase();
      if (trimmed === "y" || trimmed === "yes" || trimmed === "确认" || trimmed === "是") {
        await doDelete();
      } else if (trimmed === "n" || trimmed === "no" || trimmed === "取消" || trimmed === "否") {
        pushMessage({ role: "system", text: "✗ 已取消删除" });
        setPendingDelete(false);
      } else {
        pushMessage({ role: "system", text: "请输入 y 确认删除，或 n 取消" });
      }
      setInput("");
      return;
    }
    // Shell mode: "!cmd" → ask the agent to run the command (dsh-tui parity).
    if (text.startsWith("!")) {
      const cmdBody = text.slice(1).trim();
      if (!cmdBody) { pushMessage({ role: "system", text: "用法：! <shell 命令>" }); setInput(""); return; }
      await dispatchPrompt(`运行 shell 命令：${cmdBody}`);
      return;
    }
    if (text.startsWith("/")) {
      const parts = text.slice(1).trim().split(/\s+/);
      const cmd = parts[0]?.toLowerCase() || "";
      const arg = parts.slice(1).join(" ").trim();
      // Manual skill invocation (dsh-tui parity): /skill:<name> [instructions].
      // The remote gateway exposes skill metadata only, so the SKILL.md body
      // is read from disk when the catalog supplies a `path`; without one the
      // raw invocation is sent verbatim (model-invocable skills are then
      // loaded by the model itself via the skill tool).
      if (cmd.startsWith("skill:")) {
        setInput("");
        const parsed = parseSkillCommand(text.trim());
        let skills = [];
        try { skills = await skillsList({ sessionId, cookie: cookieRef.current }); } catch { skills = []; }
        if (!parsed.name) {
          if (skills.length === 0) pushMessage({ role: "system", text: "(网关未返回可用技能)" });
          else {
            const lines = ["可用技能（/skill:<名称> [说明]）："];
            for (const s of skills) {
              const d = s.description ? " — " + (s.description.length > 60 ? s.description.slice(0, 59) + "…" : s.description) : "";
              lines.push(`  ${s.name}${d}`);
            }
            pushMessage({ role: "system", text: lines.join("\n") });
          }
          return;
        }
        const skill = skills.find((s) => s.name === parsed.name)
          || skills.find((s) => (s.name || "").toLowerCase() === parsed.name.toLowerCase());
        if (!skill) {
          pushMessage({ role: "system", text: `✗ 未找到技能: ${parsed.name}（输入 /skill: 查看可用列表）` });
          return;
        }
        let content = null;
        if (skill.path) { try { content = readFileSync(skill.path, "utf8"); } catch { content = null; } }
        if (content !== null) {
          pushMessage({ role: "system", text: `📦 /skill:${skill.name} 已载入（正文 ${content.length} 字）` });
          await dispatchPrompt(renderSkillInvocation({ name: skill.name, content }, parsed.instructions));
          return;
        }
        pushMessage({ role: "system", text: `ℹ️ 技能 ${skill.name} 正文不可读（无 path 或读取失败），按原文发送（模型可自行载入）` });
        await dispatchPrompt(text.trim());
        return;
      }
      // Custom commands: .claude/commands/<cmd>.md (project + home).
      if (cmd && !KNOWN_SLASH.has(cmd)) {
        const expanded = expandCustomCommand(cwdForDocs(), cmd, arg);
        if (expanded) {
          pushMessage({ role: "system", text: `📄 /${cmd} ← ${expanded.path}` });
          setInput("");
          await dispatchPrompt(expanded.text);
          return;
        }
      }
      if (cmd === "whale" || cmd === "bubble") {
        setWhaleOn((prev) => {
          const next = !prev;
          saveSettings({ whale: next });
          pushMessage({ role: "system", text: next ? "✓ Whale 动画已开启" : "✓ Whale 动画已关闭" });
          return next;
        });
        setInput("");
        return;
      }
      if (cmd === "quit" || cmd === "exit" || cmd === "q") { onExit?.(); process.exit(0); }
      else if (cmd === "clear") { setMessages([]); messagesRef.current = []; setScrollOffset(0); }
      else if (cmd === "help" || cmd === "h") {
        pushMessage({ role: "system", text: fmtHelpLines().join("\n") });
      } else if (cmd === "sessions" || cmd === "resume" || cmd === "home") {
        setOverlay("sessions");
      } else if (cmd === "use" || cmd === "switch") {
        if (!arg) { pushMessage({ role: "system", text: "用法：/use <编号|前缀>" }); setInput(""); return; }
        const target = pinTarget(arg);
        if (target) { await switchTo(target); }
        else pushMessage({ role: "system", text: `✗ 未找到会话: ${arg}` });
      } else if (cmd === "status") {
        const s = status || {};
        const m = model || {};
        const lines = [
          `会话: ${(sessionId || "?").slice(0, 16)}…`,
          `标题: ${s.title || "(无标题)"}`,
          `模型: ${m.provider || "?"}/${m.model || "?"}${m.reasoningEffort ? " · " + m.reasoningEffort : ""}`,
          `目录: ${s.cwd || "?"}${s.branch ? " (" + s.branch + ")" : ""}`,
          `上次活动: ${s.updatedAt ? fmtTime(s.updatedAt) : "?"}`,
          `token: ↑${fmtTokens(s.inTok || 0)} ↓${fmtTokens(s.outTok || 0)}  ·  上下文 ${fmtTokens((s.inTok||0)+(s.outTok||0))}`,
        ];
        pushMessage({ role: "system", text: lines.join("\n") });
      } else if (cmd === "model") {
        if (!arg) {
          // Bare /model opens the keyboard picker (dsh-tui parity:
          // queueModelCommand with empty input opens the model selector).
          try {
            const cat = await modelCatalog({ cookie: cookieRef.current });
            setCatalog(cat || null);
            setModelOverlayOpen(true);
          } catch (e) {
            setCatalog(null);
            pushMessage({ role: "system", text: `✗ 获取模型目录失败：${e.message}` });
          }
        } else {
          const mparts = arg.split("/");
          if (mparts.length !== 2 || !mparts[0] || !mparts[1]) {
            pushMessage({ role: "system", text: "✗ 格式：/model <provider/model>" });
            setInput("");
            return;
          }
          try {
            await sessionSelectModel({ sessionId, provider: mparts[0], model: mparts[1], cookie: cookieRef.current });
            setModel({ provider: mparts[0], model: mparts[1] });
            pushMessage({ role: "system", text: `✓ 已切换到 ${arg}` });
          } catch (e) { pushMessage({ role: "system", text: `✗ 切换失败：${e.message}` }); }
        }
      } else if (cmd === "lang") {
        doSetLang(arg);
      } else if (cmd === "theme") {
        doSetTheme(arg);
      } else if (cmd === "settings" || cmd === "config") {
        try {
          const parsed = await openSettingsFile();
          if (!parsed) { pushMessage({ role: "system", text: "✗ 未能读取设置文件" }); setInput(""); return; }
          const applied = saveSettings({
            ...(parsed.language ? { language: parsed.language } : {}),
            ...(parsed.theme ? { theme: parsed.theme } : {}),
            ...(parsed.pinned ? { pinned: Array.isArray(parsed.pinned) ? parsed.pinned : [] } : {}),
          });
          const merged = { ...loadSettings(), ...applied };
          if (merged.language && merged.language !== lang) { setLang(merged.language); setLangState(merged.language); }
          if (merged.theme && merged.theme !== theme) { setTheme(merged.theme); setThemeState(getThemeName()); }
          if (Array.isArray(merged.pinned)) setPinned(merged.pinned);
          notify("设置已更新", `语言 ${merged.language || "zh"} · 主题 ${merged.theme || "whale-light"}`, "success");
          pushMessage({ role: "system", text: `✓ 设置已更新（${merged.language || "zh"} / ${merged.theme || "whale-light"}）` });
        } catch (e) {
          pushMessage({ role: "system", text: `✗ 设置文件编辑失败：${e.message}` });
        }
        setInput("");
        return;
      } else if (cmd === "title") {
        if (!arg) { pushMessage({ role: "system", text: "用法：/title <新标题>" }); setInput(""); return; }
        try {
          await sessionRename({ sessionId, title: arg, cookie: cookieRef.current });
          setStatus(s => ({ ...s, title: arg }));
          pushMessage({ role: "system", text: `✓ 已重命名为: ${arg}` });
        } catch (e) { pushMessage({ role: "system", text: `✗ 重命名失败：${e.message}` }); }
      } else if (cmd === "new") {
        pushMessage({ role: "system", text: "新建会话请在 web 界面完成（ink 模式暂不支持）" });
      } else if (cmd === "fork") {
        await doFork();
      } else if (cmd === "export") {
        await doExport();
      } else if (cmd === "delete" || cmd === "destroy") {
        setPendingDelete(true);
        pushMessage({ role: "system", text: `⚠ 确认删除会话 ${(sessionId || "?").slice(0, 16)}…？输入 y 确认，n 取消` });
        setInput("");
        return;
      } else if (cmd === "cost" || cmd === "token") {
        const s = status || {};
        const total = (s.inTok || 0) + (s.outTok || 0);
        const lines = [`估算 token：↑${fmtTokens(s.inTok || 0)} ↓${fmtTokens(s.outTok || 0)}（总计 ${fmtTokens(total)}）`];
        if (s.ctxPct != null) lines.push(`上下文：${s.ctxPct}%`);
        if (s.cost != null && s.cost > 0) lines.push(`估算费用：≈${fmtCost(s.cost)}（按模型公开价估算，非计费）`);
        else if (s.ctxPct == null) lines.push(`（未知模型，跳过 ctx%/费用估算）`);
        pushMessage({ role: "system", text: lines.join("\n") });
      } else if (cmd === "redraw" || cmd === "clear-screen") {
        clearScreen?.();
        setRedrawNonce(n => n + 1);
        setMessages([]); messagesRef.current = [];
        pushMessage({ role: "system", text: "✓ 画布已重绘" });
      } else if (cmd === "about") {
        pushMessage({ role: "system", text: "dshyes-tui · dshyes 控制面 · dsh web 网关" });
      } else if (cmd === "pin") {
        doPin(arg);
      } else if (cmd === "unpin") {
        doUnpin(arg);
      } else if (cmd === "pinned") {
        const list = (pinned || []).map(id => {
          const s = sessions.find(x => x.sessionId === id);
          return `  ★ ${(s?.projections?.values?.title || id.slice(0, 16))}  ${s ? fmtTime(s.updatedAt) : "(已删除)"}`;
        });
        pushMessage({ role: "system", text: list.length ? `星标会话 (${list.length}):\n${list.join("\n")}` : "（无星标会话）" });
      } else if (cmd === "setup") {
        doSetup();
      } else if (cmd === "agentview") {
        setOverlay("agentview");
      } else if (cmd === "launchpad" || cmd === "welcome") {
        setOverlay("launchpad");
      } else if (cmd === "vim") {
        setVimMode(m => {
          const next = m === "insert" ? "normal" : "insert";
          pushMessage({ role: "system", text: `✓ Vim 模式: ${next === "insert" ? "INSERT" : "NORMAL"}${next === "normal" ? " · i 切回插入 · jk/hl/gg/G/dd/x 等" : ""}` });
          return next;
        });
      } else if (cmd === "compact") {
        if (busyRef.current) {
          pushMessage({ role: "system", text: "⚠️ 正在处理中，稍后再试" });
          setInput("");
          return;
        }
        if (!sessionId) {
          pushMessage({ role: "system", text: "✗ 无当前会话" });
          setInput("");
          return;
        }
        pushMessage({ role: "system", text: "⏳ 正在压缩上下文…" });
        try {
          const cookie = cookieRef.current || (await getSharedCookie());
          const res = await commandsExecute({ agentId: sessionId, line: "/compact", cookie });
          if (res == null) {
            pushMessage({ role: "system", text: "ℹ️ 网关未注册 /compact 命令（未挂载压缩服务）" });
          } else if (res.result?.kind === "success") {
            pushMessage({ role: "system", text: `✓ 压缩完成${res.result.text ? ": " + res.result.text : ""}` });
          } else {
            pushMessage({ role: "system", text: `✗ 压缩失败: ${res.result?.text || "未知错误"}` });
          }
        } catch (e) {
          pushMessage({ role: "system", text: `✗ /compact: ${e.message}` });
        }
      } else if (cmd === "details") {
        setDetailsOpen(true);
      } else {
        // Not a local command: forward to the gateway command registry
        // (dsh-tui parity — e.g. /plan is registered by dsh-plan-mode on the
        // gateway). Unregistered lines come back null → keep the local message.
        let forwarded = false;
        try {
          const res = await commandsExecute({ agentId: sessionId, line: text.trim(), cookie: cookieRef.current });
          if (res != null) {
            forwarded = true;
            const out = res.result?.text || (res.result?.kind === "success" ? "✓ 已执行" : `ℹ️ ${res.result?.kind || "已执行"}`);
            pushMessage({ role: "system", text: `/${cmd}: ${out}` });
          }
        } catch (e) {
          forwarded = true;
          pushMessage({ role: "system", text: `/${cmd}: ${e?.message || e}` });
        }
        if (!forwarded) {
          pushMessage({ role: "system", text: `未知指令: /${cmd}。输入 /help 查看。` });
        }
      }
      setInput("");
      return;
    }
    // @session references: client-side approximation of the gateway's
    // sessionReferenceResolver.prepare() — pull each referenced session's
    // recent context and append it as a digest block to the prompt.
    let outText = text;
    try {
      const parsed = parseSessionReferenceText(text);
      if (parsed.references.length > 0) {
        const cookie = cookieRef.current || (await getSharedCookie());
        const blocks = [];
        for (const ref of parsed.references.slice(0, 3)) {
          try {
            const ev = await sessionEvents({ sessionId: ref.sessionId, maxMessages: 8, cookie });
            const digest = [];
            for (const rec of (ev?.records || [])) {
              const e2 = rec?.event;
              const content = e2?.data?.message?.content;
              let t = "";
              if (Array.isArray(content)) t = content.filter(b => b?.type === "text").map(b => b.text || "").join("").trim();
              else if (typeof content === "string") t = content;
              if (!t) continue;
              digest.push(`${e2?.type === "user/message" ? "用户" : "助手"}: ${t.slice(0, 240)}`);
            }
            const title = ref.label === ref.sessionId ? ref.sessionId.slice(0, 16) : ref.label;
            blocks.push(`[引用会话: ${title} (${ref.sessionId})]\n${digest.slice(-6).join("\n") || "(无近期消息)"}`);
          } catch (e) {
            blocks.push(`[引用会话获取失败: ${ref.sessionId}: ${e.message}]`);
          }
        }
        outText = parsed.text + "\n\n" + blocks.join("\n\n");
        pushMessage({ role: "system", text: `🔗 已解析 ${parsed.references.length} 个会话引用` });
      }
    } catch (e) {
      pushMessage({ role: "system", text: `✗ 会话引用解析失败: ${e.message}` });
      return; // keep the input so the user can fix it
    }
    await dispatchPrompt(outText);
  };

  const requestCancel = useCallback(async () => {
    if (!busyRef.current) return;
    // 1) Tell the server to stop generating.
    try {
      await sessionCancel({ sessionId, cookie: cookieRef.current });
    } catch (_) { /* best-effort — the local exit below still applies */ }
    // 2) Exit the submitPrompt turn-end await early so it finalizes + cleans up.
    cancelRef.current?.();
    pushMessage({ role: "system", text: "⏹ 已中断本轮生成" });
  }, [sessionId, pushMessage]);

  const submitQuestion = useCallback(async (overrideAnswers) => {
    if (!pendingQuestion || questionAnswered) return;
    const { callId, questions, sessionId: sid } = pendingQuestion;
    // Build answers array. `overrideAnswers` is passed by the Enter key
    // handler because the setState it just called is not visible in this
    // closure yet (stale-closure guard: Enter-only submits must not send
    // empty selections).
    const src = overrideAnswers || questionAnswers;
    const answers = questions.map(q => {
      const a = src[q.id] || { selected: [] };
      return { id: q.id, selected: a.selected, custom: a.custom };
    });
    dbg("question: submit", { callId, answers, override: !!overrideAnswers, hasClientId: !!eventsClientIdRef.current, eventId: questionEventIdsRef.current.get(callId) ?? null });
    setQuestionAnswered(true);
    try {
      // Preferred: answer through the $events waterfall stream — the only
      // channel that admits OPEN questions (the web GUI uses it too).
      // Fallback: userQuestions/answer RPC, which admits CONTINUED (timed
      // out) questions and returns false while the question is still open.
      let clientId = eventsClientIdRef.current;
      if (!clientId && eventsRef.current) {
        // Stream still connecting — give it a moment before falling back.
        clientId = await Promise.race([
          eventsRef.current.ready.catch(() => null),
          new Promise(res => setTimeout(() => res(null), 3000)),
        ]);
        if (clientId) eventsClientIdRef.current = clientId;
      }
      const eventId = questionEventIdsRef.current.get(callId);
      let delivered = false;
      let streamErr = null;
      if (eventId && clientId) {
        try {
          await answerRemoteEvent({ clientId, eventId, value: { answers }, cookie: cookieRef.current });
          dbg("question: answerRemoteEvent resolved ok", { eventId });
          // The RPC resolving successfully does NOT prove the waterfall
          // accepted it — a stale eventId can be silently ignored by the
          // gateway. Verify the question actually settled (pendingInput no
          // longer contains "question"); otherwise fall through to the RPC
          // instead of showing a false success.
          let settled = false;
          for (let i = 0; i < 8 && !settled; i++) {
            await new Promise(r => setTimeout(r, i === 0 ? 300 : 1000));
            try {
              const st = await sessionState({ sessionId: sid, cookie: cookieRef.current });
              if (st && !st.pendingInput?.includes("question")) settled = true;
            } catch (_) { /* transient — keep polling */ }
          }
          dbg("question: settle verification", { settled });
          if (settled) delivered = true;
          else streamErr = new Error("应答未被受理（问题仍在等待）");
        } catch (e) { streamErr = e; }
      }
      if (!delivered) {
        dbg("question: falling back to RPC", { streamErr: streamErr?.message ?? null });
        const ok = await answerQuestion({ sessionId: sid, callId, answer: { answers }, cookie: cookieRef.current });
        if (ok === false) {
          throw new Error(streamErr
            ? `流式应答失败（${streamErr.message}），RPC 亦未受理（问题仍在等待）`
            : "未受理：问题仍在等待且本地无流通道 — 可在 web 界面作答，或重启 dshyes-tui");
        }
      }
      // Update the question message status
      const qMsg = [...messagesRef.current].reverse().find(m => m.role === "question" && m.callId === callId);
      if (qMsg) {
        const summary = answers.map(a => a.selected.join(", ") || a.custom || "(none)").join("; ");
        updateTool(callId, { status: "ok", resultText: summary.slice(0, 200) });
      }
      pushMessage({ role: "system", text: `✅ 已回答：${answers.map(a => a.selected.join("/") || a.custom || "—").join(" · ")}` });
      // Frame-originated cards (host asks, e.g. plan review) have no
      // ask_user_question tool/result to clear them — self-clear on success.
      if (typeof callId === "string" && callId.startsWith("frame:")) {
        questionEventIdsRef.current.delete(callId);
        pendingQuestionRef.current = null;
        setPendingQuestion(null);
        setQuestionAnswers({});
        setQuestionAnswered(false);
        dbg("question: frame card cleared after answer", { callId });
      }
    } catch (err) {
      pushMessage({ role: "system", text: `⚠️ 回答失败：${err?.message || err}` });
      setQuestionAnswered(false);
    }
  }, [pendingQuestion, questionAnswered, questionAnswers, pushMessage, sessionId]);

  useInput((input, key) => {
    const overlayActive = overlay !== null || searchOverlayOpen || detailsOpen || modelOverlayOpen;
    // Ctrl+C: running → cancel the turn; idle → double-press (800ms) to exit.
    if (key.ctrl && input === "c") {
      if (busyRef.current) { requestCancel(); return; }
      if (overlayActive) { onExit?.(); process.exit(0); return; }
      const now = Date.now();
      if (now - exitPressRef.current < 800) { onExit?.(); process.exit(0); return; }
      exitPressRef.current = now;
      pushMessage({ role: "system", text: "再按 Ctrl+C 退出" });
      return;
    }
    if (overlayActive) return;  // overlays handle their own keys
    // Question card keyboard handling (when a question is pending and not answered)
    if (pendingQuestion && !questionAnswered) {
      const q = pendingQuestion.questions;
      const activeQ = q.find(x => x.id === questionActiveId) || q[0];
      const opts = activeQ?.options || [];
      if (key.upArrow) { setQuestionSelIdx(i => Math.max(0, i - 1)); return; }
      if (key.downArrow) { setQuestionSelIdx(i => Math.min(opts.length - 1, i + 1)); return; }
      // Number key 1-9: select the nth option
      if (/^[1-9]$/.test(input) && !key.ctrl && !key.meta) {
        const idx = parseInt(input, 10) - 1;
        if (idx < opts.length) {
          setQuestionAnswers(prev => {
            const cur = prev[activeQ.id] || { selected: [] };
            if (activeQ.multi_select) {
              const sel = cur.selected.includes(opts[idx].label)
                ? cur.selected.filter(l => l !== opts[idx].label)
                : [...cur.selected, opts[idx].label];
              return { ...prev, [activeQ.id]: { ...cur, selected: sel } };
            }
            return { ...prev, [activeQ.id]: { selected: [opts[idx].label] } };
          });
          // Single-select: advance to next question
          if (!activeQ.multi_select) {
            const qi = q.findIndex(x => x.id === activeQ.id);
            if (qi < q.length - 1) { setQuestionActiveId(q[qi + 1].id); setQuestionSelIdx(0); }
          }
        }
        return;
      }
      // Enter: confirm current selection + advance / submit
      if (key.return) {
        const cur = questionAnswers[activeQ.id] || { selected: [] };
        const sel = (cur.selected.length === 0 && questionSelIdx < opts.length)
          ? [opts[questionSelIdx].label] : cur.selected;
        // Compute the post-selection answers synchronously and pass them to
        // submitQuestion — the setState below is not visible in that closure
        // yet, so an Enter-only submit must not read stale (empty) state.
        const nextAnswers = { ...questionAnswers, [activeQ.id]: { ...cur, selected: sel } };
        setQuestionAnswers(nextAnswers);
        dbg("question: Enter pressed", { qid: activeQ?.id, sel, selIdx: questionSelIdx });
        const qi = q.findIndex(x => x.id === activeQ.id);
        if (qi < q.length - 1) {
          setQuestionActiveId(q[qi + 1].id);
          setQuestionSelIdx(0);
        } else {
          // Last question → submit
          submitQuestion(nextAnswers);
        }
        return;
      }
      return; // consume all other keys while question is active
    }
    if (key.ctrl && input === "b") { setSidePanel(v => !v); return; }
    if (key.ctrl && input === "r") { setSearchOverlayOpen(true); return; }
    if (key.ctrl && input === "l") { clearScreen?.(); setRedrawNonce(n => n + 1); return; }
    if (key.ctrl && input === "e") { handleExternalEditor(); return; }
    if (key.ctrl && input === "o") {
      // Cycle tool-card visibility (dsh-tui parity): collapsed→expanded→hidden.
      const next = toolVisibility === "collapsed" ? "expanded" : toolVisibility === "expanded" ? "hidden" : "collapsed";
      setToolVisibility(next);
      pushMessage({ role: "system", text: `工具卡片: ${next === "collapsed" ? "折叠 (预览)" : next === "expanded" ? "展开 (全文)" : "隐藏"} · /details 更多设置` });
      return;
    }
    if (key.escape) {
      if (busyRef.current) { requestCancel(); return; }
      if (sidePanel) { setSidePanel(false); return; }
      if (input) { setInput(""); setHistoryIndex(null); return; }
    }
    if (key.pageUp) { setScrollOffset((n) => Math.min(n + 10, scrollCapRef.current)); return; }
    if (key.pageDown) { setScrollOffset((n) => Math.max(0, n - 10)); return; }
  }, { isActive: true });

  const visibleForScroll = messages.filter((m) => {
    if (!showReasoning && m?.role === "reasoning") return false;
    if (toolVisibility === "hidden" && m?.role === "tool") return false;
    return true;
  });
  const totalLines = visibleForScroll.reduce((sum, m) => sum + estimateLines(m, toolVisibility), 0);
  const maxVisibleLines = 48;
  const scrollCap = Math.max(0, totalLines - maxVisibleLines);
  const scrollCapRef = useRef(scrollCap);
  scrollCapRef.current = scrollCap;

  const historyPrev = useCallback(() => {
    if (history.length === 0) return;
    const nextIdx = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
    setHistoryIndex(nextIdx);
    setInput(history[nextIdx]);
  }, [history, historyIndex]);

  const historyNext = useCallback(() => {
    if (historyIndex === null) return;
    if (historyIndex >= history.length - 1) {
      setHistoryIndex(null);
      setInput("");
      return;
    }
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setInput(history[nextIdx]);
  }, [history, historyIndex]);

  // @session mention candidates (sessionReferenceResolver): fetched by
  // PromptInput whenever the @-mention query changes.
  const loadSessionCandidates = useCallback(async (query) => {
    if (!sessionId) return [];
    try {
      const cookie = cookieRef.current || (await getSharedCookie());
      const items = await sessionReferenceCandidates({ agentId: sessionId, query, cookie });
      return items.map((it) => {
        const label = it.displayTitle || it.label || String(it.sessionId).slice(0, 12);
        return {
          label: `会话 · ${label}`,
          value: formatSessionReferenceMention({ sessionId: it.sessionId, label }),
          hint: it.cwd || undefined,
        };
      });
    } catch { return []; }
  }, [sessionId]);

  const suggestions = [
    "/sessions", "/resume", "/home", "/use", "/status", "/model", "/lang", "/theme",
    "/title", "/fork", "/export", "/delete", "/pin", "/unpin", "/pinned",
    "/setup", "/agentview", "/launchpad", "/welcome", "/cost", "/clear", "/help",
    "/quit", "/exit", "/q", "/redraw", "/about", "/new", "/vim", "/settings", "/whale",
    "/compact", "/details",
  ];

  const headerCwd = status?.cwd || status?.title || "~";
  const headerBranch = status?.branch;
  const headerModel = model ? `${model.provider}/${model.model}` : "—";
  const headerTitle = status?.title || (sessionId ? sessionId.slice(0, 16) + "…" : "新会话");
  const projectDocs = useMemo(() => findProjectDocs(status?.cwd || null), [status?.cwd]);

  const launchpadActions = (action) => {
    if (action === "start") { setOverlay(null); return; }
    if (action === "sessions") { setOverlay("sessions"); return; }
    if (action === "help") { setOverlay(null); pushMessage({ role: "system", text: fmtHelpLines().join("\n") }); return; }
    if (action === "setup") { setOverlay("setup"); return; }
    if (action === "settings") {
      setOverlay(null);
      pushMessage({ role: "system", text: `当前设置：\n  语言: ${lang}\n  主题: ${theme}\n  星标: ${(pinned || []).length} 个\n输入 /lang 或 /theme 修改，或 /setup 进入向导` });
      return;
    }
    if (action === "agentview") { setOverlay("agentview"); return; }
  };

  const launchpadSelectSession = (s) => {
    if (!s) return;
    setOverlay(null);
    switchTo(s);
  };

  return React.createElement(
    Box,
    { flexDirection: "column", width: "100%" },
    React.createElement(MemoizedHeaderBox, { whaleOn, busy, streaming, overlay, headerCwd, headerBranch, headerModel, headerTitle, lang, theme, vimMode }),
    React.createElement(
      Box,
      { flexDirection: "row", minHeight: 6 },
      React.createElement(
        Box,
        {
          flexGrow: 1, flexDirection: "column", paddingX: 1,
          borderStyle: "single", borderColor: THEME.border, borderLeft: false, borderRight: false,
          minHeight: 3,
        },
        modelOverlayOpen
          ? React.createElement(ModelOverlay, {
              catalog,
              current: model,
              onSelect: handleModelSelect,
              onClose: () => setModelOverlayOpen(false),
            })
          : detailsOpen
          ? React.createElement(DetailsOverlay, {
              toolVisibility,
              showReasoning,
              onCycleToolVisibility: () => setToolVisibility((v) => (v === "collapsed" ? "expanded" : v === "expanded" ? "hidden" : "collapsed")),
              onToggleReasoning: () => setShowReasoning((v) => !v),
              onClose: () => setDetailsOpen(false),
            })
          : searchOverlayOpen
          ? React.createElement(HistorySearch, {
              history,
              onSelect: (text) => {
                setInput(text);
                setSearchOverlayOpen(false);
                setHistoryIndex(null);
              },
              onClose: () => setSearchOverlayOpen(false),
            })
          : overlay === "sessions"
            ? React.createElement(SessionsList, {
                sessions,
                currentId: sessionId,
                pinned,
                onSelect: switchTo,
                onClose: () => setOverlay(null),
              })
            : overlay === "launchpad"
              ? React.createElement(Launchpad, {
                  sessions,
                  hiddenCount,
                  currentId: sessionId,
                  onAction: launchpadActions,
                  onSelectSession: launchpadSelectSession,
                  onClose: () => setOverlay(null),
                })
              : overlay === "setup"
                ? React.createElement(SetupWizard, {
                    currentLang: lang,
                    currentTheme: theme,
                    currentModel: model,
                    onDone: handleSetupDone,
                    onClose: () => setOverlay(null),
                  })
                : overlay === "agentview"
                  ? React.createElement(AgentView, {
                      sessionId,
                      cookie: cookieRef.current,
                      onClose: () => setOverlay(null),
                    })
                  : error
                    ? React.createElement(Text, { color: THEME.red }, error)
                    : React.createElement(
                        Box,
                        { flexDirection: "column" },
                        React.createElement(MessagesList, { messages, backOffset: scrollOffset, toolVisibility, showReasoning }),
                        pendingQuestion
                          ? React.createElement(QuestionCard, {
                              questions: pendingQuestion.questions,
                              answers: questionAnswers,
                              answered: questionAnswered,
                              selectedIdx: questionSelIdx,
                              activeQuestionId: questionActiveId,
                            })
                          : null,
                        busy && !streaming
                          ? React.createElement(Box, { paddingX: 1 }, React.createElement(Text, { color: THEME.fgDim, italic: true }, "  ⋯ 正在思考…"))
                          : null,
                      ),
      ),
      sidePanel
        ? React.createElement(SidePanel, {
            sessionId,
            messages,
            status,
            model,
            sessions,
            currentId: sessionId,
            pinned,
            onClose: () => setSidePanel(false),
          })
        : null,
    ),
    // Launchpad 是会话前的菜单屏：会话级底部 chrome（状态行 + 计划条）
    // 只属于会话视图，菜单屏只显示 Launchpad 自身内容。
    overlay === "launchpad" ? null : React.createElement(StatusLine, {
      model: headerModel,
      busy,
      inTok: status?.inTok || 0,
      outTok: status?.outTok || 0,
      cwd: status?.cwd || null,
      branch: status?.branch || null,
      streaming,
      docs: projectDocs,
      ctxPct: status?.ctxPct ?? null,
      cost: status?.cost ?? null,
      queueCount: queueItems.length,
    }),
    overlay === "launchpad" ? null : React.createElement(TodoPanel, { todos }),
    overlay === null && !searchOverlayOpen
      ? React.createElement(PromptInput, {
          value: input,
          onValueChange: setInput,
          onSubmit: handleSubmit,
          onHistoryPrev: historyPrev,
          onHistoryNext: historyNext,
          historyIndex,
          suggestions,
          hint: busy ? "处理中…" : pendingDelete ? "确认删除: y / n" : undefined,
          cwd: status?.cwd || process.cwd(),
          vimMode,
          onVimModeChange: setVimMode,
          // While a question card awaits an answer it owns ↑/↓/digits/Enter;
          // lock the prompt box so its history navigation can't fire too.
          locked: (!!pendingQuestion && !questionAnswered) || detailsOpen || modelOverlayOpen,
          loadSessionCandidates,
        })
      : null,
  );
}

export function runApp({ sessionId, stdin, stdout, interactive } = {}) {
  const out = stdout || process.stdout;
  // Lazy closure: `inst` is assigned by render() after App is created,
  // and clearScreen is only ever called after mount.
  let inst;
  // Full-screen clear (Ctrl+L semantics): ink only erases its own output
  // area, so the shell content above/below it stays. The ANSI escape
  // erases the whole screen and moves the cursor home.
  const clearScreen = () => {
    inst?.clear?.();
    out.write("\x1b[2J\x1b[H");
  };
  // Enable xterm modifyOtherKeys level 2 in parallel with the kitty
  // protocol (ink force-enables kitty itself). tmux and legacy xterms
  // only honor modifyOtherKeys — kitty enable is ignored there. This is
  // what makes Shift+Enter arrive as ESC[27;2;13~ (parsed in PromptInput).
  out.write("\x1b[>4;2m");
  const disableOtherKeys = () => { try { out.write("\x1b[>4m"); } catch {} };
  process.once("exit", disableOtherKeys);
  inst = render(
    React.createElement(App, {
      sessionId,
      clearScreen,
    }),
    // exitOnCtrlC:false — ink's built-in Ctrl+C exit (default true since
    // ink 7) would kill the process on the FIRST press, before our own
    // handler (cancel turn / overlay exit / idle double-press) can run.
    // Our exit paths call process.exit(0); ink's exit hook (signalExit →
    // unmount) still restores the terminal, same as the /quit command.
    stdin === undefined
      ? { interactive: true, exitOnCtrlC: false, kittyKeyboard: { mode: "enabled" } }
      : {
          stdin,
          stdout,
          interactive: interactive === undefined ? true : interactive,
          exitOnCtrlC: false,
          kittyKeyboard: { mode: "enabled" },
        }
  );
  return inst.waitUntilExit();
}
