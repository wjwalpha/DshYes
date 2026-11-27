		function initSessionMenu() {
			var LONG_PRESS_MS = 550;
			var timer = null;
			var menu = null;

			function findSessionItems() {
				return document.querySelectorAll('[data-session-id], [class*="session-item"], [class*="SessionItem"], [class*="sessionRow"], [role="menuitem"][class*="session"]');
			}
			// The host's real row is [class*="sessionRow"] (hashed CSS module,
			// e.g. YDXeBa_sessionRow) carrying data-row-key="session:<id>";
			// [data-session-id] alone is the display:none star slot inside the
			// row, so closest() on it never matches a touch target.
			var SESSION_HIT = '[data-session-id], [class*="session-item"], [class*="SessionItem"], [class*="sessionRow"]';
			function sessionIdOf(item) {
				var key = item.getAttribute("data-row-key") || "";
				if (key.startsWith("session:")) return key.slice("session:".length);
				return item.getAttribute("data-session-id") || "";
			}
			function createMenu(x, y, sessionId, label) {
				removeMenu();
				menu = document.createElement("div");
				menu.style.cssText = "position:fixed;z-index:10000;min-width:160px;background:var(--dsw-alias-bg-layer-1,#1e1e1e);border:1px solid var(--dsw-alias-border-l2,#333);border-radius:10px;padding:6px 0;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-size:14px;";
				menu.setAttribute("data-dshyes-menu", "1");

				var items = [
					{ label: "重命名", action: "rename" },
					{ label: "导出 JSON", action: "export" },
					{ label: "删除", action: "delete", danger: true }
				];
				items.forEach(function (item) {
					var btn = document.createElement("div");
					btn.style.cssText = "padding:10px 16px;cursor:pointer;color:" + (item.danger ? "#ef4444" : "var(--dsw-alias-text-primary,#eee)") + ";";
					btn.textContent = item.label;
					btn.addEventListener("click", function (e) {
						e.stopPropagation();
						removeMenu();
						doAction(item.action, sessionId, label);
					});
					menu.appendChild(btn);
				});

				// Position (keep on screen)
				var mw = 160, mh = items.length * 42 + 12;
				var px = Math.min(x, window.innerWidth - mw - 8);
				var py = Math.min(y, window.innerHeight - mh - 8);
				menu.style.left = px + "px";
				menu.style.top = py + "px";
				document.body.appendChild(menu);

				// Close on the NEXT gesture's pointerdown outside the menu.
				// A click-based close is killed by the synthetic click that
				// follows touchend of the long-press itself (menu vanished on
				// finger lift in headless CDP; pointerdown of a new gesture
				// cannot be part of the opening gesture).
				setTimeout(function () {
					document.addEventListener("pointerdown", function close(ev) {
						if (menu && !menu.contains(ev.target)) {
							removeMenu();
						}
						document.removeEventListener("pointerdown", close);
					}, { capture: true });
				}, 0);
			}
			function removeMenu() {
				if (menu) { menu.remove(); menu = null; }
			}
			// Custom confirmation modal — native confirm() gets covered by the
			// sidebar overlay on mobile. Uses z-index 100000 to sit on top.
			function showConfirm(message) {
				return new Promise(function (resolve) {
					var overlay = document.createElement("div");
					overlay.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;padding:20px;";
					var box = document.createElement("div");
					box.style.cssText = "background:var(--dsw-alias-bg-layer-1,#1e1e1e);border:1px solid var(--dsw-alias-border-l2,#333);border-radius:12px;padding:20px;max-width:320px;width:100%;box-shadow:0 12px 48px rgba(0,0,0,0.5);";
					var msg = document.createElement("div");
					msg.style.cssText = "color:#eee;font-size:15px;line-height:1.5;margin-bottom:16px;";
					msg.textContent = message;
					var btnRow = document.createElement("div");
					btnRow.style.cssText = "display:flex;gap:8px;justify-content:flex-end;";
					var cancel = document.createElement("button");
					cancel.textContent = "取消";
					cancel.style.cssText = "padding:8px 16px;border-radius:8px;border:1px solid #444;background:transparent;color:#ccc;font-size:14px;cursor:pointer;";
					cancel.addEventListener("click", function () { overlay.remove(); resolve(false); });
					var confirmBtn = document.createElement("button");
					confirmBtn.textContent = "删除";
					confirmBtn.style.cssText = "padding:8px 16px;border-radius:8px;border:none;background:#ef4444;color:#fff;font-size:14px;font-weight:600;cursor:pointer;";
					confirmBtn.addEventListener("click", function () { overlay.remove(); resolve(true); });
					btnRow.appendChild(cancel);
					btnRow.appendChild(confirmBtn);
					box.appendChild(msg);
					box.appendChild(btnRow);
					overlay.appendChild(box);
					overlay.addEventListener("click", function (e) {
						if (e.target === overlay) { overlay.remove(); resolve(false); }
					});
					document.body.appendChild(overlay);
				});
			}
			async function doAction(action, sessionId, label) {
				if (action === "rename") {
					var name = prompt("重命名会话:", label || "");
					if (name && name.trim()) {
						await fetch("/dshyes/api/session/rename", {
							method: "POST",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ sessionId: sessionId, name: name.trim() })
						});
					}
				} else if (action === "export") {
					var resp = await fetch("/dshyes/api/session/export?sessionId=" + encodeURIComponent(sessionId));
					if (resp.ok) {
						var blob = await resp.blob();
						var a = document.createElement("a");
						a.href = URL.createObjectURL(blob);
						a.download = (label || "session") + ".json";
						a.click();
						setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
					}
				} else if (action === "delete") {
					var ok = await showConfirm("确定删除会话「" + (label || "") + "」？");
					if (!ok) return;
					await fetch("/dshyes/api/session/delete", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ sessionId: sessionId })
					});
				}
			}

			// Long-press detection on session items
			var downX = 0, downY = 0;
			function onPointerDown(e) {
				if (e.pointerType !== "touch") return;
				var item = e.target.closest(SESSION_HIT);
				if (!item) return;
				var x = e.clientX, y = e.clientY;
				downX = x; downY = y;
				var sessionId = sessionIdOf(item);
				var label = item.textContent?.trim()?.slice(0, 40) || "";
				timer = setTimeout(function () {
					timer = null;
					navigator.vibrate?.(10);
					createMenu(x, y, sessionId, label);
				}, LONG_PRESS_MS);
			}
			function onPointerMove(e) {
				if (!timer) return;
				// Abort the long-press once the finger travels: the old check
				// read a dataset._sx that was never written, so it always
				// compared 0 and scrolling never cancelled the menu.
				if (Math.abs(e.clientX - downX) > 10 || Math.abs(e.clientY - downY) > 10) {
					clearTimeout(timer); timer = null;
				}
			}
			function onPointerUp() {
				if (timer) { clearTimeout(timer); timer = null; }
			}
			document.addEventListener("pointerdown", onPointerDown, { passive: true });
			document.addEventListener("pointermove", onPointerMove, { passive: true });
			document.addEventListener("pointerup", onPointerUp, { passive: true });
			document.addEventListener("pointercancel", onPointerUp, { passive: true });
		}

