import React, { useEffect, useRef, useState } from "react";
import { Box, Text, useInput } from "ink";
import { THEME, BRAND } from "../styles.mjs";

/**
 * Multi-line prompt input with:
 *  - Enter submit / Shift+Enter newline / Tab completion / Esc (ignored, handled by App)
 *  - Up/Down history + cursor movement (arrows at line boundaries)
 *  - Alt+Left/Right word movement
 *  - Ctrl+U delete to line start
 *  - Slash (/) and @ session completion lists
 *  - Blinking cursor
 */
export function PromptInput({
  value,
  onValueChange,
  onSubmit,
  onHistoryPrev,
  onHistoryNext,
  historyIndex, // null when at current line
  suggestions = [],
  hint,
}) {
  const [cursor, setCursor] = useState(value.length);
  const [blinkOn, setBlinkOn] = useState(true);
  const [suggestionsUsed, setSuggestionsUsed] = useState(-1); // -1 = no selection, 0..n-1 = chosen index
  const pendingCursorRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setBlinkOn(b => !b), 530);
    return () => clearInterval(t);
  }, []);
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
    // Word movement over whitespace/punctuation: skip a group of non-space chars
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

  const lineStartOfCursor = () => {
    const nl = value.lastIndexOf("\n", Math.max(0, cursor - 1));
    if (nl === -1) return 0;
    return nl + 1;
  };

  const moveCursorUp = () => {
    const nl = value.lastIndexOf("\n", cursor - 1);
    if (nl === -1) { onHistoryPrev && onHistoryPrev(); return; }
    setCursor(nl); // cursor now on the newline -> rendered as end-of-line cursor
  };

  const moveCursorDown = () => {
    const nl = value.indexOf("\n", cursor);
    if (nl === -1) { onHistoryNext && onHistoryNext(); return; }
    // Move to start of the next line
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
    const before = value.slice(0, cursor);
    // replace trailing partial token (after last space or position after @/~)
    const lastSep = Math.max(before.lastIndexOf(" "), before.lastIndexOf("@"));
    const head = lastSep === -1 ? "" : before.slice(0, lastSep + 1);
    const next = head + s;
    setValueAndCursor(next, next.length);
    setSuggestionsUsed(-1);
  };

  // Filter visible suggestions by current prefix.
  const prefix = value.slice(0, cursor);
  const isSlash = prefix.startsWith("/");
  const isAt = prefix.startsWith("@") && !prefix.includes(" ");
  let visible = suggestions;
  if (isSlash) {
    const frag = prefix.slice(1);
    visible = suggestions.filter(s => s.toLowerCase().startsWith(frag.toLowerCase()));
  } else if (isAt) {
    const frag = prefix.slice(1);
    visible = suggestions.filter(s => s.toLowerCase().startsWith(frag.toLowerCase()));
  } else {
    visible = [];
  }

  useInput((input, key) => {
    // Escape/interrupt: App handles.
    if (key.escape) return;

    if (key.return && !key.shift) {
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
      const next = (suggestionsUsed + 1) % visible.length;
      setSuggestionsUsed(next);
      applySuggestion(visible[next]);
      return;
    }

    if (key.upArrow && key.meta) {
      onHistoryPrev && onHistoryPrev();
      return;
    }
    if (key.downArrow && key.meta) {
      onHistoryNext && onHistoryNext();
      return;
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
    if (key.ctrl && (input === "l" || input === "L")) {
      // handled by App (redraw) — ignore here
      return;
    }

    // regular input
    if (input && !key.ctrl && !key.meta) {
      // Insert literally (plain ASCII or CJK). Allow newline only via Shift+Enter.
      if (input === "\n") return;
      insertAtCursor(input);
    }
  });

  // Render multi-line: split into lines; cursor position is a global index.
  const isCursorOnNewline = value[cursor] === "\n";
  const linesBefore = value.slice(0, cursor).split("\n");
  const cursorLineIdx = linesBefore.length - 1;
  const cursorColInLine = linesBefore[cursorLineIdx].length;
  const allLines = value.split("\n");

  const rows = [];
  for (let li = 0; li < allLines.length; li++) {
    const isFirst = li === 0;
    const lineText = allLines[li];
    const isCursorLine = li === cursorLineIdx;
    const leftPad = isFirst ? "\u276f " : "  ";
    if (isCursorLine && isCursorOnNewline) {
      rows.push(
        React.createElement(
          Box,
          { key: li, flexDirection: "row" },
          React.createElement(Text, { color: THEME.accent }, leftPad),
          React.createElement(Text, { color: THEME.prompt, bold: true }, lineText),
          React.createElement(Text, { inverse: true }, blinkOn ? " " : " "),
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
          React.createElement(Text, { inverse: true }, blinkOn ? (lineCursorChar || " ") : " "),
          React.createElement(Text, { color: THEME.prompt, bold: true }, afterText),
        ),
      );
    } else {
      rows.push(
        React.createElement(
          Box,
          { key: li, flexDirection: "row" },
          React.createElement(Text, { color: THEME.accent }, leftPad),
          React.createElement(Text, { color: THEME.prompt, bold: true }, lineText),
        ),
      );
    }
  }

  return React.createElement(
    Box,
    { flexDirection: "column", paddingX: 1 },
    ...rows,
    visible.length > 0
      ? React.createElement(
          Box,
          { key: "suggestions", flexDirection: "column", borderStyle: "single", borderColor: THEME.borderDim, paddingX: 1 },
          ...visible.slice(0, 6).map((s, i) =>
            React.createElement(
              Box,
              { key: i, flexDirection: "row" },
              React.createElement(Text, {
                color: i === suggestionsUsed ? THEME.accent : THEME.fgMuted,
                bold: i === suggestionsUsed,
              }, (i === suggestionsUsed ? "▸ " : "  ") + s),
            ),
          ),
        )
      : null,
    hint ? React.createElement(Text, { key: "hint", color: THEME.fgMuted }, `  ${hint}`) : null,
  );
}