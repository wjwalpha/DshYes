// dshyes 腾讯会议（lib/tmeet）契约测试：
// 不碰真实 tmeet 二进制——只用假 ctx 证明「注册得上、schema 是干净 JSON Schema、
// 配置默认值正确」。原 dsh-tencent-meeting 1.5.3 的服务端代码原样移植，
// 这里守住移植后与 dshyes 宿主的三个接缝：工具注册、output schema、路由鉴权。
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), "dshyes-tmeet-test-"));
process.env.DSH_HOME = tmpHome;

const { applyTmeet } = await import("../lib/tmeet/index.js");
const { readConfig, dailyCallBudget } = await import("../lib/tmeet/config.js");

function makeFakeCtx() {
  const reg = { tools: [], skills: [], routes: [], effects: [] };
  const fakeTools = { register: (def) => { reg.tools.push(def); return () => {}; } };
  const fakeSkills = { register: (def) => { reg.skills.push(def); return () => {}; } };
  const fakeWeb = { register: (route) => { reg.routes.push(route); return () => {}; } };
  const scoped = {
    get: (n) => (n === "webServer" ? fakeWeb : undefined),
    effect: (fn, label) => { const d = fn(); reg.effects.push([label, typeof d]); return d; },
  };
  const ctx = {
    get: (n) => (n === "tools" ? fakeTools : n === "skills" ? fakeSkills : undefined),
    effect: (fn, label) => { const d = fn(); reg.effects.push([label, typeof d]); return d; },
    inject: (deps, fn) => fn(scoped),
  };
  return { ctx, reg };
}

test("applyTmeet registers 14 tools, 9 skills, 1 auth'd route", () => {
  const { ctx, reg } = makeFakeCtx();
  applyTmeet(ctx);
  assert.equal(reg.tools.length, 14);
  for (const t of reg.tools) {
    assert.match(t.name, /^tm_/);
    assert.equal(typeof t.description, "string");
    assert.equal(typeof t.execute, "function");
    assert.equal(typeof t.isConcurrencySafe, "function");
  }
  assert.equal(reg.skills.length, 9);
  for (const s of reg.skills) assert.match(s.name ?? s.id ?? "", /^tm-/);
  assert.equal(reg.routes.length, 1);
  assert.equal(reg.routes[0].kind, "prefix");
  assert.equal(reg.routes[0].path, "/tmeet/api");
  assert.equal(reg.routes[0].auth, "required");
  // 三块注册都返回了 disposer（ctx.effect 的约定）
  assert.equal(reg.effects.length, 3);
  for (const [, type] of reg.effects) assert.equal(type, "function");
});

test("tool output schemas are clean JSON Schema (no DSL required flags)", () => {
  const { ctx, reg } = makeFakeCtx();
  applyTmeet(ctx);
  for (const t of reg.tools) {
    const schema = t.output.schema;
    assert.equal(schema.type, "object");
    assert.equal(schema.additionalProperties, false);
    assert.ok(Array.isArray(schema.required), `${t.name}: 缺根级 required`);
    assert.equal(new Set(schema.required).size, schema.required.length, `${t.name}: required 有重复`);
    for (const [key, prop] of Object.entries(schema.properties)) {
      assert.ok(!Object.hasOwn(prop, "required"), `${t.name}.${key}: 属性里残留 required 标志`);
    }
    // text 输出工具必有 text 字段且必选
    assert.ok(schema.required.includes("text"), `${t.name}: 缺 text 必选`);
    assert.equal(schema.properties.text.type, "string");
  }
});

test("config defaults match the old plugin's cordis Config", () => {
  const cfg = readConfig();
  assert.equal(cfg.binary, "");
  assert.equal(cfg.timeoutMs, 20000);
  assert.equal(cfg.expectedVersion, "1.1.0");
  assert.equal(dailyCallBudget(), 60);
});

test("config.json overrides are respected", () => {
  const dir = path.join(tmpHome, ".dshyes", "tmeet");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "config.json"), JSON.stringify({
    tmeetBinary: "/opt/tmeet",
    requestTimeoutMs: 5000,
    dailyCallBudget: 10,
  }));
  const cfg = readConfig();
  assert.equal(cfg.binary, "/opt/tmeet");
  assert.equal(cfg.timeoutMs, 5000);
  assert.equal(dailyCallBudget(), 10);
  // 损坏文件回落默认值
  fs.writeFileSync(path.join(dir, "config.json"), "{ not json");
  assert.equal(readConfig().timeoutMs, 20000);
  assert.equal(dailyCallBudget(), 60);
});

test("data dir is ~/.dsh/.dshyes/tmeet (not plugin-data)", async () => {
  const { pluginDataDir } = await import("../lib/tmeet/services/store.js");
  assert.equal(pluginDataDir(), path.join(tmpHome, ".dshyes", "tmeet"));
});
