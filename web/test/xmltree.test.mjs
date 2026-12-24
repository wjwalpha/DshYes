import { test } from "node:test";
import assert from "node:assert/strict";

const { parseXml, elementLabel, treeLines, preview, renderXmlTree } = await import("../lib/tui/xmltree.mjs");

// ---- parseXml: accepted documents ----

test("parseXml: simple nested document", () => {
  const t = parseXml("<a><b>text</b></a>");
  assert.ok(t);
  assert.equal(t.name, "a");
  assert.equal(t.children.length, 1);
  assert.equal(t.children[0].name, "b");
  assert.equal(t.children[0].children[0], "text");
});

test("parseXml: attributes kept as [name, value] pairs", () => {
  const t = parseXml('<item id="7" lang="en-US"/>');
  assert.deepEqual(t.attributes, [["id", "7"], ["lang", "en-US"]]);
});

test("parseXml: single-quoted attributes", () => {
  const t = parseXml("<item id='7'/>");
  assert.deepEqual(t.attributes, [["id", "7"]]);
});

test("parseXml: character references decoded (named + decimal + hex)", () => {
  const t = parseXml("<a>&amp;&lt;&#65;&#x42;</a>");
  assert.equal(t.children[0], "&<AB");
});

test("parseXml: CDATA inside the root becomes text", () => {
  const t = parseXml("<a><![CDATA[<b>raw</b>]]></a>");
  assert.equal(t.children[0], "<b>raw</b>");
});

test("parseXml: self-closing inside root", () => {
  const t = parseXml("<a><b/><c/></a>");
  assert.equal(t.children.length, 2);
  assert.equal(t.children[0].name, "b");
});

// ---- parseXml: rejected documents (must decline, never partially render) ----

test("parseXml: rejects multiple roots", () => {
  assert.equal(parseXml("<a/><b/>"), null);
});

test("parseXml: rejects text outside the root", () => {
  assert.equal(parseXml("<a/>x"), null);
  assert.equal(parseXml("y<a/>"), null);
});

test("parseXml: rejects XML declaration / PI / doctype / comments", () => {
  assert.equal(parseXml('<?xml version="1.0"?><a/>'), null);
  assert.equal(parseXml("<?pi data?><a/>"), null);
  assert.equal(parseXml("<!DOCTYPE a><a/>"), null);
  assert.equal(parseXml("<!-- c --><a/>"), null);
  assert.equal(parseXml("<a><!-- inner --></a>"), null); // reference rejects ALL comments
});

test("parseXml: rejects unclosed and mismatched tags", () => {
  assert.equal(parseXml("<a>"), null);
  assert.equal(parseXml("<a><b></a></b>"), null);
  assert.equal(parseXml("<a></b>"), null);
});

test("parseXml: rejects empty / whitespace-only input", () => {
  assert.equal(parseXml(""), null);
  assert.equal(parseXml("   \n  "), null);
});

test("parseXml: rejects unquoted attribute values", () => {
  assert.equal(parseXml("<a id=7/>"), null);
});

test("parseXml: rejects CDATA outside the root", () => {
  assert.equal(parseXml("<![CDATA[x]]>"), null);
});

// ---- elementLabel ----

test("elementLabel: bare name without attributes", () => {
  assert.equal(elementLabel(parseXml("<a/>")), "a");
});

test("elementLabel: JSON-quoted attribute values", () => {
  const t = parseXml('<a id="7" lang="en-US"/>');
  assert.equal(elementLabel(t), 'a (id="7" lang="en-US")');
});

test("elementLabel: quotes inside values are escaped by JSON.stringify", () => {
  const t = parseXml('<a t=\'say "hi"\'/>');
  assert.equal(elementLabel(t), 'a (t="say \\"hi\\"")');
});

// ---- treeLines ----

test("treeLines: childless element is a bare label line", () => {
  assert.deepEqual(treeLines(parseXml("<a/>"), 0), ["a"]);
});

test("treeLines: single single-line text child folds onto the label line", () => {
  assert.deepEqual(treeLines(parseXml("<a>hi</a>"), 0), ["a: hi"]);
});

test("treeLines: nested elements indent by two per depth", () => {
  const t = parseXml("<r><a>1</a><b><c>x</c></b></r>");
  assert.deepEqual(treeLines(t, 0), ["r", "  a: 1", "  b", "    c: x"]);
});

test("treeLines: multi-line text child splits with indentation", () => {
  const t = parseXml("<a>l1\nl2</a>");
  assert.deepEqual(treeLines(t, 0), ["a", "  l1", "  l2"]);
});

test("treeLines: whitespace-only text children are ignored", () => {
  const t = parseXml("<a>\n  <b>x</b>\n</a>");
  assert.deepEqual(treeLines(t, 0), ["a", "  b: x"]);
});

// ---- preview ----

test("preview: passes through within limit", () => {
  assert.deepEqual(preview(["a", "b"], 5, (n) => `+${n}`), ["a", "b"]);
});

test("preview: head ceil(limit/2) + marker + tail", () => {
  const lines = Array.from({ length: 10 }, (_, i) => `l${i}`);
  const out = preview(lines, 4, (n) => `… +${n}`);
  assert.deepEqual(out, ["l0", "l1", "… +6", "l8", "l9"]);
});

// ---- renderXmlTree ----

test("renderXmlTree: declines non-XML and malformed documents", () => {
  assert.equal(renderXmlTree("plain text"), null);
  assert.equal(renderXmlTree("<a/><b/>"), null);
});

test("renderXmlTree: root line first, then indented tree", () => {
  assert.deepEqual(renderXmlTree("<r><a>1</a></r>"), ["r", "  a: 1"]);
});

test("renderXmlTree: expanded keeps every line", () => {
  const src = "<r>" + Array.from({ length: 20 }, (_, i) => `<c>${i}</c>`).join("") + "</r>";
  const full = renderXmlTree(src, { maxChildLines: 12, expanded: true });
  assert.equal(full.length, 21); // root + 20 children
});

test("renderXmlTree: collapsed folds both child lines and child-block count", () => {
  const src = "<r>" + Array.from({ length: 20 }, (_, i) => `<c>${i}</c>`).join("") + "</r>";
  const out = renderXmlTree(src, { maxChildLines: 12 });
  // 20 one-line blocks > 12 → head 6 + marker + tail 6, hidden = 8 lines.
  assert.equal(out.length, 14);
  assert.equal(out[0], "r");
  assert.ok(out.includes("… +8 行"));
  assert.equal(out[1], "  c: 0");
  assert.equal(out[13], "  c: 19");
});

test("renderXmlTree: collapsed with many lines per child folds each block", () => {
  const body = Array.from({ length: 30 }, (_, i) => `line${i}`).join("\n");
  const out = renderXmlTree(`<r><a>${body}</a></r>`, { maxChildLines: 12 });
  // One child block = label + 30 lines = 31 → head 6 + marker(+19) + tail 6 = 13, plus root.
  assert.equal(out.length, 14);
  assert.equal(out[0], "r");
  assert.equal(out[1], "  a");
  assert.ok(out.includes("… +19 行"));
  assert.equal(out[13], "    line29");
});

test("renderXmlTree: attribute document renders labels with attrs", () => {
  const out = renderXmlTree('<result count="2"><i x="1"/></result>');
  assert.deepEqual(out, ['result (count="2")', '  i (x="1")']);
});
