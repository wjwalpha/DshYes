/**
 * 把 node 风格 (req, res) 路由处理器适配成 Connection Fetch 路由的
 * (request) => Response 契约。
 *
 * 为什么需要：webServer 的前缀/exact 路由表只挂在本地监听器上；远程访问
 * 入口（如 8998 / __remote）的分发表里没有它，卡片里的静态地图请求在远程
 * 入口下必然 404。而 exact Connection Fetch 路由（ctx.connection.fetch.register）
 * 是宿主明确支持的"RPC 信封之外响应"通道，本地 webServer 的 /api 桥与远程
 * 入口都经共享 Fetch handler 分发它（非 owner Peer 403，卡片退回自绘示意图）。
 *
 * 适配语义：
 *   - req.method / req.url 原样透传；handler 里 new URL(req.url, base) 不受影响。
 *   - req.on("close") 映射到 request.signal 的 abort（用户切走/刷新时取消上游）。
 *   - res.writeHead / res.end 收集成 Response；HEAD 无 body。
 *   - handler 同步抛错折成 500 文本响应，不让 Promise 悬空。
 */
export function nodeHandlerToFetch(handler) {
  return (request) =>
    new Promise((resolve) => {
      const chunks = [];
      let status = 200;
      let headers = {};
      const res = {
        writeHead(s, h) {
          status = s;
          if (h) Object.assign(headers, h);
          return res;
        },
        end(body) {
          if (body != null) chunks.push(Buffer.from(body));
          const payload = chunks.length ? Buffer.concat(chunks) : null;
          resolve(new Response(payload, { status, headers }));
        },
      };
      const signal = request.signal;
      const req = {
        method: request.method,
        url: request.url,
        on(ev, cb) {
          if (ev === "close" && signal) signal.addEventListener("abort", cb, { once: true });
        },
        off(ev, cb) {
          if (ev === "close" && signal) signal.removeEventListener("abort", cb);
        },
      };
      Promise.resolve()
        .then(() => handler(req, res))
        .catch((err) => {
          resolve(new Response(String(err?.message ?? err), { status: 500 }));
        });
    });
}