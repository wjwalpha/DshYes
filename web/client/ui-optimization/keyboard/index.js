		function initComposerKeyboardLift() {
			var ua = navigator.userAgent;
			var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
			if (!isIOS || !window.visualViewport) return;
			var cleanup = null;
			function findComposer() {
				// 0.4.0: the composer contenteditable carries [data-composer-input];
				// the old [data-slot="conversation-input"] no longer exists.
				return document.querySelector('[data-composer-input]')?.closest('[class*="composer"]')
					|| document.querySelector('[class*="composer"] [contenteditable="true"]')?.closest('[class*="composer"]')
					|| document.querySelector('[contenteditable="true"]')?.closest('form, [class*="input"], [class*="composer"]');
			}
			function onFocusIn() {
				if (cleanup) return;
				var composer = findComposer();
				if (!composer) return;
				var appliedLift = 0;
				var el = composer;
				function sync() {
					requestAnimationFrame(function () {
						var vv = window.visualViewport;
						var rect = el.getBoundingClientRect();
						var visibleBottom = vv.height + vv.offsetTop;
						var overlap = rect.bottom - visibleBottom;
						var lift = Math.max(0, overlap);
						if (Math.abs(lift - appliedLift) > 2) {
							appliedLift = lift;
							el.style.transform = lift > 0 ? "translateY(-" + lift + "px)" : "";
							el.style.transition = "transform 0.12s ease-out";
							el.style.zIndex = lift > 0 ? "100" : "";
						}
					});
				}
				window.visualViewport.addEventListener("resize", sync);
				window.visualViewport.addEventListener("scroll", sync);
				sync();
				cleanup = function () {
					window.visualViewport.removeEventListener("resize", sync);
					window.visualViewport.removeEventListener("scroll", sync);
					el.style.transform = "";
					el.style.transition = "";
					el.style.zIndex = "";
					cleanup = null;
				};
			}
			function onFocusOut(e) {
				var composer = findComposer();
				if (composer && !composer.contains(e.relatedTarget) && cleanup) cleanup();
			}
			document.addEventListener("focusin", onFocusIn, true);
			document.addEventListener("focusout", onFocusOut, true);
		}

		// 2. Viewport meta preservation + stable vh
		function initViewportMeta() {
			var VIEWPORT_CONTENT = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";
			function ensureMeta() {
				var meta = document.querySelector('meta[name="viewport"]');
				if (!meta) {
					meta = document.createElement("meta");
					meta.name = "viewport";
					document.head.prepend(meta);
				}
				if (meta.content !== VIEWPORT_CONTENT) meta.content = VIEWPORT_CONTENT;
			}
			ensureMeta();
			var obs = new MutationObserver(function () {
				var meta = document.querySelector('meta[name="viewport"]');
				if (meta && meta.content !== VIEWPORT_CONTENT) meta.content = VIEWPORT_CONTENT;
			});
			obs.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
			// Stable viewport height CSS variable
			var raf1 = 0, raf2 = 0;
			function syncVh() {
				cancelAnimationFrame(raf1);
				raf1 = requestAnimationFrame(function () {
					raf2 = requestAnimationFrame(function () {
						var vv = window.visualViewport;
						var h = vv ? vv.height : window.innerHeight;
						document.documentElement.style.setProperty("--dshyes-vh", h + "px");
					});
				});
			}
			syncVh();
			window.addEventListener("resize", syncVh);
			if (window.visualViewport) window.visualViewport.addEventListener("resize", syncVh);
		}

		// 3. Composer Enter = newline (mobile: avoid accidental send)
		// Mobile = real phone/tablet only. Desktop touchscreen laptops (Windows/Linux
		// touch displays, trackpads) stay in web mode: Enter = send / Shift+Enter =
		// newline / Ctrl+Enter = steer queue, ignoring the pref entirely.
		function isTouchMobile() {
			var ua = navigator.userAgent || "";
			// Real phones/tablets only. Deliberately NOT the maxTouchPoints heuristic:
			// desktop touchscreen laptops (Windows touch, trackpads) must stay web.
			return /Android|iPhone|iPad|iPod|Windows Phone|Mobi/i.test(ua);
		}

		function initComposerEnterNewline() {
			// Enter-mode pref (General settings switch): true = Enter sends (default,
			// native Lexical behavior), false = Enter inserts a newline. Loaded from
			// /dshyes/api/general; the keydown handler reads window.__dshyesEnterSends
			// live so toggling applies without reload.
			if (window.__dshyesEnterSends === void 0) window.__dshyesEnterSends = true;
			request("/general").then((v) => {
				window.__dshyesEnterSends = v.enterSends !== false;
			}, () => void 0);
			// Web mode: no handler at all — DSH handles Enter natively (send).
			if (!isTouchMobile()) return;
			// Mobile: DSH registers a capture-phase keydown on a PARENT element that
			// intercepts Enter and sends. We must fire BEFORE it → document capture
			// phase + stopPropagation to block DSH's handler.
			document.addEventListener("keydown", function (e) {
				if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
				if (e.isComposing || e.keyCode === 229) return;
				if (!e.isTrusted) return;
				if (window.__dshyesEnterSends !== false) return;
				// Only intercept when typing in the composer
				var t = e.target;
				if (!t || !t.closest || !t.closest('[contenteditable="true"]')) return;
				e.preventDefault();
				e.stopPropagation();
				document.execCommand("insertText", false, "\n");
			}, true);
		}


		// ── dshyes: composer keyboard guard (mobile-only) ──────────────────
		// Tapping a composer control (+ button, mic, …) must not focus the
		// editing surface — the explicit focus() call in the button flow
		// would otherwise pop the IME. Approach (i): let focus() fire for real
		// (so the + toggle chain stays intact — menu opens in one click), but
		// blur the editing surface within a short window after a control tap,
		// so the IME does not stay open. Typing path and blank areas pass
		// through untouched.
		function initComposerKeyboardGuard() {
			var coarse = false;
			try { coarse = matchMedia("(pointer: coarse)").matches; } catch (e) {}
			var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
			if (!(coarse || isIOS)) return;
			var CARD_SELECTOR = "[data-composer-card]";
			var INPUT_SELECTOR = "[data-composer-input]";
			var CONTROL_SELECTOR = "button, [role=\"button\"], [role=\"option\"], [role=\"menuitem\"], [role=\"combobox\"], [aria-haspopup], select, a[href], label, input";
			var SHADOW_WINDOW_MS = 500;
			var shadowTimer = 0;

			function restore() {
				if (shadowTimer) { window.clearTimeout(shadowTimer); shadowTimer = 0; }
			}
			function onPointerDown(event) {
				var target = event.target;
				if (!target || !target.closest) return;
				var card = target.closest(CARD_SELECTOR);
				if (!card) return;
				if (target.closest(INPUT_SELECTOR)) { restore(); return; } // typing path
				if (!target.closest(CONTROL_SELECTOR)) { restore(); return; } // blank area
				restore();
				shadowTimer = window.setTimeout(restore, SHADOW_WINDOW_MS);
				event.preventDefault();
			}
			function onFocusIn(event) {
				if (shadowTimer === 0) return;
				var target = event.target;
				if (!target || !target.closest) return;
				if (!target.closest(INPUT_SELECTOR)) return;
				// Defer the blur past the focus event's own propagation so Lexical
				// listeners can run first (the menu needs the editor's focus chain);
				// then close the IME.
				window.setTimeout(function () {
					if (shadowTimer === 0) return;
					try { target.blur(); } catch (e) {}
				}, 0);
			}
			document.addEventListener("mousedown", onPointerDown, true);
			document.addEventListener("touchstart", onPointerDown, true);
			document.addEventListener("focusin", onFocusIn, true);
		}

		// 4. File share (Web Share API + download fallback)
		// 5. Sidebar swipe (swipe from anywhere: right = open, left = close)
