		function apply(ctx) {
			// Each initializer isolated: a throw in one must not abort the rest
			// (sidebar swipe init once died behind an unrelated initializer).
			var INITS = [
				["pinchGuard", function () { initPinchGuard(); }],
				["modelEditor", function () { initModelEditor(); }],
				["composerLift", function () { initComposerKeyboardLift(); }],
				["keyboardGuard", function () { initComposerKeyboardGuard(); }],
				["viewportMeta", function () { initViewportMeta(); }],
				["enterNewline", function () { initComposerEnterNewline(); }],
				["sidebarSwipe", function () { initSidebarSwipe(ctx); }],
				["lightbox", function () { initImageLightbox(); }],
				["sessionMenu", function () { initSessionMenu(); }],
				["longPressMenu", function () { initLongPressMenu(); }],
				["micMount", function () { initMicMount(ctx); }],
				["haDashboard", function () { initHaDashboard(ctx); }],
				["mapTools", function () { __maptools.init(ctx); }],
				["tmeet", function () { initTmeet(ctx); }]
			];
			for (var i = 0; i < INITS.length; i++) {
				try { INITS[i][1](); }
				catch (e) {}
			}
			ctx.effect(() => ctx.locale.register(LOCALE_NS, {
				zh,
				en
			}), "dshyes: dictionaries");
			const t = ctx.locale.bind(LOCALE_NS);
			const api = createApi();
		// One combined dshyes settings page: 通用/远程 + 语音 + 地图 stacked on a
		// single "dshyes配置" sidebar entry (previously three separate rows:
		// dshyes-map / dshyes-voice / dshyes). Each section keeps its own card
		// title; order within the page: general/remote first, then voice, then map.
		function DshYesSettingsPage(props) {
			// Gray divider above each stacked section's heading, matching the
			// divider RemoteAccessSection already draws before its 远程配置 title.
			function sectionDivider(key) {
				return react_jsx_runtime.jsx("div", {
					key: key,
					className: SettingsTab_module_css_default.divider,
					"aria-hidden": true
				});
			}
			return react_jsx_runtime.jsxs(react_jsx_runtime.Fragment, {
				children: [
					react_jsx_runtime.jsx(RemoteAccessSection, { ...props, key: "remote" }),
					sectionDivider("divider-voice"),
					react_jsx_runtime.jsx(VoiceSection, { ...props, key: "voice" }),
					sectionDivider("divider-map"),
					react_jsx_runtime.jsx(__maptools.Section, { ...props, key: "map" })
				]
			});
		}
		ctx.slots.inject("settings.section", () => ctx.slots.register({
			name: "settings.section",
			id: "dshyes",
			order: 80,
			label: () => t("nav"),
			inject: () => ({
				t,
				...api
			})
		}, DshYesSettingsPage));
		ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
			name: "settings.section.icon",
			id: "dshyes"
		}, RemoteAccessNavIcon));
		// Mic button: registered via conversation.input.activity slot.
		// The slot system handles mount/unmount, session switching, and positioning.
		function initMicMount(ctx) {
			ctx.slots.inject("conversation.input.activity", () => ctx.slots.register({
				name: "conversation.input.activity",
				id: "dshyes-mic",
			}, VoiceMicButton));
		}
		}
		var _dshyesApply = apply;
		exports.apply = async function (ctx) {
			// dshyes's own registration (settings, locale, mic slot, etc.) stays synchronous.
			try { _dshyesApply(ctx); } catch (e) { console.error("[dshyes] apply error:", e); }
			var archiveDispose = null;
			var __archWsOn = true;
			try {
				var __gw = (typeof request === "function") ? await request("/general") : null;
				if (__gw && __gw.archiveWorkspaceEnabled === false) __archWsOn = false;
			} catch (e) { /* fetch failed: keep enhanced workspace */ }
			try { archiveDispose = await ((__archiveApply && __archWsOn) ? __archiveApply(ctx) : null); }
			catch (e) { console.error("[dshyes] archive apply error:", e); }
			return async function () {
				try { if (typeof archiveDispose === "function") await archiveDispose(); } catch (e) {}
			};
		};
		exports.inject = _mergedInject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map