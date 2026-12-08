// dshyes 地图工具回归：服务端纯函数 + 客户端发布分片的同一份纯函数。
// 客户端测试通过 new Function 加载 client/maptools/index.js（与 bundle 拼接的
// 是同一份源文件），注入工厂作用域的 react/request/样式表桩——不联网、不落盘。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  MAP_PROVIDER_AMAP, MAP_PROVIDER_OSM, MAP_DEFAULT_TIMEOUT_MS,
  MAP_TIMEOUT_MIN_MS, MAP_TIMEOUT_MAX_MS,
  mapConfigSummary, applyMapConfigPatch,
} from "../lib/maptools/config.js";
import { parseLngLat, formatLngLat } from "../lib/maptools/types.js";
import { parseLineParam, parseSizeParam } from "../lib/maptools/staticmap-route.js";
import { routeCardMeta } from "../lib/maptools/tools/routes.js";

// ---- 加载客户端分片（工厂作用域桩注入） --------------------------------------
const clientSrc = readFileSync(new URL("../client/maptools/index.js", import.meta.url), "utf8");
const loadClient = new Function(
  "react", "request", "SettingsTab_module_css_default",
  clientSrc + "\nreturn __maptools;",
);
const maptools = loadClient(
  { createElement: () => null, useState: () => [null, () => {}], useEffect: () => {} },
  async () => { throw new Error("no network in tests"); },
  {},
);
const P = maptools.__pure;

// ---- 服务端：配置校验与摘要 ---------------------------------------------------
test("config constants", () => {
  assert.equal(MAP_PROVIDER_AMAP, "amap");
  assert.equal(MAP_PROVIDER_OSM, "osm");
  assert.equal(MAP_DEFAULT_TIMEOUT_MS, 15000);
  assert.equal(MAP_TIMEOUT_MIN_MS, 100);
  assert.equal(MAP_TIMEOUT_MAX_MS, 600000);
});

test("applyMapConfigPatch rejects invalid input before any write", () => {
  assert.throws(() => applyMapConfigPatch(null), /object/);
  assert.throws(() => applyMapConfigPatch([]), /object/);
  assert.throws(() => applyMapConfigPatch({ provider: "baidu" }), /provider/);
  assert.throws(() => applyMapConfigPatch({ timeoutMs: 50 }), /timeoutMs/);
  assert.throws(() => applyMapConfigPatch({ timeoutMs: 600001 }), /timeoutMs/);
  assert.throws(() => applyMapConfigPatch({ timeoutMs: "abc" }), /timeoutMs/);
  assert.throws(() => applyMapConfigPatch({ amapKey: 123 }), /amapKey/);
});

test("mapConfigSummary never carries the key", () => {
  const s = mapConfigSummary();
  assert.deepEqual(
    Object.keys(s).sort(),
    ["configPath", "hasMapAmapKey", "mapProvider", "mapTimeoutMs", "ok"],
  );
  assert.equal(s.ok, true);
  assert.equal(typeof s.hasMapAmapKey, "boolean");
  assert.equal(typeof s.mapTimeoutMs, "number");
  assert.equal(typeof s.configPath, "string");
  assert.ok(["amap", "osm"].includes(s.mapProvider));
});

test("parseLngLat / formatLngLat", () => {
  assert.deepEqual(parseLngLat("116.40,39.90"), [116.4, 39.9]);
  assert.deepEqual(parseLngLat(" 116.4 , 39.9 "), [116.4, 39.9]);
  assert.equal(parseLngLat("200,0"), null);
  assert.equal(parseLngLat("0,95"), null);
  assert.equal(parseLngLat("abc"), null);
  assert.equal(formatLngLat([116.4, 39.9]), "116.4,39.9");
});

