import { test } from "node:test";
import assert from "node:assert";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writePiAiProvider, parseCompactionHeadroom } from "../lib/provider-editor/index.js";

const yml = `
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      local-llm:
        api: openai-completions
        baseURL: http://127.0.0.1:30000/v1
        models:
          - id: model-a
          - id: model-b
- id: compaction-basic
  name: "@deepseek-ai/dsh-compaction-basic"
  config:
    headroomTokens: 65536
    modelPolicies:
      - provider: local-llm
        model: model-a
        headroomTokens: 0
      - provider: local-llm
        model: model-b
        headroomTokens: 12345
`;

function tmpYml() {
  const dir = mkdtempSync(join(tmpdir(), "dshyes-pe-"));
  const p = join(dir, "cordis.patch.yml");
  writeFileSync(p, yml);
  return p;
}

test("writePiAiProvider drops orphaned compaction policy when a model is removed", () => {
  const p = tmpYml();
  writePiAiProvider(p, {
    route: "local-llm",
    api: "openai-completions",
    baseURL: "http://127.0.0.1:30000/v1",
    models: [{ id: "model-a" }],
  });
  const after = readFileSync(p, "utf8");
  const info = parseCompactionHeadroom(after);
  assert.deepEqual(info.models, [{ provider: "local-llm", model: "model-a", headroomTokens: 0 }]);
});

test("writePiAiProvider keeps policies for models still listed", () => {
  const p = tmpYml();
  writePiAiProvider(p, {
    route: "local-llm",
    api: "openai-completions",
    baseURL: "http://127.0.0.1:30000/v1",
    models: [{ id: "model-a" }, { id: "model-b" }, { id: "model-c" }],
  });
  const info = parseCompactionHeadroom(readFileSync(p, "utf8"));
  assert.equal(info.models.length, 2);
});

test("writePiAiProvider leaves other providers' policies untouched", () => {
  const dir = mkdtempSync(join(tmpdir(), "dshyes-pe-"));
  const p = join(dir, "cordis.patch.yml");
  writeFileSync(
    p,
    yml +
      "      - provider: other-llm\n        model: model-x\n        headroomTokens: 7\n",
  );
  writePiAiProvider(p, {
    route: "local-llm",
    api: "openai-completions",
    baseURL: "http://127.0.0.1:30000/v1",
    models: [{ id: "model-a" }],
  });
  const info = parseCompactionHeadroom(readFileSync(p, "utf8"));
  const models = info.models.map((m) => m.provider + ":" + m.model).sort();
  assert.deepEqual(models, ["local-llm:model-a", "other-llm:model-x"]);
});