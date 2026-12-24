import { test } from "node:test";
import assert from "node:assert";
import {
  parseCompactionHeadroom,
  setCompactionModelHeadroom,
  setCompactionThresholdRatio,
  syncEmbeddedCompactionConfig,
} from "../lib/provider-editor/index.js";

// Native dsh 0.3 compaction-basic entry, as stored in cordis.patch.yml.
const base = (extraConfig = "") =>
  [
    "- id: compaction-basic",
    '  name: "@deepseek-ai/dsh-compaction-basic"',
    "  config:",
    "    thresholdRatio: 0.42",
    "    retainRatio: 0.16",
    "    headroomTokens: 0",
    "    maxTokens: 65536",
    extraConfig,
    "  disabled: false",
  ].join("\n");

const withPolicies = (items) =>
  base(
    [
      "    modelPolicies:",
      ...items.map(
        (i) =>
          "      - provider: " + i.p + "\n        model: " + i.m + "\n        headroomTokens: " + i.h,
      ),
    ].join("\n"),
  );

test("parse reads top-level headroomTokens and modelPolicies", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }]);
  const info = parseCompactionHeadroom(yml);
  assert.equal(info.default, 0);
  assert.deepEqual(info.models, [
    { provider: "local-llm", model: "Qwen4", headroomTokens: 0 },
  ]);
});

test("parse without modelPolicies yields empty models", () => {
  const info = parseCompactionHeadroom(base());
  assert.equal(info.default, 0);
  assert.deepEqual(info.models, []);
});

test("parse of an unrelated file yields defaults", () => {
  const info = parseCompactionHeadroom("- id: other\n  config:\n    a: 1\n");
  assert.deepEqual(info, { default: null, ratio: null, models: [] });
});

test("upsert replaces the value of an existing entry", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }]);
  const out = setCompactionModelHeadroom(yml, "local-llm", "Qwen4", 12345);
  const info = parseCompactionHeadroom(out);
  assert.equal(info.models[0].headroomTokens, 12345);
  // Top-level config untouched.
  assert.match(out, /thresholdRatio: 0\.42/);
  assert.match(out, /maxTokens: 65536/);
});

test("upsert appends a new model entry", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }]);
  const out = setCompactionModelHeadroom(yml, "other", "model-x", 99);
  const info = parseCompactionHeadroom(out);
  assert.equal(info.models.length, 2);
  assert.deepEqual(info.models[1], {
    provider: "other",
    model: "model-x",
    headroomTokens: 99,
  });
});

test("upsert preserves extra keys inside a matched entry", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }])
    .replace(
      "        headroomTokens: 0",
      "        headroomTokens: 0\n        thresholdRatio: 0.5",
    );
  const out = setCompactionModelHeadroom(yml, "local-llm", "Qwen4", 7);
  const info = parseCompactionHeadroom(out);
  assert.equal(info.models[0].headroomTokens, 7);
  assert.match(out, /thresholdRatio: 0\.5/);
});

test("clear drops a route-only entry entirely", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }]);
  const out = setCompactionModelHeadroom(yml, "local-llm", "Qwen4", null);
  const info = parseCompactionHeadroom(out);
  assert.deepEqual(info.models, []);
  assert.match(out, /headroomTokens: 0/); // top-level default survives
});

test("clear keeps an entry that carries other keys", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }])
    .replace(
      "        headroomTokens: 0",
      "        headroomTokens: 0\n        thresholdRatio: 0.5",
    );
  const out = setCompactionModelHeadroom(yml, "local-llm", "Qwen4", null);
  const info = parseCompactionHeadroom(out);
  assert.deepEqual(info.models, [
    { provider: "local-llm", model: "Qwen4", headroomTokens: null },
  ]);
  assert.match(out, /thresholdRatio: 0\.5/);
});

test("clear with no modelPolicies section is a no-op", () => {
  const yml = base();
  assert.equal(setCompactionModelHeadroom(yml, "x", "y", null), yml);
});

test("set creates the modelPolicies section when missing", () => {
  const out = setCompactionModelHeadroom(base(), "local-llm", "Qwen4", 5);
  const info = parseCompactionHeadroom(out);
  assert.deepEqual(info.models, [
    { provider: "local-llm", model: "Qwen4", headroomTokens: 5 },
  ]);
});

test("set throws when the compaction-basic entry is absent", () => {
  assert.throws(() => setCompactionModelHeadroom("- id: other\n", "a", "b", 1));
});

// A preset override carrying the embedded compaction engine, marked so a GUI
// save can mirror the top-level config into the copy sessions actually use.
const presetBlock = [
  "- id: preset-standard",
  "  name: '@deepseek-ai/dsh-agent-preset'",
  "  config:",
  "    id: standard",
  "    plugins:",
  "      - id: compaction",
  "        config:",
  "          - id: compaction-basic",
  "            config: # dshyes-embed-start",
  "              thresholdRatio: 0.42",
  "            name: '@deepseek-ai/dsh-compaction-basic'",
  "            # dshyes-embed-end",
].join("\n");

test("sync mirrors the saved top-level config into the preset-embedded block", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }]) + "\n" + presetBlock;
  const saved = setCompactionModelHeadroom(yml, "local-llm", "Qwen4", 1234);
  const synced = syncEmbeddedCompactionConfig(saved);
  const embedded = synced.split("# dshyes-embed-start")[1].split("# dshyes-embed-end")[0];
  assert.match(embedded, /headroomTokens: 1234/);
  assert.match(embedded, /thresholdRatio: 0.42/);
  assert.equal(syncEmbeddedCompactionConfig(synced), synced); // idempotent
});

test("sync is a no-op when the markers are absent", () => {
  const yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }]);
  assert.equal(syncEmbeddedCompactionConfig(yml), yml);
});

test("set/parse thresholdRatio and mirror it into the embedded block", () => {
  let yml = withPolicies([{ p: "local-llm", m: "Qwen4", h: 0 }]);
  assert.equal(parseCompactionHeadroom(yml).ratio, 0.42);
  yml = setCompactionThresholdRatio(yml, 0.5);
  assert.equal(parseCompactionHeadroom(yml).ratio, 0.5);
  assert.throws(() => setCompactionThresholdRatio(yml, 1.5));
  const synced = syncEmbeddedCompactionConfig(yml + "\n" + presetBlock);
  const embedded = synced.split("# dshyes-embed-start")[1].split("# dshyes-embed-end")[0];
  assert.match(embedded, /thresholdRatio: 0.5/);
});