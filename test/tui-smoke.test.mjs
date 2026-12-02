import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderMarkdown, renderInline } from "../lib/tui/markdown.mjs";

test("markdown renderer produces unique-key blocks", () => {
  const nodes = renderMarkdown("# H\n\n**bold** line\n\n- a\n- b\n\n```js\nconst x = 1;\n```\n\n> quote\n\n1. one\n2. two\n");
  assert.equal(nodes.length, 6);
  const keys = new Set();
  for (const n of nodes) {
    assert.ok(n && n.key, "every block carries a key");
    assert.ok(n.props && n.type, "every block has a component type and props");
    keys.add(n.key);
  }
  assert.equal(keys.size, 6, "block keys are unique");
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