test("parseLineParam keeps valid points, drops junk, decimates past cap", () => {
  assert.deepEqual(parseLineParam("116.4,39.9;116.6,40.05"), [[116.4, 39.9], [116.6, 40.05]]);
  assert.deepEqual(parseLineParam("bad;116.4,39.9;116.6,40.05"), [[116.4, 39.9], [116.6, 40.05]]);
  assert.deepEqual(parseLineParam(""), []);
  assert.deepEqual(parseLineParam(null), []);
  const many = [];
  for (let i = 0; i < 200; i += 1) many.push(`${116 + i / 1000},${39 + i / 1000}`);
  const out = parseLineParam(many.join(";"));
  assert.equal(out.length, 160); // MAX_POINTS
  assert.deepEqual(out[0], [116, 39]);
});

test("parseSizeParam clamps to sane image sizes", () => {
  assert.deepEqual(parseSizeParam(undefined, undefined), { width: 640, height: 260 });
  assert.deepEqual(parseSizeParam("abc", ""), { width: 640, height: 260 });
  assert.deepEqual(parseSizeParam(1000, 500), { width: 1000, height: 500 });
  assert.deepEqual(parseSizeParam(10, 10).width >= 64, true);
});

test("routeCardMeta projects tool output into card meta (v1, kind route)", () => {
  const meta = routeCardMeta({
    provider: "amap",
    geometry: [[116.4, 39.9], [116.5, 39.95], [116.6, 40.05]],
    distanceM: 28000,
    durationS: 3600,
    steps: [1, 2, 3],
    alternatives: [],
    fromName: "北京南站",
    toName: "首都机场",
  });
  assert.equal(meta.kind, "route");
  assert.equal(meta.v, 1);
  assert.equal(meta.provider, "amap");
  assert.equal(meta.distanceM, 28000);
  assert.equal(meta.durationS, 3600);
  assert.equal(meta.stepCount, 3);
  assert.equal(meta.alternatives, 0);
  assert.equal(meta.fromName, "北京南站");
  assert.equal(meta.toName, "首都机场");
  assert.ok(Array.isArray(meta.line) && meta.line.length >= 2);
  // 缺省字段：fromName/toName 为空时不出现在 meta 里（客户端按空串处理）。
  const bare = routeCardMeta({ geometry: [], distanceM: NaN, durationS: undefined, fromName: "", toName: 5 });
  assert.equal(bare.distanceM, 0);
  assert.equal(bare.durationS, 0);
  assert.ok(!("fromName" in bare) && !("toName" in bare));
  assert.ok(!("line" in bare));
});

// ---- 客户端：配置卡纯函数 ------------------------------------------------------
test("client parseTimeout: strict integers in range only", () => {
  assert.equal(P.parseTimeout("15000"), 15000);
  assert.equal(P.parseTimeout("100"), 100);
  assert.equal(P.parseTimeout("600000"), 600000);
  assert.equal(P.parseTimeout("99"), null);
  assert.equal(P.parseTimeout("600001"), null);
  assert.equal(P.parseTimeout("abc"), null);
  assert.equal(P.parseTimeout(""), null);
  assert.equal(P.parseTimeout("15.5"), null);
  assert.equal(P.parseTimeout(" 15000"), null);
  assert.equal(P.parseTimeout("1e4"), null);
});

test("client effectiveConfig / draftFrom / draftValid / configPatch", () => {
  const d = P.effectiveConfig(null);
  assert.equal(d.provider, "amap");
  assert.equal(d.hasAmapKey, false);
  assert.equal(d.timeoutMs, 15000);
  const osm = P.effectiveConfig({ mapProvider: "osm", mapTimeoutMs: "bad" });
  assert.equal(osm.provider, "osm");
  assert.equal(osm.timeoutMs, 15000);
  const draft = P.draftFrom({ mapProvider: "amap", hasMapAmapKey: true, mapTimeoutMs: 20000 });
  assert.equal(draft.amapKey, ""); // key 输入永远从空白开始
  assert.equal(draft.timeoutMs, "20000");
  assert.equal(P.draftValid({ provider: "amap", timeoutMs: "15000" }), true);
  assert.equal(P.draftValid({ provider: "osm", timeoutMs: "9" }), false);
  assert.equal(P.draftValid({ provider: "nope", timeoutMs: "15000" }), false);
  // 无改动 → 空补丁；有改动 → 只带变化的字段。
  assert.deepEqual(P.configPatch(P.draftFrom(draft ? { mapProvider: "osm", mapTimeoutMs: 20000 } : null), { mapProvider: "osm", mapTimeoutMs: 20000 }), {});
  const patch = P.configPatch({ provider: "osm", amapKey: "k1", timeoutMs: "30000" }, { mapProvider: "amap", mapTimeoutMs: 15000 });
  assert.deepEqual(patch, { provider: "osm", amapKey: "k1", timeoutMs: 30000 });
  assert.equal(P.isDirty(null, null), false); // 无补丁即无改动（加载中的拦截由卡片层的 mapIsDirtySafe 负责）
});

