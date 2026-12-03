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
import stringWidth from "string-width";
import { THEME, BRAND } from "./styles.mjs";

function pushInlineText(nodes, plain, keyPrefix, iRef, wrap) {
  if (!plain) return;
  const props = { key: `${keyPrefix}-t${iRef.i++}` };
  if (wrap) props.wrap = wrap;
  nodes.push(React.createElement(Text, props, plain));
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

function pushInlineToken(nodes, raw, key, muted, wrap) {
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
    nodes.push(React.createElement(Text, { key, italic: true, color: THEME.fgDim, ...(wrap ? { wrap } : {}) }, raw.slice(1, -1)));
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
  nodes.push(React.createElement(Text, { key, ...(wrap ? { wrap } : {}) }, raw));
}

export function renderInline(text, { muted = false, keyPrefix = "i", wrap } = {}) {
  const nodes = [];
  const re = /(\$\$[^$]+\$\$|\$[^$\n]+\$|!\[[^\]]*\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let i = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) pushInlineText(nodes, text.slice(last, m.index), keyPrefix, { i: i++ }, wrap);
    pushInlineToken(nodes, m[0], `${keyPrefix}-${i++}`, muted, wrap);
    last = m.index + m[0].length;
  }
  if (last < text.length) pushInlineText(nodes, text.slice(last), keyPrefix, { i: i++ }, wrap);
  return nodes;
}

/**
 * Greedy column-width wrap for terminal text. CJK-aware: stringWidth counts
 * east-asian glyphs as 2 columns. Overlong latin words and CJK text (no
 * spaces) are char-broken so they never overflow the layout budget.
 */
export function wrapColumn(text, width) {
  const w = Math.max(8, Math.floor(width));
  const src = String(text ?? "");
  if (!src) return [""];
  const out = [];
  let cur = "";
  let curW = 0;
  const tokens = src.split(/(\s+)/).filter(t => t.length > 0);
  for (const tok of tokens) {
    if (/^\s+$/.test(tok)) {
      const tw = stringWidth(tok);
      if (curW + tw <= w && cur.trim()) { cur += tok; curW += tw; }
      continue;
    }
    const tw = stringWidth(tok);
    if (tw <= w) {
      if (curW + tw <= w) { cur += tok; curW += tw; }
      else {
        if (cur.trim()) out.push(cur.trimEnd());
        cur = tok; curW = tw;
      }
      continue;
    }
    if (cur.trim()) out.push(cur.trimEnd());
    cur = ""; curW = 0;
    for (const ch of tok) {
      const cw = stringWidth(ch) || 1;
      if (curW + cw > w) { out.push(cur); cur = ch; curW = cw; }
      else { cur += ch; curW += cw; }
    }
  }
  if (cur.trim()) out.push(cur.trimEnd());
  return out.length ? out : [""];
}

const INLINE_TOKEN_RE = /(\$\$[^$]+\$\$|\$[^$\n]+\$|!\[[^\]]*\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]+\))/g;

function measureInlineToken(tok) {
  const t = String(tok);
  if (t.startsWith("**") && t.endsWith("**")) return t.slice(2, -2);
  if (t.startsWith("~~") && t.endsWith("~~")) return t.slice(2, -2);
  if (t.startsWith("*") && t.endsWith("*") && t.length >= 4) return t.slice(1, -1);
  if (t.startsWith("`") && t.endsWith("`")) return t.slice(1, -1);
  if (t.startsWith("$$") && t.endsWith("$$")) return renderMath(t);
  if (t.startsWith("$") && t.endsWith("$")) return renderMath(t);
  const img = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if (img) return "🖼 IMAGE (terminal cannot render): " + img[1] + "\n        " + img[2];
  const link = t.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (link) return link[1] + " " + "(" + link[2] + ")";
  return t;
}

/**
 * Greedy token-aware wrap for paragraphs. Splits the text into plain-text runs
 * and styled tokens (bold/italic/code/link/math/image) and packs them into
 * lines whose RENDERED width fits `width`. Styled tokens are atomic (never
 * split mid-token); overlong plain runs are char-broken.
 */
