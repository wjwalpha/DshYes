/**
 * dshyes restart — 客户端注入脚本（由 lib/restart/index.js 内联进 index.html）。
 *
 * 在 DSH GUI 的账号菜单（含「意见反馈」项、以 登录/退出登录 收尾的那个
 * [role=menu]）末尾插入「重启服务」项。菜单是 React portal，每次打开重建，
 * 所以用 MutationObserver 常驻盯防：菜单一出现（且没被插过）就补插。
 *
 * 点击后：关掉菜单 → 确认弹窗（先确认再重启，防误触）→ 确认后全屏遮罩
 * 「正在重启服务…」→ POST /dshyes/api/restart → 服务回来后 location.reload()。
 * iOS PWA 下同样工作（同源 fetch 带 cookie）。
 *
 * 纯 vanilla、零依赖、全程 try/catch 静默降级：注入失败绝不影响页面本体。
 */
(function () {
  "use strict";
  try {
    var FLAG = "data-dshyes-restart";
    var restarting = false; // 防连点：等待恢复期间再点「重启」会把刚起来的服务又杀掉、拥堵窗口（实测 20-50s）归零重来
    var currentUi = null;   // 等待遮罩引用：重启进行中再点菜单项只把遮罩找回，不发起新一轮
    var isZh = /^zh/i.test(navigator.language || document.documentElement.lang || "");
    var LABEL = isZh ? "重启服务" : "Restart server";
    var T_TITLE = isZh ? "正在重启服务" : "Restarting server";
    var T_WAIT = isZh ? "页面将在服务恢复后自动刷新…" : "The page will reload automatically once the service is back…";
    var T_FAIL = isZh ? "重启失败" : "Restart failed";
    var T_TIMEOUT = isZh
      ? "重启超时：服务可能没有自动拉起。请在终端执行 dshyes start 后手动刷新页面。"
      : "Restart timed out: the service may not have come back. Run `dshyes start` in a terminal, then refresh manually.";
    var T_CONFIRM_TITLE = isZh ? "确认重启服务？" : "Restart the server?";
    var T_CONFIRM_BODY = isZh
      ? "重启期间页面会断开约 20~50 秒，进行中的对话回合会中断；服务恢复后页面自动刷新。"
      : "The page will be unreachable for roughly 20-50s and any in-progress turn will be interrupted. It reloads automatically once the service is back.";
    var T_CONFIRM_YES = isZh ? "确认重启" : "Restart";
    var T_CONFIRM_NO = isZh ? "取消" : "Cancel";
    var CONFIRM_FLAG = "data-dshyes-restart-confirm";
    var ICON =
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>';

    var ACCOUNT_SIG = /意见反馈|Feedback/;
    var ANCHOR_SIG = /退出登录|Sign out|登录|Sign in/;

    function visible(el) {
      if (!el || !el.getBoundingClientRect) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }

    /* ── 遮罩 ── */
    function overlay() {
      var ov = document.createElement("div");
      ov.setAttribute("style",
        "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;" +
        "background:rgba(0,0,0,.45);backdrop-filter:blur(2px);");
      var card = document.createElement("div");
      var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      card.setAttribute("style",
        "max-width:min(420px,86vw);padding:18px 22px;border-radius:12px;font:14px/1.6 system-ui,sans-serif;" +
        "box-shadow:0 8px 32px rgba(0,0,0,.35);" +
        (dark ? "background:#26262a;color:#e8e8ea;" : "background:#fff;color:#1c1c1e;"));
      var title = document.createElement("div");
      title.setAttribute("style", "font-weight:600;margin-bottom:6px;");
      title.textContent = T_TITLE;
      var body = document.createElement("div");
      body.setAttribute("style", "white-space:pre-wrap;word-break:break-word;");
      card.appendChild(title);
      card.appendChild(body);
      ov.appendChild(card);
      ov.addEventListener("click", function () { try { ov.remove(); } catch {} });
      document.body.appendChild(ov);
      return {
        el: ov,
        setStatus: function (text) { try { body.textContent = text; } catch {} },
        close: function () { try { ov.remove(); } catch {} },
      };
    }

    /* ── 确认弹窗：点「重启服务」先确认再真重启（防误触；Esc/点窗外=取消） ── */
    function confirmRestart() {
      var existing = null;
      try { existing = document.querySelector("[" + CONFIRM_FLAG + "]"); } catch {}
      if (existing) { try { document.body.appendChild(existing); } catch {} return; } // 已开着：提到最前，不叠加
      var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      var ov = document.createElement("div");
      ov.setAttribute(CONFIRM_FLAG, "true");
      ov.setAttribute("style",
        "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;" +
        "background:rgba(0,0,0,.45);backdrop-filter:blur(2px);");
      var card = document.createElement("div");
      card.setAttribute("style",
        "max-width:min(420px,86vw);padding:18px 22px;border-radius:12px;font:14px/1.6 system-ui,sans-serif;" +
        "box-shadow:0 8px 32px rgba(0,0,0,.35);" +
        (dark ? "background:#26262a;color:#e8e8ea;" : "background:#fff;color:#1c1c1e;"));
      var title = document.createElement("div");
      title.setAttribute("style", "font-weight:600;margin-bottom:6px;");
      title.textContent = T_CONFIRM_TITLE;
      var body = document.createElement("div");
      body.setAttribute("style", "word-break:break-word;");
      body.textContent = T_CONFIRM_BODY;
      var btnRow = document.createElement("div");
      btnRow.setAttribute("style", "display:flex;gap:10px;justify-content:flex-end;margin-top:16px;");
      function mkBtn(label, primary, fn) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.setAttribute("style",
          "padding:7px 16px;border-radius:8px;font:inherit;cursor:pointer;" +
          (primary
            ? "border:1px solid transparent;font-weight:600;" + (dark ? "background:#e8e8ea;color:#1c1c1e;" : "background:#1c1c1e;color:#fff;")
            : "background:transparent;color:inherit;border:1px solid " + (dark ? "rgba(232,232,234,.35);" : "rgba(28,28,30,.3);")));
        b.addEventListener("click", function (ev) { try { ev.stopPropagation(); } catch {} fn(); }, true);
        return b;
      }
      function onKey(ev) {
        if (ev && ev.key === "Escape") { try { ev.stopPropagation(); } catch {} close(); }
      }
      function close() {
        try { document.removeEventListener("keydown", onKey, true); } catch {}
        try { ov.remove(); } catch {}
      }
      btnRow.appendChild(mkBtn(T_CONFIRM_NO, false, close));
      btnRow.appendChild(mkBtn(T_CONFIRM_YES, true, function () { close(); restart(); }));
      card.appendChild(title);
      card.appendChild(body);
      card.appendChild(btnRow);
      ov.appendChild(card);
      card.addEventListener("click", function (ev) { try { ev.stopPropagation(); } catch {} }); // 点卡片内不关闭
      ov.addEventListener("click", close); // 点窗外 = 取消
      document.addEventListener("keydown", onKey, true);
      document.body.appendChild(ov);
    }

    /* ── 重启流程：POST → 轮询首页 → reload ── */
    function restart() {
      if (restarting) {
        if (currentUi) { try { document.body.appendChild(currentUi.el); } catch {} }
        return;
      }
      restarting = true;
      var ui = overlay();
      currentUi = ui;
      ui.setStatus(T_WAIT);
      fetch("/dshyes/api/restart", {
        method: "POST",
        headers: { "x-dshyes-restart": "1" },
        credentials: "same-origin",
      })
        .then(function (resp) {
          return resp.json().catch(function () { return {}; }).then(function (j) { return { status: resp.status, j: j }; });
        })
        .then(function (r) {
          if (r.status === 200 && r.j && r.j.ok) {
            pollBack(ui);
            return;
          }
          var msg = (r.j && (r.j.error || r.j.detail)) || (isZh ? "请求被拒绝（HTTP " + r.status + "）" : "Request rejected (HTTP " + r.status + ")");
          if (r.j && r.j.setup) msg += "\n\n" + r.j.setup;
          restarting = false;
          ui.setStatus(T_FAIL + "：\n" + msg);
        })
        .catch(function (err) {
          restarting = false;
          ui.setStatus(T_FAIL + "：\n" + (err && err.message ? err.message : String(err)));
        });
    }

    function pollBack(ui) {
      // RestartSec=5 + 冷启动几秒：首轮 5s 后开始探测，之后 1.5s 一次。
      // 防挂死措施（2026-12-11 实机踩坑：远程隧道半死连接让 fetch 永不
      // settle，轮询冻在等待文案上）：
      //   1. 每次探测 8s AbortController 超时——挂死按失败处理，继续重试；
      //   2. 120s 封顶按真实时间算（Date.now），不靠名义间隔累加。预算从 40s 提上来：
      //      实测重启后服务有 20-50s「已监听但拥堵半死」窗口（watchdog 多次记录），
      //      40s 等不到恢复；期间再点重启还会把窗口归零（2026-12-11 三次点击叠加实测）。
      // 探测目标用 /dshyes/api/general 而不是 "/"（2026-12-11 局域网实机）：
      //   - GET / 在远程入口走页面代理（forwardHttp），上游半死时代理挂起，
      //     探测跟着干挂到超时；/dshyes/api/* 走 fetch 代理，连接拒绝快速失败；
      //   - /general 恒 200、无副作用、在远程白名单里，且 200 = 插件已激活，
      //     比「HTTP 端口通」更接近「服务真的回来了」；
      //   - 重启按钮的 POST 本身就证明 API 路径类从用户的入口一定可达。
      // 遮罩上实时显示探测进度/错误，超时文案附自检信息——浏览器侧网络问题
      // （隧道/代理/扩展）服务端日志看不到，得靠用户截图回传定位。
      var t0 = Date.now();
      var attempts = 0;
      var lastErr = "";
      function tick(first) {
        setTimeout(function () {
          var ctrl = null;
          var timer = 0;
          try {
            if (typeof AbortController !== "undefined") {
              ctrl = new AbortController();
              timer = setTimeout(function () { try { ctrl.abort(); } catch {} }, 8000);
            }
          } catch {}
          fetch("/dshyes/api/general", {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
            signal: ctrl ? ctrl.signal : undefined,
          })
            .then(function (r) {
              try { clearTimeout(timer); } catch {}
              // 只有 2xx 才算回来：502/503/504（远程入口活着但本地还没就绪）
              // 和 404（进程起了但插件没激活）都继续等。
              if (r && r.ok) { try { location.reload(); } catch {} return; }
              throw new Error("HTTP " + (r ? r.status : "?"));
            })
            .catch(function (err) {
              try { clearTimeout(timer); } catch {}
              attempts += 1;
              lastErr = err && err.name === "AbortError"
                ? "探测挂起 8s 被中止（服务多半仍在启动拥堵中）"
                : (err && err.message ? err.message : String(err));
              if (Date.now() - t0 >= 120000) {
                restarting = false; // 本轮结束，放行手动重试
                ui.setStatus(
                  T_TIMEOUT +
                  "\n\n自检：探测目标 " + location.origin + "/dshyes/api/general\n已探测 " + attempts + " 次\n最后错误：" + lastErr
                );
                return;
              }
              ui.setStatus(T_WAIT + "\n（已等 " + Math.round((Date.now() - t0) / 1000) + "s · 第 " + attempts + " 次探测失败：" + lastErr + "，继续重试…）");
              tick(false);
            });
        }, first ? 5000 : 1500);
      }
      tick(true);
    }

    /* ── 菜单注入 ── */
    function normalizeClone(clone) {
      // 克隆体只留 图标span + 文本span，其余子节点（快捷键角标等）清掉。
      var spans = clone.querySelectorAll(":scope > span");
      for (var i = 0; i < spans.length; i++) {
        if (i >= 2) { try { spans[i].remove(); } catch {} }
      }
      var kids = clone.children;
      if (kids.length >= 2) {
        try { kids[0].innerHTML = ICON; } catch {}
        var label = kids[1];
        // 文本可能散在多个节点里，统一成单文本节点。
        try { label.textContent = ""; label.appendChild(document.createTextNode(LABEL)); } catch {}
      } else if (kids.length === 1) {
        try { kids[0].textContent = LABEL; } catch {}
      }
      clone.setAttribute(FLAG, "true");
      clone.setAttribute("role", "menuitem");
      clone.addEventListener("click", function (ev) {
        try { ev.preventDefault(); ev.stopPropagation(); } catch {}
        try {
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        } catch {}
        if (restarting) restart(); // 等待遮罩已挂着：只找回遮罩，不再弹确认
        else confirmRestart();
      }, true);
      return clone;
    }

    // 实测 DOM（dsh-client-ui primitives）：menu > viewport[role=presentation]
    // > div[data-slot](display:contents) > div._itemWrap_ > button[role=menuitem]。
    // menuitem 外面包着一层行 wrapper——克隆体必须插在 wrapper 那一层（行与行
    // 平级），插进 wrapper 内部会挤在同一行里。从锚点向上爬：只要父层是
    // 「单孩子且含 menuitem」的包装就继续上爬，停在行 wrapper 上。
    function findRow(anchor, menu) {
      var row = anchor;
      var p = row.parentElement;
      while (
        p && p !== menu && menu.contains(p) &&
        p.children.length === 1 &&
        p.getAttribute("role") !== "presentation" &&
        p.querySelector('[role="menuitem"]')
      ) {
        row = p;
        p = row.parentElement;
      }
      return row;
    }

    function injectInto(menu) {
      if (menu.querySelector("[" + FLAG + "]")) return; // 这个菜单实例已插过
      var items = menu.querySelectorAll('[role="menuitem"]');
      var hasSig = false;
      var anchor = null;
      for (var i = 0; i < items.length; i++) {
        var t = (items[i].textContent || "").trim();
        if (ACCOUNT_SIG.test(t)) hasSig = true;
        if (ANCHOR_SIG.test(t)) anchor = items[i]; // 取最后一个（登录/退出登录在末尾）
      }
      if (!hasSig || !anchor || !anchor.parentElement) return;
      var clone;
      try {
        clone = anchor.cloneNode(true);
      } catch { return; }
      normalizeClone(clone);
      var row = findRow(anchor, menu);
      var host = row.parentElement;
      if (!host) return;
      try {
        host.insertBefore(clone, row.nextSibling);
      } catch {}
    }

    function scan() {
      try {
        var menus = document.querySelectorAll('[role="menu"]');
        for (var i = 0; i < menus.length; i++) {
          if (visible(menus[i])) injectInto(menus[i]);
        }
      } catch {}
    }

    var raf = 0;
    function schedule() {
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; scan(); });
    }

    scan();
    try {
      new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    } catch {}
    // portal 重建/locale 切换等兜底：低频再扫。
    try { setInterval(schedule, 2000); } catch {}
  } catch (e) {
    /* 注入失败静默：绝不影响页面本体 */
  }
})();
