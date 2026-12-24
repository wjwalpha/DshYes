// vim.mjs — vi-style key handling for the composer (normal/insert modes).
// Pure functions over {value, cursor, mode}; no React, no ink imports.
// `mode` is "insert" (default) or "normal". Up is "k", down is "j".

export function isWordChar(ch) {
  return ch != null && /[\w\u4e00-\u9fff\u3400-\u4dbf._*+/~-]/.test(ch);
}

export function lineStartOf(value, cursor) {
  const nl = value.lastIndexOf("\n", Math.max(0, cursor - 1));
  return nl === -1 ? 0 : nl + 1;
}

export function lineEndOf(value, cursor) {
  const nl = value.indexOf("\n", cursor);
  return nl === -1 ? value.length : nl;
}

export function lineCountOf(value) {
  return value.split("\n").length;
}

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

/** Move to the next/previous word start around cursor (normal mode w/b). */
export function moveWord(value, cursor, dir) {
  let pos = cursor;
  if (dir > 0) {
    // skip leading whitespace, the word, then trailing whitespace -> word start
    while (pos < value.length && /\s/.test(value[pos])) pos++;
    while (pos < value.length && !/\s/.test(value[pos])) pos++;
    while (pos < value.length && /\s/.test(value[pos])) pos++;
  } else {
    while (pos > 0 && /\s/.test(value[pos - 1])) pos--;
    while (pos > 0 && !/\s/.test(value[pos - 1])) pos--;
  }
  return clamp(pos, 0, value.length);
}

export function handleVimKey(state, input, key) {
  const { value, cursor, mode, pendingD } = state;
  let next = { value, cursor, mode, pendingD: false };

  if (mode !== "normal") return next; // insert mode: caller handles typing

  // Esc in normal mode = no-op (idempotent, ignores pending)
  if (key && key.escape) return next;

  const keyName = input; // raw input string
  const k = keyName.toLowerCase();

  // pending second key for dd (delete line)
  if (pendingD) {
    if (k === "d") {
      // delete current line
      const start = lineStartOf(value, cursor);
      const end = lineEndOf(value, cursor);
      const nextValue = value.slice(0, start) + value.slice(end + 1);
      return { value: nextValue, cursor: start, mode: "normal", pendingD: false };
    }
    // other key: cancel pendingD
    next.pendingD = false;
  }

  if (k === "i") return { value, cursor, mode: "insert", pendingD: false };
  if (k === "a") return { value, cursor: clamp(cursor + 1, 0, value.length), mode: "insert", pendingD: false };
  if (k === "A") { const e = lineEndOf(value, cursor); return { value, cursor: e, mode: "insert", pendingD: false }; }
  if (k === "I") { const s = lineStartOf(value, cursor); return { value, cursor: s, mode: "insert", pendingD: false }; }
  if (k === "o") { const e = lineEndOf(value, cursor); const nextValue = value.slice(0, e) + "\n" + value.slice(e); return { value: nextValue, cursor: e + 1, mode: "insert", pendingD: false }; }
  if (k === "O") { const s = lineStartOf(value, cursor); const nextValue = value.slice(0, s) + "\n" + value.slice(s); return { value: nextValue, cursor: s, mode: "insert", pendingD: false }; }
  if (k === "x") {
    if (cursor < value.length) {
      const nextValue = value.slice(0, cursor) + value.slice(cursor + 1);
      return { value: nextValue, cursor, mode: "normal", pendingD: false };
    }
    return { value, cursor, mode: "normal", pendingD: false };
  }
  if (k === "D") {
    const e = lineEndOf(value, cursor);
    const nextValue = value.slice(0, cursor) + value.slice(e);
    return { value: nextValue, cursor, mode: "normal", pendingD: false };
  }
  if (k === "0" || k === "$") {
    const s = k === "0" ? lineStartOf(value, cursor) : lineEndOf(value, cursor);
    return { value, cursor: s, mode: "normal", pendingD: false };
  }
  // raw input: 'g' is case-folded so 'gg'/'G' must be checked against the raw key
  if (input === "gg") {
    return { value, cursor: 0, mode: "normal", pendingD: false };
  }
  if (input === "G") {
    return { value, cursor: value.length, mode: "normal", pendingD: false };
  }
  if (k === "w") return { value, cursor: moveWord(value, cursor, 1), mode: "normal", pendingD: false };
  if (k === "b") return { value, cursor: moveWord(value, cursor, -1), mode: "normal", pendingD: false };
  if (k === "j") {
    const nl = value.indexOf("\n", cursor);
    if (nl === -1) return { value, cursor, mode: "normal", pendingD: false };
    const lineStart = lineStartOf(value, cursor);
    const col = cursor - lineStart;
    const nextLineStart = nl + 1;
    const nextLineEnd = lineEndOf(value, nextLineStart);
    return { value, cursor: clamp(nextLineStart + col, nextLineStart, nextLineEnd), mode: "normal", pendingD: false };
  }
  if (k === "k") {
    const nl = value.lastIndexOf("\n", Math.max(0, cursor - 1));
    if (nl === -1) return { value, cursor, mode: "normal", pendingD: false };
    const lineStart = lineStartOf(value, cursor);
    const col = cursor - lineStart;
    const prevLineStart = lineStartOf(value, nl);
    const prevLineEnd = nl;
    return { value, cursor: clamp(prevLineStart + col, prevLineStart, prevLineEnd), mode: "normal", pendingD: false };
  }
  if (k === "h") return { value, cursor: clamp(cursor - 1, 0, value.length), mode: "normal", pendingD: false };
  if (k === "l") return { value, cursor: clamp(cursor + 1, 0, value.length), mode: "normal", pendingD: false };
  if (k === "d") return { ...next, pendingD: true };
  if (k === "c") return { value, cursor, mode: "normal", pendingD: false }; // reserved (cc/c$)
  if (key && key.return) return next; // Enter in normal mode: no-op
  if (key && key.leftArrow) return { value, cursor: clamp(cursor - 1, 0, value.length), mode: "normal", pendingD: false };
  if (key && key.rightArrow) return { value, cursor: clamp(cursor + 1, 0, value.length), mode: "normal", pendingD: false };
  if (key && key.upArrow) {
    return handleVimKey({ ...next, cursor, pendingD: false }, "k", null);
  }
  if (key && key.downArrow) {
    return handleVimKey({ ...next, cursor, pendingD: false }, "j", null);
  }
  if (key && key.backspace) return { value, cursor, mode: "normal", pendingD: false }; // no-op
  return next;
}