function wrapParagraphTokens(text, width) {
  const w = Math.max(8, Math.floor(width));
  const pieces = [];
  let last = 0;
  let m;
  const re = new RegExp(INLINE_TOKEN_RE.source, "g");
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) pieces.push({ tok: text.slice(last, m.index), plain: true });
    pieces.push({ tok: m[0], plain: false });
    last = m.index + m[0].length;
  }
  if (last < text.length) pieces.push({ tok: text.slice(last), plain: true });

  const lines = [];
  let cur = [];
  let curW = 0;
  const flush = () => { if (cur.length) { lines.push(cur); cur = []; curW = 0; } };

  for (const p of pieces) {
    if (!p.plain) {
      const rendered = measureInlineToken(p.tok);
      const rw = stringWidth(rendered) || 1;
      if (rendered.includes("\n")) { flush(); lines.push([{ tok: p.tok, plain: false }]); continue; } // multi-line token (image) — block
      if (rw > w) { flush(); lines.push([{ tok: p.tok, plain: false }]); continue; }
      if (curW + rw <= w) { cur.push(p); curW += rw; }
      else { flush(); cur = [p]; curW = rw; }
      continue;
    }
    const words = p.tok.split(/(\s+)/).filter((t) => t.length > 0);
    for (const wtoken of words) {
      if (/^\s+$/.test(wtoken)) {
        const tw = stringWidth(wtoken);
        if (cur.length && curW + tw <= w) { cur.push({ tok: wtoken, plain: true }); curW += tw; }
        continue;
      }
      const tw = stringWidth(wtoken) || 1;
      if (tw > w) {
        // Overlong word (no spaces): stream char-by-char so the current line
        // keeps its existing content until it is genuinely full.
        for (const ch of wtoken) {
          const cw = stringWidth(ch) || 1;
          if (curW + cw > w) {
            flush();
            cur = [{ tok: ch, plain: true }];
            curW = cw;
          } else {
            cur.push({ tok: ch, plain: true });
            curW += cw;
          }
        }
        continue;
      }
      if (curW + tw <= w) { cur.push({ tok: wtoken, plain: true }); curW += tw; }
      else { flush(); cur = [{ tok: wtoken, plain: true }]; curW = tw; }
    }
  }
  flush();
  return lines;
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
export function renderMarkdown(text, { muted = false, width = 80 } = {}) {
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
          ...items.map((item, idx) => {
            const markerText = isNumbered ? `${idx + 1}. ` : "• ";
            const bodyIndent = markerText.length;
            const itemWidth = Math.max(8, width - 2 /* paddingLeft */ - bodyIndent);
            const wrapped = wrapColumn(item, itemWidth);
            const firstRow = React.createElement(
              Box,
              { key: `li-${idx}-0`, flexDirection: "row" },
              React.createElement(Text, { color: THEME.fgMuted }, markerText),
              ...renderInlineWrap([], wrapped[0], `li-${key}-${idx}-0`, muted, "truncate"),
            );
            // renderInlineWrap output lines are already column-fit; ensure the
            // last inline Text wraps truncate so ink never re-wraps them.
            const contRows = wrapped.slice(1).map((wLine, wIdx) =>
              React.createElement(
                Box,
                { key: `li-${idx}-${wIdx + 1}`, flexDirection: "row" },
                React.createElement(Text, { color: muted ? THEME.fgMuted : THEME.fg, wrap: "truncate" }, " ".repeat(bodyIndent) + wLine),
              ),
            );
            return React.createElement(
              Box,
              { key: `li-${idx}-wrap`, flexDirection: "column" },
              firstRow,
              ...contRows,
            );
          }),
        ),
      );
      continue;
    }

    // Plain paragraph (one or more lines, kept line-by-line).
    const paragraph = [line];
    i++;
    while (i < lines.length) {
      const next = lines[i];
      if (!next.trim()) break;
      if (/^(#{1,4}\s|\s*>|\s*(?:[-*]|\d+\.)\s|\s*```)/.test(next)) break;
      paragraph.push(next);
      i++;
    }
    const paraWidth = Math.max(8, width - 3); // glyph + slack
    nodes.push(
      React.createElement(
        Box,
        { key: `p-${key++}`, flexDirection: "column" },
        ...paragraph.flatMap((pline, idx) =>
          wrapParagraphTokens(pline, paraWidth).map((lineTokens, li) =>
            React.createElement(
              Box,
              { key: `p-${key}-${idx}-${li}`, flexDirection: "row", flexShrink: 1 },
              ...lineTokens.map((piece, pi) =>
                React.createElement(
                  React.Fragment,
                  { key: `p-${key}-${idx}-${li}-${pi}` },
                  ...renderInline(piece.tok, { muted, keyPrefix: `p-${key}-${idx}-${li}-${pi}`, wrap: "truncate" }),
                ),
              ),
            ),
          ),
        ),
      ),
    );
    continue;
  }
  return nodes;
}

function renderInlineWrap(nodes, text, keyPrefix, muted, wrap) {
  return renderInline(text, { muted, keyPrefix, wrap });
}
