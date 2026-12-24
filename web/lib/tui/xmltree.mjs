/**
 * Conservative readable-tree rendering for model-facing text containing one
 * XML document (dsh-tui parity — reference: dsh-tui
 * src/components/xml-tool-output.ts, which parses with `saxes`).
 *
 * dshyes keeps zero runtime dependencies beyond ink/react, so this is a
 * hand-written scanner reproducing the same contract:
 *   - only ONE complete XML document is accepted; anything else declines
 *     (multiple roots, non-whitespace text outside the root, an XML
 *     declaration / processing instruction / doctype / comment anywhere,
 *     unclosed or mismatched tags) so partial or mixed content is never
 *     rewritten;
 *   - element labels carry attributes as `name (attr="value" …)` with
 *     JSON-quoted values;
 *   - collapsed output folds each top-level child block with the shared
 *     head/marker/tail `preview` rule, then folds the child blocks the same
 *     way, so a collapsed card is bounded by maxChildLines twice over;
 *   - character references are decoded, then terminal-unsafe control
 *     characters are stripped (the reference's `display` callback).
 *
 * Pure module: no imports — unit-testable in isolation.
 */

const CTRL_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g;

/** Terminal-safe display form: strip control characters a parser may expand. */
function display(text) {
  return text.replace(CTRL_RE, "");
}

const NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Decode XML character references (&amp;, &#65;, &#x41;, …). */
function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-fA-F]+|#\d+|[^;\s&]+);/g, (whole, body) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = parseInt(body.slice(2), 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    if (body.startsWith("#")) {
      const code = parseInt(body.slice(1), 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    const named = NAMED_ENTITIES[body];
    return named === undefined ? whole : named;
  });
}

/**
 * Parse one complete XML document into { name, attributes: [[name, value]],
 * children: (element|string)[] }, or null when `source` is not exactly one
 * supported document (see module comment for the rejection rules).
 */
export function parseXml(source) {
  if (typeof source !== "string" || source === "") return null;
  const stack = [];
  let root = null;
  let invalid = false;
  let i = 0;
  const n = source.length;

  const pushText = (raw) => {
    if (invalid) return;
    const text = display(decodeEntities(raw));
    const parent = stack[stack.length - 1];
    if (parent === undefined) {
      if (text.trim() !== "") invalid = true; // text outside the root element
    } else {
      parent.children.push(text);
    }
  };

  while (i < n && !invalid) {
    const lt = source.indexOf("<", i);
    if (lt === -1) {
      pushText(source.slice(i));
      i = n;
      break;
    }
    if (lt > i) pushText(source.slice(i, lt));
    if (source.startsWith("<!--", lt)) {
      invalid = true; // comments are rejected (reference: parser.on('comment', reject))
      break;
    }
    if (source.startsWith("<?", lt)) {
      invalid = true; // XML declaration + processing instructions are rejected
      break;
    }
    if (source.startsWith("<![CDATA[", lt)) {
      const end = source.indexOf("]]>", lt);
      if (end === -1) { invalid = true; break; }
      pushText(source.slice(lt + 9, end));
      i = end + 3;
      continue;
    }
    if (source.startsWith("<!", lt)) {
      invalid = true; // doctype and other declarations are rejected
      break;
    }
    if (source.startsWith("</", lt)) {
      const gt = source.indexOf(">", lt);
      if (gt === -1) { invalid = true; break; }
      const name = source.slice(lt + 2, gt).trim();
      const top = stack[stack.length - 1];
      if (!top || top.name !== name) { invalid = true; break; } // mismatched/stray close
      stack.pop();
      i = gt + 1;
      continue;
    }
    // Opening tag: <name attr="value" …> or self-closing <name …/>
    const nameMatch = /^<([A-Za-z_:][A-Za-z0-9_:.-]*)/.exec(source.slice(lt));
    if (!nameMatch) { invalid = true; break; }
    const name = nameMatch[1];
    const attributes = [];
    let j = lt + nameMatch[0].length;
    let selfClosing = false;
    let tagEnded = false;
    while (j < n) {
      while (j < n && /\s/.test(source[j])) j++;
      if (j >= n) break;
      if (source[j] === ">") { tagEnded = true; j++; break; }
      if (source[j] === "/" && source[j + 1] === ">") { selfClosing = true; tagEnded = true; j += 2; break; }
      const attrMatch = /^([^\s=/>]+)/.exec(source.slice(j));
      if (!attrMatch) { invalid = true; break; }
      const attrName = attrMatch[1];
      j += attrName.length;
      let k = j;
      while (k < n && /\s/.test(source[k])) k++;
      if (source[k] !== "=") { invalid = true; break; } // unquoted attribute value
      k++;
      while (k < n && /\s/.test(source[k])) k++;
      const quote = source[k];
      if (quote !== '"' && quote !== "'") { invalid = true; break; }
      const valueEnd = source.indexOf(quote, k + 1);
      if (valueEnd === -1) { invalid = true; break; }
      attributes.push([attrName, display(decodeEntities(source.slice(k + 1, valueEnd)))]);
      j = valueEnd + 1;
    }
    if (!tagEnded || invalid) { invalid = true; break; }
    const element = { name, attributes, children: [] };
    const parent = stack[stack.length - 1];
    if (parent === undefined) {
      if (root !== null) { invalid = true; break; } // second root element
      root = element;
    } else {
      parent.children.push(element);
    }
    if (!selfClosing) stack.push(element);
    i = j;
  }
  if (invalid || stack.length > 0) return null; // unclosed elements
  return root;
}

