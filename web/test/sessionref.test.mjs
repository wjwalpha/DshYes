import { test } from "node:test";
import assert from "node:assert/strict";

const {
  escapeLabel,
  encodeSessionReferenceUri,
  decodeSessionReferenceUri,
  formatSessionReferenceMention,
  parseSessionReferenceText,
} = await import("../lib/tui/sessionref.mjs");

test("encode/decode round-trip", () => {
  const id = "session-6a626594-abc123";
  const uri = encodeSessionReferenceUri(id);
  assert.ok(uri.startsWith("dsh-session:"));
  assert.equal(decodeSessionReferenceUri(uri), id);
});

test("decode rejects malformed URIs", () => {
  assert.throws(() => decodeSessionReferenceUri("dsh-session:!!!"), /SESSION_REFERENCE_INVALID_REFERENCE/);
  assert.throws(() => decodeSessionReferenceUri("dsh-session:" + Buffer.from(JSON.stringify(42)).toString("base64url")), /SESSION_REFERENCE_INVALID_REFERENCE/);
  assert.throws(() => decodeSessionReferenceUri("http://example.com"), /SESSION_REFERENCE_INVALID_REFERENCE/);
});

test("formatSessionReferenceMention wraps label + uri", () => {
  const id = "session-abc";
  const m = formatSessionReferenceMention({ sessionId: id, label: "My Session" });
  assert.equal(m, `@[My Session](${encodeSessionReferenceUri(id)})`);
  // no label → id as label
  const m2 = formatSessionReferenceMention({ sessionId: id });
  assert.equal(m2, `@[${id}](${encodeSessionReferenceUri(id)})`);
});

test("escapeLabel escapes backslash and ]", () => {
  assert.equal(escapeLabel("a]b\\c"), "a\\]b\\\\c");
});

test("format mentions with special chars survive parse", () => {
  const id = "session-x1";
  const label = "工作 [项目] \\ 笔记";
  const m = formatSessionReferenceMention({ sessionId: id, label });
  const parsed = parseSessionReferenceText(`前置 ${m} 后置`);
  assert.equal(parsed.references.length, 1);
  assert.equal(parsed.references[0].sessionId, id);
  assert.equal(parsed.references[0].label, label);
  assert.ok(parsed.text.includes(`@${label}`));
});

test("parseSessionReferenceText: bare URI", () => {
  const id = "session-bare";
  const parsed = parseSessionReferenceText(`看 ${encodeSessionReferenceUri(id)} 这个`);
  assert.equal(parsed.references.length, 1);
  assert.equal(parsed.references[0].sessionId, id);
  assert.ok(parsed.text.includes(`@${id}`));
});

test("parseSessionReferenceText: mixed + dedup", () => {
  const a = "session-a";
  const b = "session-b";
  const text = `@[A](${encodeSessionReferenceUri(a)}) 和 @[B](${encodeSessionReferenceUri(b)}) 还有 ${encodeSessionReferenceUri(a)}`;
  const parsed = parseSessionReferenceText(text);
  assert.equal(parsed.references.length, 2);
  assert.deepEqual(parsed.references.map(r => r.sessionId), [a, b]);
});

test("parseSessionReferenceText: no references → passthrough", () => {
  const parsed = parseSessionReferenceText("普通消息 @没有uri");
  assert.equal(parsed.references.length, 0);
  assert.equal(parsed.text, "普通消息 @没有uri");
});

test("parseSessionReferenceText: invalid mention kept verbatim", () => {
  const bad = "@[X](dsh-session:not base64!!)";
  const parsed = parseSessionReferenceText(bad);
  assert.equal(parsed.references.length, 0);
  assert.equal(parsed.text, bad);
});
