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
				["micMount", function () { initMicMount(ctx); }],
				["haDashboard", function () { initHaDashboard(ctx); }],
				["mapTools", function () { __maptools.init(ctx); }]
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
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: "dshyes",
				order: 80,
				label: () => t("nav"),
				inject: () => ({
					t,
					...api
				})
			}, RemoteAccessSection));
			ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
				name: "settings.section.icon",
				id: "dshyes"
			}, RemoteAccessNavIcon));
		// dshyes voice-input settings — registered above the remote-access row
		// (order 79 < 80) so it sits just above "dshyes远程配置" in the sidebar.
		ctx.slots.inject("settings.section", () => ctx.slots.register({
			name: "settings.section",
			id: "dshyes-voice",
			order: 79,
			label: () => t("voiceNav"),
			inject: () => ({
				t,
				...api
			})
		}, VoiceSection));
		ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
			name: "settings.section.icon",
			id: "dshyes-voice"
		}, VoiceNavIcon));
		// dshyes map tools — 地图配置卡（provider/amapKey/超时）与导航图标。
		// order 78：排在 dshyes 语音（79）与远程配置（80）之上。
		ctx.slots.inject("settings.section", () => ctx.slots.register({
			name: "settings.section",
			id: "dshyes-map",
			order: 78,
			label: () => t("mapNav"),
			inject: () => ({
				t,
				...api
			})
		}, __maptools.Section));
		ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
			name: "settings.section.icon",
			id: "dshyes-map"
		}, __maptools.NavIcon));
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
			try { archiveDispose = await (__archiveApply ? __archiveApply(ctx) : null); }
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