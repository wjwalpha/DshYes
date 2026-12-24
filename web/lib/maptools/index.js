/**
 * dshyes map tools — server half (ported from dsh-map-tools v0.7.4).
 *
 * Seven tools (4 route + geocode + reverse-geocode + POI search) over Amap
 * with free OSRM/Nominatim/Photon fallbacks, plus:
 *   - GET/POST /dshyes/api/map/config   — settings (summary-only GET, live reload)
 *   - GET      /dshyes/api/map/staticmap — route-card map image (key stays host-side)
 *
 * Settings live in dshyes-general.json (flat map* keys, HA-settings pattern).
 * Config saves rebuild the provider clients and re-register the tools, so a
 * new key/provider/timeout is live immediately without a restart.
 */
import { AmapClient } from "./clients/amap.js";
import { OsrmClient } from "./clients/osrm.js";
import { NominatimClient } from "./clients/nominatim.js";
import { PhotonClient } from "./clients/photon.js";
import { registerRouteTools } from "./tools/routes.js";
import { registerGeocodeTools } from "./tools/geocode.js";
import { registerPoiTool } from "./tools/poi.js";
import { parseLngLat } from "./types.js";
import { readMapSettings } from "./config.js";
import { createMapConfigHandler } from "./config-route.js";
import { createStaticMapHandler } from "./staticmap-route.js";
import { nodeHandlerToFetch } from "./fetch-route-adapter.js";

/** 当前生效的客户端集合；静态地图路由按需读它（保存配置后会被替换）。 */
let current;
let disposeTools = () => {};

/** Build (or rebuild) the provider clients from the current settings. */
function buildClients(config) {
  // Provider selection: exactly one primary source per provider.
  const amap =
    config.provider === "amap" && config.amapKey
      ? new AmapClient({ key: config.amapKey, timeoutMs: config.timeoutMs, maxQps: config.maxQps })
      : undefined;
  const osrm = new OsrmClient({ timeoutMs: config.timeoutMs });
  const nominatim = new NominatimClient({
    timeoutMs: config.timeoutMs,
    userAgent: "dshyes/1.0 (personal DeepSeek Harness plugin; https://github.com/wjwalpha/DshYes)",
  });
  const photon = new PhotonClient({ timeoutMs: config.timeoutMs, lang: config.language });
  /** Resolve an address (or `lng,lat`) to coordinates, using the active provider. */
  async function resolve(text, signal) {
    const coord = parseLngLat(text);
    if (coord) return coord;
    if (amap) {
      const r = await amap.geocode(text, signal);
      return r.location;
    }
    // Free sources cannot reliably geocode Chinese addresses (Nominatim is
    // blocked on many CN networks, Photon returns 400 for CJK queries) — give
    // an actionable prompt instead of a raw provider error.
    throw new Error(
      `免费数据源无法可靠解析中文地址："${text}"。请直接提供 "lng,lat" 坐标，或在 dshyes 设置 → 地图配置里填入高德 amapKey（https://console.amap.com/dev/key/app）。`,
    );
  }
  /** Resolve the city code for a point (transit queries need city1/city2).
   *  Amap v5 transit accepts only an adcode (e.g. "110000" / "110101") or a
   *  citycode (e.g. "010") — bare city names like "北京" are rejected with
   *  INVALID_PARAMS. Prefer the adcode from geocoding; fall back to the city
   *  name as a last resort. */
  async function resolveCity(text, signal) {
    const coord = parseLngLat(text);
    if (amap) {
      const r = coord ? await amap.reverseGeocode(coord, signal) : await amap.geocode(text, signal);
      if (r.adcode) return r.adcode;
      const city = r.city ?? "";
      return city.replace(/市$/, "");
    }
    return "";
  }
  return { amap, osrm, nominatim, photon, resolve, resolveCity };
}