// ---- 客户端：地图几何纯函数 ----------------------------------------------------
test("client projectLine: viewBox 随路线比例，等比不变形", () => {
  const pr = P.projectLine([[116.4, 39.9], [116.6, 40.05]]);
  assert.ok(pr);
  assert.ok(pr.viewBox.startsWith("0 0 100 "));
  assert.equal(pr.points.split(" ").length, 2);
  assert.deepEqual(pr.start, pr.points.split(" ")[0].split(",").map(Number));
  assert.ok(pr.aspect > 0 && Number.isFinite(pr.height));
  // 所有点重合 → 最小画布，避免除零。
  const flat = P.projectLine([[116.4, 39.9], [116.4, 39.9]]);
  assert.equal(flat.viewBox, "0 0 100 8");
});

test("client mapFrame: 画框比例钳制与请求尺寸换算", () => {
  const wide = P.mapFrame(0.5);
  assert.equal(wide.requestW, 1024);
  assert.equal(wide.requestH, 512);
  assert.equal(wide.cssAspect, 2);
  const tall = P.mapFrame(0.2); // 低于下限 → 钳到 0.42
  assert.equal(tall.requestH, Math.round(1024 * 0.42));
  const flatBox = P.mapFrame(0.9); // 高于上限 → 钳到 0.68
  assert.equal(flatBox.requestH, Math.round(1024 * 0.68));
  const bad = P.mapFrame(-3);
  assert.equal(bad.requestH, Math.round(1024 * 0.42));
});

test("client staticMapUrl + decimateLine", () => {
  assert.deepEqual(P.decimateLine([[1, 2], [3, 4]], 5), [[1, 2], [3, 4]]);
  const many = [];
  for (let i = 0; i < 10; i += 1) many.push([i, i * 2]);
  const thin = P.decimateLine(many, 3);
  assert.equal(thin.length, 3);
  assert.deepEqual(thin[0], many[0]);
  assert.deepEqual(thin[2], many[9]);
  const url = P.staticMapUrl([[116.4, 39.9], [116.6, 40.05]], { requestW: 1024, requestH: 512 });
  assert.ok(url.startsWith("/dshyes/api/map/staticmap?w=1024&h=512&v=2&line="));
  assert.ok(url.includes(encodeURIComponent("116.4,39.9;116.6,40.05")));
});

test("client labelPlacement: 靠边翻转", () => {
  const left = P.labelPlacement([5, 5], 100, 40, 7);
  assert.equal(left.anchor, "start");
  const right = P.labelPlacement([90, 5], 100, 40, 7);
  assert.equal(right.anchor, "end");
  const bottom = P.labelPlacement([5, 39], 100, 40, 7);
  assert.ok(bottom.y < 39); // 贴底时标签翻到点上方
});

test("client formatDistance / formatDuration / amapUri", () => {
  assert.equal(P.formatDistance(0), "");
  assert.equal(P.formatDistance(999), "999 米");
  assert.equal(P.formatDistance(1000), "1.0 公里");
  assert.equal(P.formatDistance(28500), "28.5 公里");
  assert.equal(P.formatDuration(0), "");
  assert.equal(P.formatDuration(3540), "约 59 分钟");
  assert.equal(P.formatDuration(3600), "约 1 小时 0 分钟");
  assert.equal(P.amapUri("car", [[1, 2]], "a", "b"), null);
  const uri = P.amapUri("bus", [[116.4, 39.9], [116.6, 40.05]], "北京南站", "首都机场");
  assert.ok(uri.startsWith("https://uri.amap.com/navigation?"));
  assert.ok(uri.includes("from=116.4,39.9," + encodeURIComponent("北京南站")));
  assert.ok(uri.includes("to=116.6,40.05," + encodeURIComponent("首都机场")));
  assert.ok(uri.includes("mode=bus") && uri.includes("callnative=0") && uri.includes("src=dshyes"));
});

