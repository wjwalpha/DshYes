/**
 * lib/restart 单测：handler 全分支（依赖注入，绝不真 exit / 真 sudo）
 * + index.html 注入 + menu-inject.js 可解析。
 *
 * 跑法：node --test test/restart.test.mjs
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createRestartHandler, injectRestartScript, RESTART_MARKER } from "../lib/restart/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

function mockReq(method = "POST", headers = { "x-dshyes-restart": "1" }) {
  return { method, headers };
}

function mockRes() {
  return {
    status: 0,
    headers: null,
    body: "",
    writeHead(status, headers) { this.status = status; this.headers = headers; },
    end(body) { this.body = body == null ? "" : body; },
  };
}

async function call(handler, req, res) {
  await handler(req, res);
  return { status: res.status, json: JSON.parse(res.body || "{}") };
}

function makeHandler(overrides = {}) {
  const calls = { exit: [], sudo: 0 };
  const deps = {
    show: overrides.show || (() => ""),
    sudoRestart: overrides.sudoRestart || (() => { calls.sudo += 1; return { ok: true, detail: "" }; }),
    exit: overrides.exit || ((code) => calls.exit.push(code)),
    delay: overrides.delay || ((ms, fn) => fn()), // 同步执行，测试里立即看到 exit
    pid: overrides.pid || (() => 123),
  };
  return { handler: createRestartHandler(deps), calls };
}

test("GET → 405", async () => {
  const { handler, calls } = makeHandler({ show: () => "123" });
  const r = await call(handler, mockReq("GET"), mockRes());
  assert.equal(r.status, 405);
  assert.equal(calls.exit.length, 0);
  assert.equal(calls.sudo, 0);
});

test("缺 x-dshyes-restart 头 → 403（CSRF 守卫）", async () => {
  const { handler, calls } = makeHandler({ show: () => "123" });
  const r = await call(handler, mockReq("POST", {}), mockRes());
  assert.equal(r.status, 403);
  assert.equal(calls.exit.length + calls.sudo, 0);
});

test("单元不在运行（MainPID=0）→ 409，不动进程", async () => {
  const { handler, calls } = makeHandler({ show: () => "0" });
  const r = await call(handler, mockReq(), mockRes());
  assert.equal(r.status, 409);
  assert.equal(calls.exit.length + calls.sudo, 0);
});

test("show 全空（非 systemd 托管）→ 409", async () => {
  const { handler } = makeHandler({ show: () => "" });
  const r = await call(handler, mockReq(), mockRes());
  assert.equal(r.status, 409);
});

test("自己就是 MainPID + Restart=on-failure → 200 self-exit，延迟后 exit(42)", async () => {
  let shownProps = [];
  const { handler, calls } = makeHandler({
    show: (prop) => { shownProps.push(prop); return prop === "MainPID" ? "123" : "on-failure"; },
    pid: () => 123,
  });
  const r = await call(handler, mockReq(), mockRes());
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.equal(r.json.mode, "self-exit");
  assert.deepEqual(calls.exit, [42]);
  assert.equal(calls.sudo, 0);
  assert.deepEqual(shownProps.sort(), ["MainPID", "Restart"]);
});

for (const policy of ["on-abnormal", "always", "on-watchdog", "on-abort"]) {
  test(`Restart=${policy} 也走 self-exit`, async () => {
    const { handler, calls } = makeHandler({
      show: (prop) => (prop === "MainPID" ? "123" : policy),
      pid: () => 123,
    });
    const r = await call(handler, mockReq(), mockRes());
    assert.equal(r.status, 200);
    assert.equal(r.json.mode, "self-exit");
    assert.deepEqual(calls.exit, [42]);
  });
}

test("Restart=no → 不 self-exit，走 sudo 回退", async () => {
  const { handler, calls } = makeHandler({
    show: (prop) => (prop === "MainPID" ? "123" : "no"),
    pid: () => 123,
    sudoRestart: () => { calls.sudo += 1; return { ok: true, detail: "" }; },
  });
  const r = await call(handler, mockReq(), mockRes());
  assert.equal(r.status, 200);
  assert.equal(r.json.mode, "systemctl");
  assert.equal(calls.exit.length, 0);
  assert.equal(calls.sudo, 1);
});

test("sudo 回退失败 → 503 带 setup 命令与 detail", async () => {
  const { handler } = makeHandler({
    show: (prop) => (prop === "MainPID" ? "123" : "no"),
    pid: () => 123,
    sudoRestart: () => ({ ok: false, detail: "sudo: a password is required" }),
  });
  const r = await call(handler, mockReq(), mockRes());
  assert.equal(r.status, 503);
  assert.equal(r.json.ok, false);
  assert.match(r.json.detail, /password is required/);
  assert.match(r.json.setup, /NOPASSWD: \/usr\/bin\/systemctl restart dshyes\.service/);
  assert.match(r.json.setup, /sudoers\.d\/dshyes-restart/);
});

test("自己不是 MainPID（如开发态进程）→ 即使 policy 合适也不 self-exit", async () => {
  const { handler, calls } = makeHandler({
    show: (prop) => (prop === "MainPID" ? "999" : "on-failure"),
    pid: () => 123,
    sudoRestart: () => { calls.sudo += 1; return { ok: false, detail: "sudo: a password is required" }; },
  });
  const r = await call(handler, mockReq(), mockRes());
  assert.equal(r.status, 503);
  assert.equal(calls.exit.length, 0);
  assert.equal(calls.sudo, 1);
});

test("index.html 注入：marker + 脚本进 <head>，且幂等", () => {
  const html = '<!doctype html><html><head><title>x</title></head><body><div id="root"></div></body></html>';
  const out = injectRestartScript(html);
  assert.ok(out.includes(RESTART_MARKER));
  assert.ok(out.includes("重启服务"));
  assert.ok(out.includes("x-dshyes-restart"));
  assert.ok(out.indexOf(RESTART_MARKER) < out.indexOf("<title>")); // 在 head 内、title 前
  const again = injectRestartScript(out);
  assert.equal(again.split(RESTART_MARKER).length - 1, 1); // 不重复注入
});

test("无 <head> / 非字符串 → 原样返回", () => {
  assert.equal(injectRestartScript("<html><body>no head</body></html>"), "<html><body>no head</body></html>");
  assert.equal(injectRestartScript(null), null);
});

test("menu-inject.js 是合法脚本（只解析不执行）", () => {
  const src = readFileSync(join(__dirname, "..", "lib", "restart", "menu-inject.js"), "utf8");
  assert.doesNotThrow(() => new Function(src));
  assert.ok(src.includes("/dshyes/api/restart"));
  assert.ok(src.includes("location.reload()"));
});
