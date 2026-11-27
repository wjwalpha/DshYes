		function initSidebarSwipe(ctx) {
			// Faithful port of dsh-web-mobile's sidebar-swipe effect (drawer-only):
			// capture-phase pointer listeners, axis lock, EARLY-COMMIT open follow
			// (host flips at 8px horizontal-dominant travel; the drawer is pinned
			// with an important inline pair BEFORE the flip so React's subtree swap
			// never paints at rest = no snap-in), percentage-based open baseline
			// (the element width changes mid-stroke when the rail becomes the real
			// drawer; percentages re-resolve per frame, cached px would not), LATE
			// commit close (animate the inline transform into the closed slot, flip
			// the host only when off-screen — the subtree swap must not land
			// mid-transition), velocity commits, cooldown, synthetic-click
			// consumption. toggle via the injected layout service (ctx.layout is
			// gated by exports.inject; captured inside ctx.effect).
			var LOCK_PX = 8;
			var OPEN_FOLLOW_ARM_PX = 8;
			var OPEN_ARM_DOMINANCE = 1.2;
			var CLOSED_SLOT_PCT = 100;   // host closed rule: translate(-100%)
			var OPEN_FOLLOW_BASE_PCT = 101; // 1% hidden margin over the slot
			var COMMIT_ANIM_MS = 280;    // matches the host's .28s transition
			var COOLDOWN_MS = 350;
			var CONSUME_WINDOW_MS = 300;
			var OPEN_DISTANCE_RATIO = 0.16;
			var CLOSE_DISTANCE_RATIO = 0.13;
			var OPEN_VELOCITY = 0.45;
			var CLOSE_VELOCITY = 0.45;
			var VELOCITY_WINDOW_MS = 60;
			var FILES_DISTANCE_RATIO = 0.16;
			var FILES_VELOCITY = 0.45;
			// Edge zone for OPENING a panel (user decision 2026-11-23, plan A):
			// a closed-state swipe only opens the left drawer from the leading
			// edge, and (symmetric, m01596) only opens the right files panel from
			// the trailing edge. iOS reserves ~20-30px on the LEFT for the system
			// back gesture (v1 field test: 30px zone = pointercancel, never
			// opened); on real iPhones part of the zone is surrendered to the OS —
			// canceling silently is by design. The right edge has no iOS gesture
			// reservation, so 20px works cleanly there. Widen to ~60 if iOS eats
			// too much (plan B).
			var OPEN_EDGE_PX = 20;

			var layout = null;
			var tracking = false, trackingPointer = 0;
			var startX = 0, startY = 0, lockDrawerOpen = false;
			// Gesture family for the current stroke: 'drawer' (left sidebar,
			// follow-painted), 'files' (host right panel, commit-only), 'pending'
			// (both panels closed at start; direction decides at lock time).
			var strokeMode = "drawer", lockFilesOpen = false;
			var samples = [];
			var strokeRtl = false, strokeClosedTx = 0;
			var openFollowArmed = false, openFollowRefused = false;
			var followDrawer = null, followEngaged = false;
			var cvDeferred = false, armRevealRaf = 0;
			var pendingCommit = null, cooldownUntil = 0;
			var consumedEl = null, consumedAt = 0;

			function getFrame() {
				var overlay = document.querySelector("[data-shell-overlay]");
				return overlay ? overlay.parentElement : null;
			}
			function getDrawer() {
				var frame = getFrame();
				if (!frame) return null;
				return frame.querySelector('[class*="_sidebarCol"]');
			}
			function sidebarOpen() {
				var frame = getFrame();
				return frame !== null && !frame.hasAttribute("data-sidebar-collapsed");
			}
			function filesPanelOpen() {
				// Marker-based, never rect: in the closed state the panel element
				// fills the viewport, so a rect test reads closed as open (#249).
				var panel = document.querySelector("[data-sidebar-right-panel]");
				return panel !== null && panel.hasAttribute("data-sidebar-right-open");
			}
			function filesToggle() {
				// Host control click semantics (reference openFilesPanel): the
				// closer mounts in the open state; the opener survives in the open
				// state DISABLED on mobile, so only click it when enabled (0.2.2:
				// clicking a disabled expand is a no-op = panel never closes).
				var closer = document.querySelector("[data-sidebar-right-toggle]");
				if (closer) { closer.click(); return true; }
				var opener = document.querySelector("[data-sidebar-right-expand]");
				if (opener && typeof opener.click === "function" && opener.disabled !== true) { opener.click(); return true; }
				return false;
			}
			function frameRtl() {
				var frame = getFrame();
				return frame !== null && getComputedStyle(frame).direction === "rtl";
			}
			function toggleLayout() {
				if (layout && typeof layout.toggleSidebar === "function") {
					try { layout.toggleSidebar(); } catch (e) {}
				}
			}
			function onCooldown() { return performance.now() < cooldownUntil; }
			function selectionOwnsStroke() {
				var sel = window.getSelection && window.getSelection();
				return !!(sel && !sel.isCollapsed && sel.toString() !== "");
			}
			function slidingVelocity(s, windowMs, now) {
				if (s.length < 2) return 0;
				var a = s[s.length - 2], b = s[s.length - 1];
				var dt = b.t - a.t;
				if (dt <= 0 || now - b.t > windowMs) return 0;
				return (b.x - a.x) / dt;
			}
			function followOpenTransform(travelPx, rtl) {
				var t = rtl ? -travelPx : travelPx;
				if (t <= 0) return null;
				return rtl
					? "translateX(max(0px, calc(" + OPEN_FOLLOW_BASE_PCT + "% - " + t + "px)))"
					: "translateX(min(0px, calc(-" + OPEN_FOLLOW_BASE_PCT + "% + " + t + "px)))";
			}
			function followTranslate(closedTx, dx, rtl, drawerOpen) {
				var dir = closedTx <= 0 ? -1 : 1;
				var slot = Math.abs(closedTx);
				var d = rtl ? -dx : dx;
				if (drawerOpen) {
					if (d >= 0) return null;
					return dir * Math.min(slot, -d) + 0;
				}
				if (d <= 0) return null;
				return dir * (slot - Math.min(slot, d)) + 0;
			}
			// Leading-edge zone for opening the drawer (plan A, m01533): true when
			// x is within OPEN_EDGE_PX of the side a right-swipe starts from.
			// Only consulted at lock time for closed-state strokes — a closed
			// stroke with no commit has zero side effects, so gating here keeps
			// close/files/open-from-inside untouched.
			function inOpenEdge(x, rtl) {
				var vw = window.innerWidth || document.documentElement.clientWidth || 0;
				return rtl ? x >= vw - OPEN_EDGE_PX : x <= OPEN_EDGE_PX;
			}
			// Trailing-edge zone for opening the files panel (m01596, symmetric to
			// inOpenEdge): a closed-state left-swipe only opens files when it
			// starts within OPEN_EDGE_PX of the trailing edge. No iOS gesture
			// reservation on the right edge, so no cancel-surrender caveat.
			function inFilesEdge(x, rtl) {
				var vw = window.innerWidth || document.documentElement.clientWidth || 0;
				return rtl ? x <= OPEN_EDGE_PX : x >= vw - OPEN_EDGE_PX;
			}
			function classifySwipe(dx, dy, velX, drawerOpen, rtl) {
				var vdx = rtl ? -dx : dx;
				var vvel = rtl ? -velX : velX;
				if (Math.abs(vdx) <= LOCK_PX) return "none";
				if (Math.abs(vdx) <= Math.abs(dy)) return "none";
				var vw = window.innerWidth || document.documentElement.clientWidth || 0;
				if (drawerOpen) {
					if (Math.abs(vdx) / vw >= CLOSE_DISTANCE_RATIO) return "close";
					if ((vvel > 0) !== (vdx > 0)) return "none"; // direction conflict
					return Math.abs(vvel) >= CLOSE_VELOCITY ? "close" : "none";
				}
				if (vdx <= 0) return "none";
				if (vdx / vw >= OPEN_DISTANCE_RATIO) return "open";
				return vvel >= OPEN_VELOCITY ? "open" : "none";
			}
			function classifyFilesSwipe(dx, dy, velX, panelOpen, drawerOpen, rtl) {
				var vdx = rtl ? -dx : dx;
				var vvel = rtl ? -velX : velX;
				if (Math.abs(vdx) <= LOCK_PX) return "none";
				if (Math.abs(vdx) <= Math.abs(dy)) return "none";
				var vw = window.innerWidth || document.documentElement.clientWidth || 0;
				if (vdx < 0) {
					// Leftward = OPEN the panel, only when both panels are closed:
					// the panel sits under the drawer (z-1100), a leftward stroke
					// never collects anything while something is open.
					if (panelOpen || drawerOpen) return "none";
					if (-vdx / vw >= FILES_DISTANCE_RATIO) return "files";
					if (vvel > 0) return "none"; // direction conflict
					return -vvel >= FILES_VELOCITY ? "files" : "none";
				}
				// Rightward = close the top-most visible panel.
				if (drawerOpen) {
					// Same gates as the drawer family's close (CLOSE_DISTANCE_RATIO):
					// this cell IS the drawer-close commit path, the two families
					// must judge one physical stroke alike.
					if (vdx / vw >= CLOSE_DISTANCE_RATIO) return "close";
					if (vvel <= 0) return "none";
					return vvel >= CLOSE_VELOCITY ? "close" : "none";
				}
				if (panelOpen) {
					if (vdx / vw >= FILES_DISTANCE_RATIO) return "files";
					if ((vvel > 0) !== (vdx > 0)) return "none";
					return vvel >= FILES_VELOCITY ? "files" : "none";
				}
				return "none";
			}
			function openArmReady(travelPx, dy) {
				if (travelPx < OPEN_FOLLOW_ARM_PX) return false;
				return Math.abs(travelPx) >= Math.abs(dy) * OPEN_ARM_DOMINANCE;
			}
			function startFollow() {
				// Unbind first: followDrawer survives across strokes (endStroke
				// releases styles AFTER reset(), so reset must not clear it).
				followDrawer = null;
				followEngaged = false;
				openFollowArmed = false;
				openFollowRefused = false;
				strokeRtl = frameRtl();
				var drawer = getDrawer();
				if (drawer === null) return;
				// A closed stroke binds nothing here: the OPEN direction early-commits
				// and binds inside armOpenFollow, using a percentage baseline.
				if (!lockDrawerOpen) return;
				followDrawer = drawer;
				// Measure the OPEN drawer's width: the slot is stable for the
				// duration of a close stroke (no subtree swap until the commit).
				var slot = (drawer.getBoundingClientRect().width * CLOSED_SLOT_PCT) / 100;
				strokeClosedTx = strokeRtl ? slot : -slot;
			}
			function revealDrawerContent() {
				if (!cvDeferred) return;
				cvDeferred = false;
				if (followDrawer) followDrawer.style.removeProperty("content-visibility");
				var el = getDrawer();
				if (el !== null && el !== followDrawer) el.style.removeProperty("content-visibility");
			}
			function armOpenFollow() {
				if (openFollowArmed || openFollowRefused) return;
				var drawer = getDrawer();
				if (drawer === null) { openFollowRefused = true; return; }
				followDrawer = drawer;
				followEngaged = true;
				// Pin BEFORE the flip: the host's open rule (transform:none) would
				// paint the drawer at rest for one frame = snap into place.
				drawer.style.setProperty("transition", "none", "important");
				var pinned = followOpenTransform(0.0001, strokeRtl);
				drawer.style.setProperty("transform", pinned || ("translateX(-" + CLOSED_SLOT_PCT + "%)"), "important");
				// Split layout+paint off the mount frame (the session-tree mount is a
				// long task on phones; without this the follow freezes).
				drawer.style.setProperty("content-visibility", "hidden", "important");
				cvDeferred = true;
				openFollowArmed = true;
				toggleLayout();
				armRevealRaf = requestAnimationFrame(function () {
					armRevealRaf = requestAnimationFrame(function () {
						armRevealRaf = 0;
						revealDrawerContent();
					});
				});
			}
			function applyFollow(dx, dy) {
				if (strokeMode !== "drawer") return; // files strokes are commit-only, never painted
				if (!lockDrawerOpen) {
					// OPEN direction: early-commit, percentage baseline.
					var travel = strokeRtl ? -dx : dx;
					if (!openFollowArmed) {
						if (!openArmReady(travel, dy)) return;
						armOpenFollow();
						if (!openFollowArmed) return;
					}
					var value = followOpenTransform(dx, strokeRtl);
					if (value === null) {
						// Pulled back to origin: keep pinned (releasing lets the host
						// animate open behind the finger).
						if (followDrawer) followDrawer.style.setProperty("transform", "translateX(-" + CLOSED_SLOT_PCT + "%)", "important");
						return;
					}
					if (followDrawer) followDrawer.style.setProperty("transform", value, "important");
					return;
				}
				// CLOSE direction: px baseline measured on the open drawer.
				if (followDrawer === null) return;
				var tx = followTranslate(strokeClosedTx, dx, strokeRtl, true);
				if (tx === null) {
					followEngaged = true;
					followDrawer.style.setProperty("transition", "none", "important");
					followDrawer.style.setProperty("transform", "translateX(0px)", "important");
					return;
				}
				followEngaged = true;
				followDrawer.style.setProperty("transition", "none", "important");
				followDrawer.style.setProperty("transform", "translateX(" + tx + "px)", "important");
			}
			function releaseFollowStyles() {
				var el = followDrawer;
				if (!followEngaged || el === null) return;
				followEngaged = false;
				el.style.removeProperty("transition");
				el.style.removeProperty("transform");
			}
			function clearStaleFollowStyles() {
				if (tracking || pendingCommit !== null) return;
				var el = followDrawer || getDrawer();
				followDrawer = null;
				followEngaged = false;
				if (el) {
					el.style.removeProperty("transition");
					el.style.removeProperty("transform");
				}
			}
			function commitWithAnimation(el, targetTx) {
				if (pendingCommit !== null && pendingCommit.el === el && pendingCommit.target === targetTx) return;
				finishPendingCommit();
				if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
					cooldownUntil = performance.now() + COOLDOWN_MS;
					pendingCommit = { el: el, timer: 0, target: targetTx };
					finishPendingCommit();
					return;
				}
				el.style.setProperty("transition", "transform " + COMMIT_ANIM_MS + "ms ease-in-out", "important");
				// Flush so the animation starts from the finger position.
				if (el.style.getPropertyValue("transform") !== "") void el.getBoundingClientRect();
				el.style.setProperty("transform", targetTx, "important");
				cooldownUntil = performance.now() + COOLDOWN_MS;
				pendingCommit = { el: el, timer: setTimeout(finishPendingCommit, COMMIT_ANIM_MS + 40), target: targetTx };
			}
			function finishPendingCommit() {
				if (pendingCommit === null) return;
				var pending = pendingCommit;
				pendingCommit = null;
				if (pending.timer) clearTimeout(pending.timer);
				pending.el.style.removeProperty("transition");
				pending.el.style.removeProperty("transform");
				// Flip the host only while it is still open; a blind toggle would
				// reopen a host that already closed.
				var frame = getFrame();
				if (frame !== null && !frame.hasAttribute("data-sidebar-collapsed")) toggleLayout();
			}
			function commitFollowClose() {
				var el = followDrawer;
				followDrawer = null;
				followEngaged = false;
				if (el === null) {
					releaseFollowStyles();
					toggleLayout();
					cooldownUntil = performance.now() + COOLDOWN_MS;
					return;
				}
				var target = strokeRtl ? ("translateX(" + CLOSED_SLOT_PCT + "%)") : ("translateX(-" + CLOSED_SLOT_PCT + "%)");
				commitWithAnimation(el, target);
			}
			function markStrokeConsumed(target) {
				consumedEl = target;
				consumedAt = performance.now();
			}
			function consumeIfGestured(event) {
				if (consumedEl === null) return false;
				if (performance.now() - consumedAt > CONSUME_WINDOW_MS) return false;
				return consumedEl.contains(event.target);
			}
			function beginStroke(e) {
				if (onCooldown()) return false;
				if (selectionOwnsStroke()) return false; // selection-handle drag mimics a swipe
				var open = sidebarOpen();
				var panelOpen = filesPanelOpen();
				// Open state: the top-most open panel owns the stroke (the panel
				// sits under the drawer, so drawer-open always = drawer family).
				// Closed state: 'pending', direction decides the family at lock.
				strokeMode = (open || panelOpen) ? (!open && panelOpen ? "files" : "drawer") : "pending";
				trackingPointer = e.pointerId;
				startX = e.clientX;
				startY = e.clientY;
				samples = [];
				return true;
			}
			function tryLock(e) {
				var dx = e.clientX - startX;
				var dy = e.clientY - startY;
				if (Math.max(Math.abs(dx), Math.abs(dy)) < LOCK_PX) return false;
				if (Math.abs(dx) <= Math.abs(dy)) { reset(); return false; } // vertical → native scroll
				tracking = true;
				lockDrawerOpen = sidebarOpen();
				strokeRtl = frameRtl();
				if (strokeMode === "pending") {
					// Both panels were closed at start; direction is the only gate.
					// Re-read the panel: a tap in between may have opened it.
					var rightward = strokeRtl ? dx < 0 : dx > 0;
					strokeMode = rightward ? "drawer" : "files";
				}
				if (strokeMode === "files") {
					lockFilesOpen = filesPanelOpen();
					// Symmetric edge gate for OPENING files (m01596): a closed-panel
					// left-swipe only tracks from the trailing edge. Closing an open
					// panel stays full-screen (mirror of the drawer's close rule).
					if (!lockFilesOpen && !inFilesEdge(startX, strokeRtl)) { reset(); return false; }
					// Right-edge right-swipe closes the drawer: shared stroke, bind
					// the close-follow so the commit animates.
					if (lockDrawerOpen) startFollow();
					return true;
				}
				// Plan A edge gate (m01533): a closed-state drawer stroke only
				// tracks when it starts in the leading-edge zone. No lock = no
				// follow, no commit, no consume — pure non-event. Open-state
				// strokes (close) and files strokes never reach this check.
				if (!lockDrawerOpen && !inOpenEdge(startX, strokeRtl)) { reset(); return false; }
				startFollow();
				return true;
			}
			function pushSample(e) {
				samples.push({ t: e.timeStamp, x: e.clientX });
				var cutoff = e.timeStamp - VELOCITY_WINDOW_MS;
				var i = 0;
				while (i < samples.length - 1 && samples[i].t < cutoff) i++;
				if (i > 0) samples = samples.slice(i);
			}
			function endStroke(e) {
				var wasTracking = tracking;
				var armedOpen = openFollowArmed;
				// Capture BEFORE reset: reset rewrites strokeMode/lockFilesOpen —
				// missing this silently degrades files commits to the drawer
				// classifier (every verdict 'none').
				var filesMode = strokeMode === "files";
				var filesOpenAtLock = lockFilesOpen;
				openFollowArmed = false;
				openFollowRefused = false;
				var vel = slidingVelocity(samples, VELOCITY_WINDOW_MS, e.timeStamp);
				var dx = e.clientX - startX;
				var dy = e.clientY - startY;
				reset();
				if (!wasTracking) {
					if (armedOpen) commitFollowClose();
					return;
				}
				var verdict = (!armedOpen && onCooldown()) ? "none"
					: filesMode ? classifyFilesSwipe(dx, dy, vel, filesOpenAtLock, lockDrawerOpen, strokeRtl)
					: classifySwipe(dx, dy, vel, lockDrawerOpen, strokeRtl);
				revealDrawerContent();
				var target = e.target instanceof Element ? e.target : null;
				if (armedOpen) {
					// The host already flipped open; verdict open = keep (no toggle),
					// anything else = animate closed (LATE flip).
					if (verdict === "open") {
						releaseFollowStyles();
						cooldownUntil = performance.now() + COOLDOWN_MS;
					} else {
						commitFollowClose();
					}
					if (target) markStrokeConsumed(target);
					return;
				}
				if (target === null) {
					if (verdict === "close") commitFollowClose();
					else releaseFollowStyles();
					return;
				}
				if (verdict === "close") {
					markStrokeConsumed(target);
					commitFollowClose();
					return;
				}
				releaseFollowStyles();
				if (verdict === "open") {
					markStrokeConsumed(target);
					toggleLayout();
					cooldownUntil = performance.now() + COOLDOWN_MS;
					return;
				}
				if (verdict === "files") {
					// Toggle BEFORE mark: the consume chain walks to the FRAME,
					// which is also an ancestor of the host control clicked
					// programmatically — marking first swallows that click and
					// the panel never opens (reference 0.1.5 field test).
					filesToggle();
					markStrokeConsumed(target);
					cooldownUntil = performance.now() + COOLDOWN_MS;
					return;
				}
				// A released files stroke is still a gesture: its synthetic click
				// must not punch through the host toggle (open-state left-swipe,
				// too-short right-swipe). Runs AFTER the commit branches.
				if (filesMode) markStrokeConsumed(target);
			}
			function abortStroke() {
				var armedOpen = openFollowArmed;
				openFollowArmed = false;
				openFollowRefused = false;
				revealDrawerContent();
				releaseFollowStyles();
				if (armedOpen) toggleLayout(); // host was flipped; flip back
				reset();
			}
			function reset() {
				trackingPointer = 0;
				tracking = false;
				samples = [];
				strokeMode = "drawer";
				lockFilesOpen = false;
			}
			function inHScrollable(el) {
				// Horizontal-swipe conflict (2026-11-22): a stroke that starts
				// inside a horizontally scrollable container (markdown table
				// wrapper, code block) belongs to NATIVE scrolling, not to the
				// drawer gesture. Walk up from the target; any ancestor with real
				// horizontal overflow + scrollable overflow-x claims the stroke.
				var doc = document.documentElement;
				while (el && el !== doc) {
					if (el.scrollWidth > el.clientWidth + 1) {
						var ox = getComputedStyle(el).overflowX;
						if (ox === "auto" || ox === "scroll") return true;
					}
					el = el.parentElement;
				}
				return false;
			}
			function onPointerDown(e) {
				consumedEl = null;
				clearStaleFollowStyles();
				if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
				if (trackingPointer !== 0 && trackingPointer !== e.pointerId) { abortStroke(); return; } // second finger = pinch
				// Native horizontal scroll owns the stroke: skip beginStroke, and
				// also drop any stroke still tracked from a previous pointer. The
				// browser fires pointercancel mid-scroll (Chrome) and our cancel
				// handler would otherwise commit the drawer closed; the touchmove
				// preventDefault below would also freeze the native scroll.
				if (inHScrollable(e.target)) {
					if (trackingPointer !== 0) abortStroke();
					return;
				}
				beginStroke(e);
			}
			function onPointerMove(e) {
				if (e.pointerId !== trackingPointer) return;
				if (!tracking) {
					if (selectionOwnsStroke()) { reset(); return; }
					if (tryLock(e)) {
						pushSample(e);
						applyFollow(e.clientX - startX, e.clientY - startY);
					}
					return;
				}
				pushSample(e);
				applyFollow(e.clientX - startX, e.clientY - startY);
			}
			function onPointerUp(e) {
				if (e.pointerId !== trackingPointer) return;
				endStroke(e);
			}
			function onPointerCancel(e) {
				if (e.pointerId !== trackingPointer) return;
				abortStroke();
			}
			function onTouchMove(e) {
				if (trackingPointer === 0) return;
				if (e.touches.length !== 1 || !e.cancelable || document.hidden) { abortStroke(); return; }
				if (!tracking) return; // NEVER preventDefault before the axis lock (kills iOS scroll)
				e.preventDefault();
			}
			function onClick(e) {
				if (consumedEl === null) return;
				if (!consumeIfGestured(e)) return;
				e.stopPropagation();
				e.preventDefault();
				consumedEl = null;
			}
			function onVisibility() {
				if (document.hidden) abortStroke();
			}

			// Register inside ctx.effect: the DI proxy only exposes ctx.layout
			// inside an effect scope (and exports.inject must list "layout").
			ctx.effect(function () {
				layout = ctx.layout;
				document.addEventListener("pointerdown", onPointerDown, true);
				document.addEventListener("pointermove", onPointerMove, true);
				document.addEventListener("pointerup", onPointerUp, true);
				document.addEventListener("pointercancel", onPointerCancel, true);
				document.addEventListener("touchmove", onTouchMove, { capture: true, passive: false });
				document.addEventListener("click", onClick, true);
				document.addEventListener("visibilitychange", onVisibility);
				window.addEventListener("blur", onVisibility);
				return function () {
					document.removeEventListener("pointerdown", onPointerDown, true);
					document.removeEventListener("pointermove", onPointerMove, true);
					document.removeEventListener("pointerup", onPointerUp, true);
					document.removeEventListener("pointercancel", onPointerCancel, true);
					document.removeEventListener("touchmove", onTouchMove, { capture: true });
					document.removeEventListener("click", onClick, true);
					document.removeEventListener("visibilitychange", onVisibility);
					window.removeEventListener("blur", onVisibility);
					if (armRevealRaf) cancelAnimationFrame(armRevealRaf);
					armRevealRaf = 0;
					if (pendingCommit !== null) { clearTimeout(pendingCommit.timer); pendingCommit = null; }
					revealDrawerContent();
					releaseFollowStyles();
					reset();
					layout = null;
				};
			}, "dshyes: sidebar swipe");
		}

		// 6. Image lightbox zoom
