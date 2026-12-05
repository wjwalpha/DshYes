import React, { useEffect, useRef, useState } from "react";
import { Box, Text, useInput } from "ink";
import { THEME, BRAND } from "../styles.mjs";
import { findMentions } from "../mention.mjs";
import { handleVimKey } from "../vim.mjs";

/**
 * Multi-line prompt input with:
 *  - Enter submit / Shift+Enter newline / Tab completion / Esc (ignored, handled by App)
 *  - Suggestion list open: ↑/Down select (wrap), Enter confirms the highlighted
 *    item instead of submitting, digits 1-9 quick-pick the nth item (a digit
 *    that indexes nothing falls through to text input)
 *  - Up/Down history + cursor movement (arrows at line boundaries, list closed)
 *  - Alt+Left/Right word movement
 *  - Ctrl+U delete to line start
 *  - Slash (/) and @ file completion lists (fuzzy, cwd-root)
 *  - Vim mode: normal (default insert). i/a/A/I/o/O/cc/x/dd/D/w/b/h/j/k/l/gg/G/0/$/Esc
 *  - Blinking cursor
 */
function parseModifiers(mod) {
  // xterm modifyOtherKeys wire encoding: param is 1-indexed, same bit order
  // as the kitty protocol after the -1 shift (shift=2/ctrl=4/alt=2 semantics
  // — normalize to our flags).
  const m = mod - 1;
  return {
    shift: !!(m & 1),
    meta: !!(m & 2),
    ctrl: !!(m & 4),
  };
}

export function suggestionStartIndex(visible, selected, max) {
  if (visible.length <= max) return 0;
  const sel = selected < 0 || selected >= visible.length ? 0 : selected;
  const half = Math.floor(max / 2);
  return Math.min(Math.max(0, sel - half), visible.length - max);
}

/** ↑/↓ selection movement within a suggestion list (wrap-around). dir: +1 down, -1 up. */
export function moveSelection(dir, sel, len) {
  if (len <= 0) return -1;
  const cur = sel >= 0 && sel < len ? sel : -1;
  if (dir > 0) return cur === -1 ? 0 : (cur + 1) % len;
  return cur === -1 ? len - 1 : (cur - 1 + len) % len;
}

/** Digit quick-pick: "1"-"9" indexing a visible item → 0-based idx, else -1. */
export function quickPick(input, visibleLen) {
  if (!input || input.length !== 1 || input < "1" || input > "9") return -1;
  const idx = Number(input) - 1;
  return idx < visibleLen ? idx : -1;
}

