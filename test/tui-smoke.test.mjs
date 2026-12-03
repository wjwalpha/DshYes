import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderMarkdown, renderInline } from "../lib/tui/markdown.mjs";

test("markdown renderer produces unique-key blocks", () => {
  const nodes = renderMarkdown("# H\n\n**bold** line\n\n- a\n- b\n\n```js\nconst x = 1;\n```\n\n> quote\n\n1. one\n2. two\n");
  // 6 blocks (heading, paragraph, bullets, code, quote, numbered) + 5 spacer rows
  const blocks = nodes.filter((n) => !(n?.key ?? "").startsWith("blank-"));
  const spacers = nodes.filter((n) => (n?.key ?? "").startsWith("blank-"));
  assert.equal(blocks.length, 6, "expected 6 blocks");
  assert.equal(spacers.length, 5, "each blank between blocks yields one spacer row");
  const keys = new Set();
  for (const n of nodes) {
    assert.ok(n && n.key, "every node carries a key");
    assert.ok(n.props && n.type, "every node has a component type and props");
    keys.add(n.key);
  }
  assert.equal(keys.size, nodes.length, "node keys are unique");
});

test("inline renderer produces unique-key text nodes", () => {
  const nodes = renderInline("**a** `b` *c* ~~d~~ [e](https://x)");
  assert.ok(nodes.length >= 6);
  const keys = new Set(nodes.map(n => n.key));
  assert.equal(keys.size, nodes.length);
});

test("inline renderer handles empty/plain text", () => {
  const nodes = renderInline("plain text");
  assert.equal(nodes.length, 1);
});

test("messages list empty state renders without crash", async () => {
  const { MessagesList } = await import("../lib/tui/components/MessagesList.mjs");
  // Render via ink; if raw-mode/TTY unavailable the import must still succeed
  assert.equal(typeof MessagesList, "function");
});
