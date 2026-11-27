		function initPinchGuard() {
			if (typeof navigator === "undefined" || !(navigator.maxTouchPoints > 0)) return;
			// Page pinch-zoom is disabled by design (2026-11-22, single coherent
			// mechanism — the old guard fought viewportMeta and the lightbox):
			//  - initViewportMeta enforces maximum-scale=1/user-scalable=no
			//    (Android Chrome honors it; iOS Safari 10+ ignores it);
			//  - touch-action without the pinch-zoom keyword disables browser
			//    pinch per spec. NO !important here: the lightbox img's inline
			//    touch-action:none must win so its own JS pinch-zoom keeps
			//    working (the old `*{…!important}` crushed it);
			//  - gesturestart + multi-touch touchmove preventDefault are the
			//    iOS safety net for elements whose touch-action slipped through.
			// iOS OS-level Accessibility Zoom (system magnifier) is unaffected.
			var s = document.createElement("style");
			s.setAttribute("data-dshyes", "pinch-guard");
			s.textContent = "*{touch-action:pan-x pan-y;}" +
				"[data-dockkit-dock-scrim]{display:none !important;}";
			(function mount() {
				var h = document.head;
				if (h) h.insertBefore(s, h.firstChild);
				else setTimeout(mount, 100);
			})();
			document.addEventListener("gesturestart", function (e) {
				if (e.cancelable) e.preventDefault();
			}, { passive: false });
			document.addEventListener("touchmove", function (e) {
				if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault();
			}, { passive: false });
		}

		// ── dshyes model-editor: enhance native provider editor ──