export function PromptInput({
  value,
  onValueChange,
  onSubmit,
  onHistoryPrev,
  onHistoryNext,
  historyIndex,
  suggestions = [],
  hint,
  cwd,
  vimMode = "insert",
  onVimModeChange,
  locked = false,
  loadSessionCandidates,
}) {
  const [cursor, setCursor] = useState(value.length);
  // Cursor is rendered statically (no blink interval) — blinking every 530ms makes ink re-emit the whole frame ~every 0.5s, which reads as flicker.
  const blinkOn = true;
  const [suggestionsUsed, setSuggestionsUsed] = useState(-1);
  const [pendingD, setPendingD] = useState(false);
  const pendingCursorRef = useRef(null);
  const [mentionList, setMentionList] = useState([]);
  const [sessionMentions, setSessionMentions] = useState([]);

  useEffect(() => {
    if (pendingCursorRef.current !== null) {
      setCursor(pendingCursorRef.current);
      pendingCursorRef.current = null;
    } else {
      setCursor(value.length);
    }
    setSuggestionsUsed(-1);
  }, [value]);

  const setValueAndCursor = (next, nextCursor) => {
    pendingCursorRef.current = nextCursor;
    onValueChange(next);
  };

  const insertAtCursor = (text) => {
    const before = value.slice(0, cursor);
    const after = value.slice(cursor);
    const next = before + text + after;
    setValueAndCursor(next, cursor + text.length);
  };

  const moveCursor = (n) => {
    const next = Math.max(0, Math.min(value.length, cursor + n));
    setCursor(next);
  };

  const moveWord = (dir) => {
    let pos = cursor;
    if (dir > 0) {
      while (pos < value.length && /\s/.test(value[pos])) pos++;
      while (pos < value.length && !/\s/.test(value[pos])) pos++;
    } else {
      while (pos > 0 && /\s/.test(value[pos - 1])) pos--;
      while (pos > 0 && !/\s/.test(value[pos - 1])) pos--;
    }
    setCursor(pos);
  };

  const moveCursorUp = () => {
    const nl = value.lastIndexOf("\n", cursor - 1);
    if (nl === -1) { onHistoryPrev && onHistoryPrev(); return; }
    setCursor(nl);
  };

  const moveCursorDown = () => {
    const nl = value.indexOf("\n", cursor);
    if (nl === -1) { onHistoryNext && onHistoryNext(); return; }
    setCursor(nl + 1);
  };

  const deleteToLineStart = () => {
    const nl = value.lastIndexOf("\n", Math.max(0, cursor - 1));
    const lineStart = nl === -1 ? 0 : nl + 1;
    const next = value.slice(0, lineStart) + value.slice(cursor);
    setValueAndCursor(next, lineStart);
  };

  const applySuggestion = (s) => {
    if (!s) return;
    // String items (slash commands, file mentions) or { label, value } objects
    // (@session mentions insert the full reference string, display the label).
    const insert = typeof s === "string" ? s : (s.value ?? s.label ?? "");
    if (!insert) return;
    const before = value.slice(0, cursor);
    const atIdx = before.lastIndexOf("@");
    let head;
    if (insert.startsWith("@") && atIdx !== -1) {
      // @mention-style value already carries its leading "@" — replace the whole
      // token (otherwise head keeps the typed "@" and we get "@@[...]").
      head = before.slice(0, atIdx);
    } else {
      const lastSep = Math.max(before.lastIndexOf(" "), before.lastIndexOf("@"));
      head = lastSep === -1 ? "" : before.slice(0, lastSep + 1);
    }
    const next = head + insert;
    setValueAndCursor(next, next.length);
    setSuggestionsUsed(-1);
  };

  // --- completion state ---
  const prefix = value.slice(0, cursor);
  const isSlash = prefix.startsWith("/") && !prefix.slice(1).includes(" ");

  // @ mention: the last @ on the line, after the last space/newline
  const lastAt = prefix.lastIndexOf("@");
  const lastSpace = Math.max(prefix.lastIndexOf(" "), prefix.lastIndexOf("\n"));
  const mentionPath = lastAt > lastSpace && lastAt !== -1 ? prefix.slice(lastAt + 1) : null;

  // Recompute mention list when context or cwd changes (defer when slash)
  useEffect(() => {
    setSuggestionsUsed(-1);
    if (mentionPath == null) { setMentionList([]); return; }
    // Debounce: don't sync on every keystroke, cheap enough for cwd <=400 files
    try {
      setMentionList(findMentions(cwd || process.cwd(), mentionPath, { limit: 6 }));
    } catch {
      setMentionList([]);
    }
  }, [mentionPath, cwd]);

  // @session candidates (sessionReferenceResolver via App): fetched whenever
  // the mention query changes; items are { label, value, hint } objects and
  // are merged AHEAD of file mentions.
  useEffect(() => {
    if (mentionPath == null || !loadSessionCandidates) { setSessionMentions([]); return; }
    let alive = true;
    const q = mentionPath;
    Promise.resolve(loadSessionCandidates(q))
      .then((items) => { if (alive) setSessionMentions(Array.isArray(items) ? items : []); })
      .catch(() => { if (alive) setSessionMentions([]); });
    return () => { alive = false; };
  }, [mentionPath, loadSessionCandidates]);

  let visible = [];
  if (isSlash) {
    const frag = prefix.slice(1);
    visible = suggestions.filter(s => s.slice(1).toLowerCase().startsWith(frag.toLowerCase()));
  } else if (mentionPath != null) {
    visible = [...sessionMentions, ...mentionList];
  }

  // Suggestion-list key handling (list open only): ↑/↓ move `suggestionsUsed`
  // (selection), Enter confirms the highlighted item instead of submitting,
  // digits 1-9 quick-pick the nth item. -1 = nothing highlighted → Enter
  // falls back to plain submit.
  const validSel = suggestionsUsed >= 0 && suggestionsUsed < visible.length ? suggestionsUsed : -1;
  const confirmSelection = () => {
    if (visible.length === 0 || validSel === -1) return false;
    applySuggestion(visible[validSel]);
    return true;
  };

  useInput((input, key) => {
    // Question card owns the keyboard while it is pending (App.mjs also
    // handles ↑/↓/digits/Enter there). Without this lock, ↑/↓ would ALSO
    // fall through to cursor/history navigation here (single-line text
    // makes moveCursorUp/Down call onHistoryPrev/Next), swapping the input
    // content while the user selects an option.
    if (locked) return;
    // Vim normal mode: intercept everything first
    if (vimMode === "normal") {
      const next = handleVimKey({ value, cursor, mode: "normal", pendingD }, input, key);
      if (next.mode === "insert") {
        onVimModeChange && onVimModeChange("insert");
      }
      if (next.pendingD !== undefined && next.pendingD !== pendingD) setPendingD(next.pendingD);
      if (next.value !== value || next.cursor !== cursor) {
        setValueAndCursor(next.value, next.cursor);
      }
      return;
    }

    // xterm modifyOtherKeys: ESC[27;mod;code~ (Shift+Enter = ESC[27;2;13~).
    // Upstream ink cannot parse this — input arrives as the raw string.
    // Handled here so tmux/legacy xterm get Shift+Enter (kitty terminals
    // ignore this — they speak the kitty protocol instead).
    const modMatch = /^\[27;(\d+);(\d+)~$/.exec(input);
    if (modMatch) {
      const mods = parseModifiers(parseInt(modMatch[1], 10));
      if (modMatch[2] === "13") { // return
        if (mods.shift || mods.meta) {
          insertAtCursor("\n");
          return;
        }
        if (confirmSelection()) return;
        const text = value.trim();
        if (text) onSubmit(value);
        return;
      }
      return;
    }

    if (key.escape) return;

    // Ctrl+J — universal newline fallback when shift reporting is lost
    // (e.g. a terminal without kitty keyboard protocol support).
    const isCtrlJ = input === "j" && key.ctrl && !key.shift && !key.meta && !key.super;
    if (isCtrlJ) {
      insertAtCursor("\n");
      return;
    }

    // Option/Alt+Enter — newline (macOS Terminal.app fallback: ESC CR).
    if (key.return && key.meta) {
      insertAtCursor("\n");
      return;
    }
    if (key.return && !key.shift) {
      if (confirmSelection()) return;
      const text = value.trim();
      if (text) onSubmit(value);
      return;
    }
    if (key.return && key.shift) {
      insertAtCursor("\n");
      return;
    }
    if (key.return) return;

    if (key.tab) {
      if (visible.length === 0) return;
      const nextSel = (suggestionsUsed + 1) % visible.length;
      setSuggestionsUsed(nextSel);
      applySuggestion(visible[nextSel]);
      return;
    }

    if (key.upArrow && key.meta) { onHistoryPrev && onHistoryPrev(); return; }
    if (key.downArrow && key.meta) { onHistoryNext && onHistoryNext(); return; }
    if (visible.length > 0) {
      // List open: arrows drive the selection (wrap-around), not the cursor.
      if (key.upArrow) { setSuggestionsUsed(moveSelection(-1, suggestionsUsed, visible.length)); return; }
      if (key.downArrow) { setSuggestionsUsed(moveSelection(1, suggestionsUsed, visible.length)); return; }
    }
    if (key.upArrow) { moveCursorUp(); return; }
    if (key.downArrow) { moveCursorDown(); return; }

    if (key.leftArrow && key.meta) { moveWord(-1); return; }
    if (key.rightArrow && key.meta) { moveWord(1); return; }
    if (key.leftArrow) { moveCursor(-1); return; }
    if (key.rightArrow) { moveCursor(1); return; }

    if (key.backspace) {
      if (cursor > 0) {
        const next = value.slice(0, cursor - 1) + value.slice(cursor);
        setValueAndCursor(next, cursor - 1);
      }
      return;
    }
    if (key.delete) {
      if (cursor < value.length) {
        const next = value.slice(0, cursor) + value.slice(cursor + 1);
        setValueAndCursor(next, cursor);
      }
      return;
    }

    if (key.ctrl && (input === "u" || input === "U")) {
      deleteToLineStart();
      return;
    }
    if (key.ctrl && (input === "l" || input === "L")) return; // App handles redraw
    if (key.ctrl && (input === "c" || input === "C")) return; // App handles interrupt

    // Digits 1-9 quick-pick the nth visible suggestion when the list is open;
    // a digit that indexes nothing falls through to normal text input.
    if (!key.ctrl && !key.meta) {
      const pick = quickPick(input, visible.length);
      if (pick !== -1) { applySuggestion(visible[pick]); return; }
    }

    if (input && !key.ctrl && !key.meta) {
      // Bare LF (Ctrl+J as raw byte) → newline (in kitty mode Ctrl+J arrives as
      // an explicit isCtrlJ branch above, but the raw-byte path passes "\n" as-is).
      if (input === "\n") { insertAtCursor("\n"); return; }
      insertAtCursor(input);
    }
  });

  // Render multi-line: split into lines; cursor position is a global index.
  const isCursorOnNewline = value[cursor] === "\n";
  const linesBefore = value.slice(0, cursor).split("\n");
  const cursorLineIdx = linesBefore.length - 1;
  const cursorColInLine = linesBefore[cursorLineIdx].length;
  const allLines = value.split("\n");

  const modeTag = vimMode === "normal" ? "NORMAL" : "";
  const leftPad = vimMode === "normal" ? "❮ " : "❯ ";
  const rows = [];
  for (let li = 0; li < allLines.length; li++) {
    const isFirst = li === 0;
    const lineText = allLines[li];
    const isCursorLine = li === cursorLineIdx;
    if (isCursorLine && isCursorOnNewline) {
      rows.push(
        React.createElement(
          Box,
          { key: li, flexDirection: "row" },
          React.createElement(Text, { color: THEME.accent }, leftPad),
          React.createElement(Text, { color: THEME.prompt, bold: true }, lineText),
          React.createElement(Text, { inverse: true, color: THEME.cursor }, blinkOn ? " " : " "),
        ),
      );
    } else if (isCursorLine) {
      const effectiveCol = Math.min(cursorColInLine, lineText.length);
      const beforeText = lineText.slice(0, effectiveCol);
      const lineCursorChar = lineText[effectiveCol];
      const afterText = lineText.slice(effectiveCol + 1);
      rows.push(
        React.createElement(
          Box,
          { key: li, flexDirection: "row" },
          React.createElement(Text, { color: THEME.accent }, leftPad),
          React.createElement(Text, { color: THEME.prompt, bold: true }, beforeText),
          React.createElement(Text, { inverse: true, color: THEME.cursor }, blinkOn ? (lineCursorChar || " ") : " "),
          React.createElement(Text, { color: THEME.prompt, bold: true }, afterText),
        ),
      );
    } else {
      rows.push(
        React.createElement(
          Box,
          { key: li, flexDirection: "row" },
          React.createElement(Text, { color: THEME.accent }, isFirst ? leftPad : "  "),
          React.createElement(Text, { color: THEME.prompt, bold: true }, lineText),
        ),
      );
    }
  }

  const hintText = hint || (modeTag ? `${modeTag}` : null);

  const MAX_VISIBLE = 8;
  const startIdx = suggestionStartIndex(visible, suggestionsUsed, MAX_VISIBLE);
  const windowed = visible.slice(startIdx, startIdx + MAX_VISIBLE);

  return React.createElement(
    Box,
    { flexDirection: "column", paddingX: 1 },
    ...rows,
    visible.length > 0
      ? React.createElement(
          Box,
          { key: "suggestions", flexDirection: "column", borderStyle: "single", borderColor: THEME.borderDim, paddingX: 1 },
          ...windowed.map((s, i) => {
            const itemIdx = startIdx + i;
            const label = typeof s === "string" ? s : (s.label ?? s.value ?? "");
            const hint = s && typeof s === "object" && s.hint ? String(s.hint) : "";
            return React.createElement(
              Box,
              { key: itemIdx, flexDirection: "row" },
              React.createElement(Text, {
                color: itemIdx === validSel ? THEME.accent : THEME.fgMuted,
                bold: itemIdx === validSel,
              }, (itemIdx === validSel ? "▸ " : itemIdx < 9 ? `${itemIdx + 1} ` : "  ") + label),
              hint ? React.createElement(Text, { color: THEME.fgDim }, `  ${hint}`) : null,
            );
          }),
          visible.length > MAX_VISIBLE
            ? React.createElement(Text, { key: "more", color: THEME.fgDim }, `  … ${visible.length - MAX_VISIBLE} more — keep typing to narrow`)
            : null,
          React.createElement(Text, { key: "keys", color: THEME.fgDim }, "  ↑↓ 选择 · Enter/Tab 确认 · 1-9 直选"),
        )
      : null,
    hintText ? React.createElement(Text, { key: "hint", color: THEME.fgMuted }, `  ${hintText}`) : null,
  );
}
