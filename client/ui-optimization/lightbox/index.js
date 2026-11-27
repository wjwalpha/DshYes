		function initImageLightbox() {
			var overlay = null;

			function createOverlay(src) {
				removeOverlay();
				overlay = document.createElement("div");
				overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,0.92);display:flex;align-items:center;justify-content:center;cursor:pointer;";
				overlay.setAttribute("data-dshyes-lightbox", "1");

				var img = document.createElement("img");
				img.src = src;
				img.style.cssText = "max-width:95vw;max-height:95vh;object-fit:contain;transition:transform 0.15s ease-out;touch-action:none;";
				overlay.appendChild(img);

				var closeHint = document.createElement("div");
				closeHint.style.cssText = "position:absolute;bottom:16px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,0.6);font-size:13px;pointer-events:none;";
				closeHint.textContent = "点按关闭 · 双指缩放";
				overlay.appendChild(closeHint);

				// Touch: pinch zoom + pan
				var scale = 1, tx = 0, ty = 0, pinchStart = 0, scaleStart = 1;
				function applyTransform() {
					img.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
				}
				overlay.addEventListener("touchstart", function (e) {
					if (e.touches.length === 2) {
						e.preventDefault();
						pinchStart = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
						scaleStart = scale;
					}
				}, { passive: false });
				overlay.addEventListener("touchmove", function (e) {
					if (e.touches.length === 2) {
						e.preventDefault();
						var dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
						scale = Math.min(5, Math.max(0.5, scaleStart * (dist / pinchStart)));
						applyTransform();
					} else if (e.touches.length === 1 && scale > 1) {
						e.preventDefault();
						if (!_panStart) _panStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: tx, ty: ty };
						tx = _panStart.tx + (e.touches[0].clientX - _panStart.x);
						ty = _panStart.ty + (e.touches[0].clientY - _panStart.y);
						applyTransform();
					}
				}, { passive: false });
				var _panStart = null;
				overlay.addEventListener("touchend", function (e) {
					if (e.touches.length < 2) { _panStart = null; }
					if (e.touches.length === 0 && scale > 1.05) {
						// Reset on close
					}
				});

				// Click to close (only if not zoomed)
				overlay.addEventListener("click", function (e) {
					if (e.target === overlay || (e.target === img && scale <= 1.05)) {
						removeOverlay();
					}
				});

				document.body.appendChild(overlay);
				document.body.style.overflow = "hidden";
			}
			function removeOverlay() {
				if (overlay) { overlay.remove(); overlay = null; }
				document.body.style.overflow = "";
			}

			// Delegate: click on images in conversation
			document.addEventListener("click", function (e) {
				var img = e.target.closest("img");
				if (!img) return;
				// Only images in conversation content (not icons, avatars, etc.)
				if (img.width < 80 && img.height < 80) return; // skip small icons
				var src = img.src || img.getAttribute("src");
				if (!src || src.startsWith("data:image/svg")) return;
				e.preventDefault();
				createOverlay(src);
			}, true);

			// Escape key to close
			document.addEventListener("keydown", function (e) {
				if (e.key === "Escape" && overlay) removeOverlay();
			});
		}

		// 7. Session menu (long-press on session items)
