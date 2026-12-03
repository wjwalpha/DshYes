/**
 * Lightweight markdown → React elements for the ink TUI.
 *
 * Supported block syntax:
 *   # / ## / ### headings, > blockquote, - /* bullets, 1. numbered,
 *   ``` fenced code blocks, plain paragraphs.
 * Supported inline syntax: `code`, **bold**, *italic*, ~~strike~~, [text](url)
 *
 * Supported additions: GFM tables (cell-padded columns), images (labeled fallback card),
 * horizontal rules, mermaid fences (labeled source card — no real renderer).
 * Not fully supported: nested lists, real LaTeX math, real image rendering, real mermaid.
 */
import React from "react";
import { Box, Text } from "ink";
import { THEME, BRAND } from "./styles.mjs";

function pushInlineText(nodes, plain, keyPrefix, iRef) {
  if (!plain) return;
  nodes.push(React.createElement(Text, { key: `${keyPrefix}-t${iRef.i++}` }, plain));
}

const MATH_SUPER = { "0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","+":"⁺","-":"⁻","=":"⁼","(":"⁽",")":"⁾","{":"{","}":"}" };
const MATH_SUB = { "0":"₀","1":"₁","2":"₂","3":"₃","4":"₄","5":"₅","6":"₆","7":"₇","8":"₈","9":"₉","+":"₊","-":"₋","=":"₌","(":"₍",")":"₎" };
function renderMath(raw) {
  // $...$ inline math → bounded unicode transform:
  //   rac{a}{b} → (a/b) · ^n → superscript digits · _n → subscript digits · ^{...} removed
  //   everything else kept verbatim. Rendered as italic text (NOT a real LaTeX engine).
  let t = raw.startsWith("$$") ? raw.slice(2, -2) : raw.slice(1, -1);
  t = t.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1/$2)");
  t = t.replace(/\\mathrm\{([^{}]+)\}/g, "$1");
  t = t.replace(/\\operatorname\{([^{}]+)\}/g, "$1");
  t = t.replace(/\\left|\\right/g, "");
  t = t.replace(/\^\{([^{}]+)\}/g, (_, g) => [...g].map(c => MATH_SUPER[c] || c).join(""));
  t = t.replace(/\^([0-9+\-*/=()])/g, (_, c) => MATH_SUPER[c] || c);
  t = t.replace(/_\{([^{}]+)\}/g, (_, g) => [...g].map(c => MATH_SUB[c] || c).join(""));
  t = t.replace(/_([0-9+\-*/=()])/g, (_, c) => MATH_SUB[c] || c);
  t = t.replace(/\\[a-zA-Z]+(?=\s|$|[^a-zA-Z])/g, m => m.slice(1)); // \alpha → alpha (honest text fallback)
  t = t.replace(/\\?!([^])/g, "$1");
  return t;
}

