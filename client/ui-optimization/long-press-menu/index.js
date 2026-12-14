		// ── dshyes long-press-menu: 触屏长按 ≈ 鼠标右键 ──
		// GUI 的右键菜单（文件/图片/消息）全部由 contextmenu 事件驱动，而移动
		// 浏览器长按普通元素不派发 contextmenu（iOS 弹原生选择/callout，Android
		// 无反应），手机长按文件卡片唤不出「下载」。这里模拟右键：按住 450ms
		// 不移动 → 从触点向上找最近一个挂了菜单的元素（React onContextMenu
		// 处理器，或已知卡片属性）→ 派发带手指坐标的合成 contextmenu → GUI
		// 现有菜单原样弹出。官方包零改动，所有菜单一次受益。
		function initLongPressMenu() {
			if (typeof navigator === "undefined" || !(navigator.maxTouchPoints > 0)) return;
			var HOLD_MS = 450; // 接近系统长按阈值
			var SLOP = 10;     // 手指位移容差（px），超过视为滚动而非长按
			var MENU_HOOK = "[data-presented-file],[data-context-menu-trigger]";
			var timer = null;
			var fired = false;
			var menuEl = null;
			var startX = 0;
			var startY = 0;
			// iOS：关掉菜单卡片上的 callout/文本选择，免得原生菜单和我们的重叠。
			// 只影响带这两个属性的卡片，全局文本选择不动。
			var s = document.createElement("style");
			s.setAttribute("data-dshyes", "long-press-menu");
			s.textContent = MENU_HOOK + "{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;}" +
				MENU_HOOK + " img{-webkit-touch-callout:none;}";
			(function mount() {
				var h = document.head;
				if (h) h.insertBefore(s, h.firstChild);
				else setTimeout(mount, 100);
			})();
			// React 把事件属性以 "__reactProps$<key>" 挂在 DOM 节点上；从触点
			// 向上走，第一个带 onContextMenu（或命中已知卡片属性）的元素就是
			// 菜单真正挂载的地方。找不到 = 这里没有菜单，不干预原生行为。
			function findMenuElement(node) {
				var el = node;
				for (var depth = 0; el && el.nodeType === 1 && depth < 24; depth++) {
					if (el.matches && el.matches(MENU_HOOK)) return el;
					for (var key in el) {
						if (key.indexOf("__reactProps$") !== 0) continue;
						var props = el[key];
						if (props && typeof props.onContextMenu === "function") return el;
					}
					el = el.parentElement;
				}
				return null;
			}
			function clear() {
				if (timer !== null) { clearTimeout(timer); timer = null; }
				fired = false;
				menuEl = null;
			}
			document.addEventListener("touchstart", function (e) {
				clear();
				if (!e.touches || e.touches.length !== 1) return;
				menuEl = findMenuElement(e.target);
				if (menuEl === null) return;
				startX = e.touches[0].clientX;
				startY = e.touches[0].clientY;
				timer = setTimeout(function () {
					timer = null;
					fired = true;
					try {
						menuEl.dispatchEvent(new MouseEvent("contextmenu", {
							bubbles: true, cancelable: true, view: window,
							clientX: startX, clientY: startY
						}));
					} catch (err) { fired = false; }
				}, HOLD_MS);
			}, { passive: true });
			document.addEventListener("touchmove", function (e) {
				if (timer === null || !e.touches || !e.touches[0]) return;
				var t = e.touches[0];
				if (Math.abs(t.clientX - startX) > SLOP || Math.abs(t.clientY - startY) > SLOP) clear();
			}, { passive: true });
			document.addEventListener("touchend", function (e) {
				// 菜单已开：吞掉收尾触摸，避免卡片自身的 click/预览跟着触发，
				// 也避免 Android 上迟到的文本选择启动。
				if (fired && e.cancelable) e.preventDefault();
				clear();
			}, { passive: false });
			document.addEventListener("touchcancel", clear, { passive: true });
		}