/** `name` or `name (attr="value" attr2="value2")` — JSON-quoted values. */
export function elementLabel(element) {
  const attributes = element.attributes.map(([name, value]) => `${name}=${JSON.stringify(value)}`).join(" ");
  return attributes === "" ? element.name : `${element.name} (${attributes})`;
}

/** Children with whitespace-only text removed. */
function meaningfulChildren(element) {
  return element.children.filter((child) => typeof child !== "string" || child.trim() !== "");
}

/** A text child as indented lines; leading/trailing newlines trimmed, blanks kept. */
function textBlock(text, depth) {
  return text
    .replace(/^\n|\n$/g, "")
    .split("\n")
    .map((line) => (line === "" ? line : `${"  ".repeat(depth)}${line}`));
}

/**
 * Render one element as indented tree lines:
 * no meaningful children → label line alone; a single single-line text child
 * → `label: text` on one line; otherwise the label line followed by each
 * child's block (text blocks split on newlines, elements recurse at depth+1).
 */
export function treeLines(element, depth = 0) {
  const indent = "  ".repeat(depth);
  const children = meaningfulChildren(element);
  if (children.length === 0) return [`${indent}${elementLabel(element)}`];
  if (children.length === 1 && typeof children[0] === "string" && !children[0].includes("\n")) {
    return [`${indent}${elementLabel(element)}: ${children[0].trim()}`];
  }
  const lines = [`${indent}${elementLabel(element)}`];
  for (const child of children) {
    if (typeof child === "string") lines.push(...textBlock(child, depth + 1));
    else lines.push(...treeLines(child, depth + 1));
  }
  return lines;
}

/**
 * Collapse `lines` to a head/tail preview around one omitted-count marker —
 * the single fold rule shared with the tool cards (reference: `preview`).
 * @returns copies of `lines` when within `limit`, else head rows, the
 * omitted(count) marker, and tail rows.
 */
export function preview(lines, limit, omitted) {
  if (lines.length <= limit) return [...lines];
  const head = Math.ceil(limit / 2);
  const tail = limit - head;
  return [...lines.slice(0, head), omitted(lines.length - limit), ...lines.slice(lines.length - tail)];
}

/**
 * Render a complete XML document as an indented tree, or decline.
 * @param {string} source - raw model-facing text from a tool result.
 * @param {object} [options]
 * @param {number} [options.maxChildLines=12] - collapsed budget applied per
 *   top-level child block AND to the number of top-level child blocks.
 * @param {boolean} [options.expanded=false] - keep every rendered line.
 * @returns {string[]|null} tree rows (root line first, unindented), or null
 *   when `source` is not one supported complete XML document.
 */
export function renderXmlTree(source, { maxChildLines = 12, expanded = false } = {}) {
  const root = parseXml(source);
  if (root === null) return null;
  const blocks = meaningfulChildren(root).map((child) =>
    typeof child === "string" ? textBlock(child, 1) : treeLines(child, 1),
  );
  const rootLine = elementLabel(root);
  if (expanded) return [rootLine, ...blocks.flat()];
  const omitted = (count) => `… +${count} 行`;
  const previewed = blocks.map((block) => preview(block, maxChildLines, omitted));
  if (previewed.length <= maxChildLines) return [rootLine, ...previewed.flat()];
  const head = Math.ceil(maxChildLines / 2);
  const tail = maxChildLines - head;
  const hidden = blocks
    .slice(head, blocks.length - tail)
    .reduce((total, block) => total + block.length, 0);
  return [
    rootLine,
    ...previewed.slice(0, head).flat(),
    omitted(hidden),
    ...previewed.slice(previewed.length - tail).flat(),
  ];
}