// ---- 客户端：路线卡片模型 ------------------------------------------------------
const ROUTE_META_OK = {
  kind: "route", v: 1, provider: "amap",
  line: [[116.4, 39.9], [116.5, 39.95], [116.6, 40.05]],
  distanceM: 28000, durationS: 3600, stepCount: 5, alternatives: 1,
  fromName: "北京南站", toName: "首都机场",
};

test("client routeMeta: 窄化与拒绝", () => {
  assert.equal(P.routeMeta(null), null);
  assert.equal(P.routeMeta({ kind: "other", v: 1 }), null);
  assert.equal(P.routeMeta({ kind: "route", v: 2 }), null);
  const m = P.routeMeta({ kind: "route", v: 1, line: [[116.4, 39.9, "x"], [116.6, "abc"], "junk"], distanceM: "28000", provider: "osrm" });
  assert.deepEqual(m.line, [[116.4, 39.9]]); // 非法点被丢弃
  assert.equal(m.distanceM, 0); // 非 number 退回 0
  assert.equal(m.provider, "OSRM");
  assert.equal(P.routeMeta(ROUTE_META_OK).line.length, 3);
});

test("client routeCardModel: 运行中/成功/失败三态", () => {
  const running = P.routeCardModel({ argsRaw: '{"origin":"A","destination":"B"}' }, "map_driving_route");
  assert.equal(running.running, true);
  assert.equal(running.label, "驾车");
  assert.equal(running.summary, "A → B");
  const done = P.routeCardModel({
    kind: "result", isError: false, meta: ROUTE_META_OK,
    call: { argsRaw: '{"origin":"x","destination":"y"}' },
    content: [{ type: "text", text: "1. 沿长安街向东" }],
  }, "map_transit_route");
  assert.equal(done.running, false);
  assert.equal(done.label, "公交");
  assert.equal(done.summary, "北京南站 → 首都机场"); // meta 地名优先于参数原文
  assert.equal(done.resultText, "1. 沿长安街向东");
  assert.equal(done.line.length, 3);
  const failed = P.routeCardModel({ kind: "result", isError: true, content: [{ type: "text", text: "配额超限" }] }, "map_walking_route");
  assert.equal(failed.failed, true);
  assert.equal(failed.errorText, "配额超限");
  const empty = P.routeCardModel(null, "map_driving_route");
  assert.equal(empty.running, true); // 无 block 也按运行中兜住，不抛错
});

// ---- 客户端：回合折叠与尾部槽位 -------------------------------------------------
function fakeOwner(routes, seq, produced) {
  const data = new Map();
  data.set("map-routes", { routes });
  if (produced !== undefined) data.set("deliverables", { produced });
  return { turn: { data: { get: (k) => data.get(k) } }, seq };
}

test("client routeTurnDefinition: 折叠本轮路线结果", () => {
  const def = P.routeTurnDefinition();
  assert.equal(def.kind, "map-routes");
  assert.deepEqual(def.match({ type: "turn/start", data: { turn: "t1" } }), { id: "t1", role: "start" });
  assert.equal(def.match({ type: "user/message", data: {} }), null);
  const ctx = { state: null };
  ctx.state = def.start(ctx, { event: { data: { turn: "t1" } } });
  ctx.state = def.update(ctx, { event: { type: "tool/call", data: { turn: "t1", callId: "c1", name: "map_driving_route", arguments: '{"origin":"北京南站","destination":"首都机场"}' } } });
  ctx.state = def.update(ctx, { event: { type: "tool/result", seq: 7, data: { turn: "t1", meta: ROUTE_META_OK, message: { isError: false, source: { callId: "c1" } } } } });
  // 失败结果与未知工具的 result 都被忽略。
  ctx.state = def.update(ctx, { event: { type: "tool/result", seq: 8, data: { turn: "t1", meta: ROUTE_META_OK, message: { isError: true, source: { callId: "c2" } } } } });
  ctx.state = def.update(ctx, { event: { type: "tool/call", data: { turn: "t1", callId: "c3", name: "read", arguments: "{}" } } });
  ctx.state = def.update(ctx, { event: { type: "tool/result", seq: 9, data: { turn: "t1", meta: ROUTE_META_OK, message: { isError: false, source: { callId: "c3" } } } } });
  const loc = def.buildLocationData(ctx, "turn", null);
  assert.equal(loc.kind, "turn");
  assert.equal(loc.value.routes.length, 1);
  assert.equal(loc.value.routes[0].callId, "c1");
  assert.equal(def.buildLocationData(ctx, "session", null), null);
});

