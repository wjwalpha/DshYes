/**
 * Lightweight markdown → React elements for the ink TUI.
 *
 * Supported block syntax:
 *   # / ## / ### headings, > blockquote, - /* bullets, 1. numbered,
 *   ``` fenced code blocks, plain paragraphs.
 * Supported inline syntax: `code`, **bold**, *italic*, ~~strike~~, [text](url)
 *
 * Not supported (rendered as plain text): tables, images, horizontal rules,
 * nested lists. This is enough for agent output and degrades gracefully.
 */
import React from "react";
import { Box, Text } from "ink";
import { THEME, BRAND } from "./styles.mjs";

function pushInlineText(nodes, plain, keyPrefix, iRef) {
  if (!plain) return;
  nodes.push(React.createElement(Text, { key: `${keyPrefix}-t${iRef.i++}` }, plain));
}

function pushInlineToken(nodes, raw, key, muted) {
  if (raw.startsWith("`") && raw.endsWith("`") && raw.length >= 2) {
    nodes.push(React.createElement(Text, { key, color: BRAND.accent }, raw.slice(1, -1)));
    return;
  }
  if (raw.startsWith("**") && raw.endsWith("**") && raw.length >= 4) {
    nodes.push(React.createElement(Text, { key, bold: true, color: muted ? THEME.fgMuted : THEME.fg }, raw.slice(2, -2)));
    return;
  }
  if (raw.startsWith("~~") && raw.endsWith("~~") && raw.length >= 4) {
    nodes.push(React.createElement(Text, { key, strikethrough: true, color: THEME.fgMuted }, raw.slice(2, -2)));
    return;
  }
  if (raw.startsWith("*") && raw.endsWith("*") && raw.length >= 4 && !raw.startsWith("**")) {
    nodes.push(React.createElement(Text, { key, italic: true, color: THEME.fgDim }, raw.slice(1, -1)));
    return;
  }
  const link = raw.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (link) {
    nodes.push(
      React.createElement(
        Text,
        { key, color: THEME.accent },
        link[1] + " " + "(" + link[2] + ")",
      ),
    );
    return;
  }
  nodes.push(React.createElement(Text, { key }, raw));
}

export function renderInline(text, { muted = false, keyPrefix = "i" } = {}) {
  const nodes = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let i = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) pushInlineText(nodes, text.slice(last, m.index), keyPrefix, { i: i++ });
    pushInlineToken(nodes, m[0], `${keyPrefix}-${i++}`, muted);
    last = m.index + m[0].length;
  }
  if (last < text.length) pushInlineText(nodes, text.slice(last), keyPrefix, { i: i++ });
  return nodes;
}

function renderInlineWrap(nodes, text, keyPrefix, muted) {
  return renderInline(text, { muted, keyPrefix });
}

/**
 * Render a block of markdown source. Returns an array of React nodes —
 * one per block (heading/paragraph/list/blockquote/code-block).
 */
export function renderMarkdown(text, { muted = false } = {}) {
  if (!text) return [];
  const nodes = [];
  const lines = text.split(/\r?\n/);
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    // Fenced code block
    if (/^\s*```/.test(line)) {
      const fence = (line.match(/^\s*```(\w*)/) || [])[1] || "";
      const codeLines = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      nodes.push(
        React.createElement(
          Box,
          { key: `code-${key++}`, flexDirection: "column", paddingX: 1, borderStyle: "single", borderColor: THEME.borderDim },
          fence ? React.createElement(Text, { color: THEME.fgMuted }, `  ${fence} `) : null,
          ...codeLines.map((cl, idx) =>
            React.createElement(Text, { key: `cl-${idx}`, color: THEME.tool }, `  ${cl}`),
          ),
        ),
      );
      continue;
    }

    // Heading
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      nodes.push(
        React.createElement(
          Box,
          { key: `h-${key++}`, marginTop: level <= 2 ? 1 : 0 },
          React.createElement(Text, { color: BRAND.accent, bold: true }, "#".repeat(level) + " " + h[2]),
        ),
      );
      i++; continue;
    }

    // Blockquote
    if (/^\s*>/.test(line)) {
      const blockLines = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        blockLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      nodes.push(
        React.createElement(
          Box,
          { key: `bq-${key++}`, borderLeft: true, borderLeftColor: THEME.fgMuted, paddingX: 1 },
          React.createElement(Text, { color: THEME.fgDim, italic: true }, blockLines.join(" ")),
        ),
      );
      continue;
    }

    // Bullet / numbered list
    if (/^\s*(?:[-*]|\d+\.)\s+/.test(line)) {
      const isNumbered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      nodes.push(
        React.createElement(
          Box,
          { key: `li-${key++}`, flexDirection: "column", paddingLeft: 2 },
          ...items.map((item, idx) =>
            React.createElement(
              Box,
              { key: `li-${idx}`, flexDirection: "row" },
              React.createElement(Text, { color: THEME.fgMuted }, isNumbered ? `${idx + 1}. ` : "• "),
              ...renderInlineWrap([], item, `li-${key}-${idx}`, muted),
            ),
          ),
        ),
      );
      continue;
    }

    // Plain paragraph (single line)
    const paragraph = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i];
      if (!next.trim()) break;
      if (/^(#{1,4}\s|\s*>|\s*(?:[-*]|\d+\.)\s|\s*```)/.test(next)) break;
      paragraph.push(next);
      i++;
    }
    nodes.push(
      React.createElement(
        Box,
        { key: `p-${key++}`, flexDirection: "row" },
        ...renderInlineWrap([], paragraph.join(" "), `p-${key}`, muted),
      ),
    );
  }

  return nodes;
}