/** Register every tool under the current clients; returns a disposer. */
function registerAll(ctx, clients) {
  const disposers = [];
  const routeClients = {
    amap: clients.amap,
    osrm: clients.osrm,
    resolve: clients.resolve,
    resolveCity: clients.resolveCity,
  };
  // 逐族隔离：一族注册失败（schema bug、registry 变更）只记日志，不连坐其他
  // 族，更不能把异常抛回 apply()——2026-12-08 事故里一个 JsonSchemaError 中断
  // 了整个插件 apply，map 路由和 archive 半被连坐跳过。
  const safeRegister = (fn, label) => {
    try {
      fn();
    } catch (err) {
      console.error(`[dshyes] map tools "${label}" failed to register:`, err);
    }
  };
  safeRegister(() => registerRouteTools(ctx, routeClients, disposers), "routes");
  safeRegister(() => registerGeocodeTools(ctx, { amap: clients.amap, nominatim: clients.nominatim, photon: clients.photon }, disposers), "geocode");
  safeRegister(() => registerPoiTool(ctx, { amap: clients.amap, resolve: clients.resolve }, disposers), "poi");
  return () => {
    for (const d of disposers) {
      if (typeof d === "function") {
        try {
          d();
        } catch {}
      }
    }
  };
}

/** Rebuild clients + tool instances (called after a config save). */
function reloadMapTools(ctx) {
  disposeTools();
  current = buildClients(readMapSettings());
  disposeTools = registerAll(ctx, current);
}

/**
 * Wire the map tools into the host. Called from lib/host.js apply().
 * Cordis runs the effect disposers on plugin reload/unload, so the tools and
 * routes tear down cleanly with the bundle.
 */
export function applyMapTools(ctx) {
  // Tools under an effect: the returned disposer runs on explicit reload
  // (we call it via reloadMapTools) and on plugin unload (fiber disposal).
  ctx.effect(() => {
    try {
      current = buildClients(readMapSettings());
      disposeTools = registerAll(ctx, current);
    } catch (err) {
      // 配置损坏或注册异常只降级 map 工具本身：路由照常注册（staticmap
      // 处理器经 current?.amap 优雅退化），插件 apply 不被中断。
      console.error("[dshyes] map tools failed to initialize:", err);
      current = undefined;
    }
    return () => {
      disposeTools();
      current = undefined;
    };
  }, "dshyes: map tools");

  ctx.inject(["webServer"], (wsCtx) => {
    // register() 的返回值是唯一的撤销手段（exact 表里同路径重复注册会抛
    // "duplicate route"），必须挂到 effect 上：否则卸载后旧处理器留在表里，
    // 重载时新注册撞重复报错被静默吞掉，路由永远停在上一个版本。
    wsCtx.effect(() => {
      const disposeConfig = wsCtx.webServer.register({
        kind: "exact",
        path: "/dshyes/api/map/config",
        handler: createMapConfigHandler(() => reloadMapTools(ctx)),
      });
      const disposeStaticMap = wsCtx.webServer.register({
        kind: "exact",
        path: "/dshyes/api/map/staticmap",
        handler: createStaticMapHandler(() => current?.amap),
      });
      return () => {
        try { disposeConfig?.(); } catch {}
        try { disposeStaticMap?.(); } catch {}
      };
    }, "dshyes: map routes");
  });

  // 远程访问入口不走 webServer 前缀表（那里只挂本地监听器）：exact Connection
  // Fetch 路由是宿主"RPC 信封之外响应"的通道，本地 /api 桥与远程入口都经共享
  // Fetch handler 分发它（非 owner Peer 403，卡片退回自绘示意图）。同一套处理器
  // 在 /api 路径下再挂一份，远程入口的地图卡才有真图可取。
  ctx.inject(["connection"], (cctx) => {
    cctx.effect(() => {
      const disposeConfig = cctx.connection.fetch.register({
        path: "/api/dshyes.map.config",
        methods: ["GET", "HEAD", "POST"],
        requestBody: "buffered",
        fetch: nodeHandlerToFetch(createMapConfigHandler(() => reloadMapTools(ctx))),
      });
      const disposeStaticMap = cctx.connection.fetch.register({
        path: "/api/dshyes.map.staticmap",
        methods: ["GET", "HEAD"],
        requestBody: "buffered",
        fetch: nodeHandlerToFetch(createStaticMapHandler(() => current?.amap)),
      });
      return () => {
        try { disposeConfig?.(); } catch {}
        try { disposeStaticMap?.(); } catch {}
      };
    }, "dshyes: map connection routes");
  });
}