test("client selectTurnRoutes / turnRouteCardModel: 逐条渲染与槽位语义", () => {
  assert.equal(P.selectTurnRoutes(fakeOwner([], 10)), null);
  assert.equal(P.turnRouteCardModel({}), null);
  const r1 = { callId: "c1", toolName: "map_driving_route", argsRaw: "{}", meta: ROUTE_META_OK, seq: 5 };
  const r2 = { ...r1, callId: "c2", toolName: "map_bicycling_route", seq: 7 };
  const sel = P.selectTurnRoutes(fakeOwner([r1, r2], 10));
  assert.equal(sel.routes.length, 2);
  assert.equal(sel.produced, 0);
  // 链式槽位：matched 进来 → displaced true（挤掉了官方行）。
  const chain = P.turnRouteCardModel({ matched: { routes: [r1] } });
  assert.equal(chain.displaced, true);
  assert.equal(chain.models.length, 1);
  // 列表式槽位：自推导 → displaced false。
  const list = P.turnRouteCardModel(fakeOwner([r1, r2], 10));
  assert.equal(list.displaced, false);
  assert.equal(list.models.length, 2);
  // 超过 MAX_TURN_ROUTES → 截断并保留 total。
  const many = [r1, r2, { ...r1, callId: "c3", seq: 6 }, { ...r1, callId: "c4", seq: 8 }, { ...r1, callId: "c5", seq: 9 }];
  const capped = P.turnRouteCardModel(fakeOwner(many, 10));
  assert.equal(capped.models.length, P.MAX_TURN_ROUTES);
  assert.equal(capped.total, 5);
  assert.equal(P.MAX_TURN_ROUTES, 3);
  // 产出文件计数：seq 大于本轮收尾 seq 的不算。
  const withFiles = P.turnRouteCardModel(fakeOwner([r1], 10, [{ seq: 5 }, { seq: 99 }]));
  assert.equal(withFiles.produced, 1);
});

test("client slotKind / 槽位常量", () => {
  assert.equal(P.slotKind({ slots: { spec: () => ({ kind: "list" }) } }), "list");
  assert.equal(P.slotKind({ slots: { spec: () => ({ kind: "chain" }) } }), "chain");
  assert.equal(P.slotKind({ slots: { spec: () => null } }), undefined);
  assert.equal(P.slotKind({ slots: {} }), undefined);
  assert.equal(P.slotKind(null), undefined);
  assert.equal(P.slotKind({ slots: { spec: () => { throw new Error("boom"); } } }), undefined);
  assert.equal(P.TURN_TAIL_SLOT, "conversation.chat.turnTail");
  assert.equal(P.TURN_TAIL_ID, "dshyes-turn-routes"); // 与旧插件并存不撞车
  assert.deepEqual(Object.keys(P.ROUTE_TOOLS).sort(), [
    "map_bicycling_route", "map_driving_route", "map_transit_route", "map_walking_route",
  ]);
});

test("client api surface: Section/NavIcon/init 均已导出", () => {
  assert.equal(typeof maptools.Section, "function");
  assert.equal(typeof maptools.NavIcon, "function");
  assert.equal(typeof maptools.init, "function");
  assert.equal(typeof maptools.Api.mapLoad, "function");
  assert.equal(typeof maptools.Api.mapSave, "function");
});