function pushInlineToken(nodes, raw, key, muted) {
  if (raw.startsWith("$") && raw.endsWith("$") && raw.length >= 2) {
    nodes.push(React.createElement(Text, { key, italic: true, color: muted ? THEME.fgMuted : THEME.accent }, renderMath(raw)));
    return;
  }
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
  const img = raw.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if (img) {
    nodes.push(
      React.createElement(
        Text,
        { key, color: THEME.fgDim },
        "\u{1F5BC} IMAGE (terminal cannot render): " + img[1] + "\n        " + img[2],
      ),
    );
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
  const re = /(\$\$[^$]+\$\$|\$[^$\n]+\$|!\[[^\]]*\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;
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

function parseTableRow(line) {
  let l = line.trim();
  if (l.startsWith("|")) l = l.slice(1);
  if (l.endsWith("|")) l = l.slice(0, -1);
  return l.split("|").map((c) => c.trim());
}

function isTableRowLine(l) {
  return /^\s*\|.*\|\s*$/.test(l);
}

function isTableSeparatorLine(l) {
  return /^\s*\|?(?:\s*:?-+:?\s*\|)*\s*:?-+:?\s*\|?\s*$/.test(l) && l.includes("-");
}

function renderTable(header, body, widths, keyBase, muted) {
  const accentColor = muted ? THEME.fgMuted : THEME.accent;
  const pad = (c, w) => String(c ?? "").padEnd(w);
  const headerRow = header.map((c, i) => pad(c, widths[i])).join("  ");
  const rows = [headerRow, ...body.map((r) => r.map((c, i) => pad(c, widths[i])).join("  "))];
  const separator = "─".repeat(Math.min(80, header.reduce((sum, _, i) => sum + widths[i] + 2, 0) + 1));
  return React.createElement(
    Box,
    { key: `table-${keyBase}`, flexDirection: "column", paddingX: 1 },
    React.createElement(Text, { color: accentColor, bold: true }, rows[0]),
    React.createElement(Text, { color: THEME.borderDim }, separator),
    ...rows.slice(1).map((r, idx) => React.createElement(Text, { key: `tr-${idx}`, color: muted ? THEME.fgMuted : THEME.fg }, r)),
  );
}

function renderMermaidCard(codeLines, fenceKey, lines) {
  const accentColor = THEME.fgDim;
  return React.createElement(
    Box,
    { key: `mermaid-${fenceKey}`, flexDirection: "column", paddingX: 1, borderStyle: "single", borderColor: THEME.borderDim },
    React.createElement(Text, { color: accentColor, italic: true }, "\u{1F9D2} Mermaid \u2014 \u672C\u7AEF\u4E0D\u80FD\u6E32\u67D3, \u4EE5\u4E0B\u662F\u6E90\u7801:"),
    ...codeLines.map((cl, idx) => React.createElement(Text, { key: `mc-${idx}`, color: THEME.fgMuted }, `  ${cl}`)),
  );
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

  let pendingBlank = false;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      // Blank lines become a spacer row between blocks (dialogue-like).
      pendingBlank = true;
      i++;
      continue;
    }
    if (pendingBlank && nodes.length > 0) {
      nodes.push(React.createElement(Text, { key: `blank-${key++}`, color: THEME.fgMuted }, " "));
      pendingBlank = false;
    }

    // Horizontal rule (--- / *** / ___)
    if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      nodes.push(
        React.createElement(Box, { key: `hr-${key++}`, paddingX: 1, marginY: 0 },
          React.createElement(Text, { color: THEME.fgMuted }, "\u{2500}".repeat(48)),
        ),
      );
      i++;
      continue;
    }

    // Table (contiguous pipe-lines + separator)
    if (isTableRowLine(line) && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      const header = parseTableRow(line);
      const body = [];
      let j = i + 2;
      while (j < lines.length && isTableRowLine(lines[j])) {
        body.push(parseTableRow(lines[j]));
        j++;
      }
      const cols = header.length;
      const widths = [];
      for (let c = 0; c < cols; c++) {
        let w = (header[c] || "").length;
        for (const row of body) w = Math.max(w, (row[c] || "").length);
        widths.push(Math.min(Math.max(w, 3), 34));
      }
      nodes.push(renderTable(header, body, widths, key++, muted));
      i = j;
      continue;
    }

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
      if (fence === "mermaid") {
        nodes.push(renderMermaidCard(codeLines, key++, lines));
        continue;
      }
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

    // Plain paragraph (one or more lines, kept line-by-line).
    // Official dsh-tui renders paragraph lines verbatim (marked tokens, no
    // merge); we preserve the same contract — each source line becomes its own
    // row so help/history messages wrap the way a dialogue does.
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
        { key: `p-${key++}`, flexDirection: "column" },
        ...paragraph.map((pline, idx) =>
          React.createElement(
            Box,
            { key: `p-${key}-${idx}`, flexDirection: "row", flexShrink: 1 },
            ...renderInlineWrap([], pline, `p-${key}-${idx}`, muted),
          ),
        ),
      ),
    );
  }

  return nodes;
}
