window.__ModuleLoader__.load({
	id: "dshyes",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// VoiceMicButton (hand-written, not JSX-compiled) uses React.useState etc.;
		// the bundle only binds `react` — alias it so the mic slot doesn't crash
		// with "React is not defined" (slot entry crashed in 'conversation.input.left').
		var React = react;
		// \0dsh-css-registry.mjs
		const ORDER = ["SettingsTab.module.css"];
		const PKG = "dshyes";
		const pending = /* @__PURE__ */ new Map();
		let flushed = false;
		function register(rel, css) {
			if (typeof document === "undefined") return;
			const tagId = PKG + "/" + rel.split("/").pop();
			if (document.querySelector("style[data-plugin-css=\"" + tagId + "\"]") !== null) {
				flushed = true;
				return;
			}
			pending.set(rel, css);
			if (!flushed && pending.size === ORDER.length) {
				flushed = true;
				for (const sheet of ORDER) {
					const sheetCss = pending.get(sheet);
					if (sheetCss === void 0) continue;
					const tag = document.createElement("style");
					tag.dataset.plugin = PKG;
					tag.dataset.pluginCss = PKG + "/" + sheet.split("/").pop();
					tag.textContent = sheetCss;
					document.head.appendChild(tag);
				}
			}
		}
		// \0dsh-css:D:\workspace\projects\dsh-plugins\dsh-remote-web-ui\src\client\SettingsTab.module.css.mjs
		register("SettingsTab.module.css", "body{--dsh-plugin-font-boost:max(0px, calc(var(--dsh-content-font-size,14px) - 15px));--dsh-plugin-fs-11:min(var(--dsh-content-font-size,14px), calc(11px + var(--dsh-plugin-font-boost)));--dsh-plugin-fs-12:min(var(--dsh-content-font-size,14px), calc(12px + var(--dsh-plugin-font-boost)));--dsh-plugin-fs-13:min(var(--dsh-content-font-size,14px), calc(13px + var(--dsh-plugin-font-boost)));--dsh-plugin-fs-14:min(var(--dsh-content-font-size,14px), calc(14px + var(--dsh-plugin-font-boost)))}.dsrw-section{width:100%;max-width:640px;color:var(--dsw-alias-label-primary,CanvasText);flex-direction:column;gap:16px;padding:4px 0 24px;display:flex;border-bottom:0 !important}.dsrw-statusBlock{border-bottom:0!important;margin-bottom:0!important}.dsrw-statusBlock *{border-bottom:0!important}.dsrw-header{flex-direction:column;gap:4px;display:flex}.dsrw-title{font-size:calc(16px + var(--dsh-plugin-font-boost,0px));line-height:calc(22px + var(--dsh-plugin-font-boost,0px));margin:0;font-weight:600}.dsrw-subtitle{font-size:var(--dsh-plugin-fs-12,12px);line-height:calc(18px + var(--dsh-plugin-font-boost,0px));color:var(--dsw-alias-label-tertiary,GrayText);margin:0}.dsrw-statusBlock{flex-direction:column;gap:8px;padding:0;display:flex}.dsrw-statusRow{font-size:var(--dsh-plugin-fs-13,13px);align-items:center;gap:8px;margin:0;font-weight:500;display:flex}.dsrw-statusMeta{font-size:var(--dsh-plugin-fs-12,12px);color:var(--dsw-alias-label-tertiary,GrayText);font-variant-numeric:tabular-nums;margin-left:auto}.dsrw-divider{width:100%;border:0;border-top:1px solid var(--dsw-alias-border-l2,color-mix(in srgb, CanvasText 14%, transparent));margin:0}.dsrw-dotOn,.dsrw-dotOff{corner-shape:round;border-radius:50%;flex:none;width:8px;height:8px}.dsrw-dotOn{background:var(--dsw-alias-state-success-primary,#2e9e5b)}.dsrw-dotOff{background:var(--dsw-alias-label-tertiary,GrayText)}.dsrw-statusError{font-size:var(--dsh-plugin-fs-12,12px);line-height:calc(18px + var(--dsh-plugin-font-boost,0px));color:var(--dsw-alias-state-error-primary,#d9534f);margin:0}.dsrw-statusWarn{border-radius:var(--dsw-radius-sm,6px);background:color-mix(in srgb, var(--dsw-alias-state-warn-primary,#dd8629) 12%, transparent);color:var(--dsw-alias-state-warn-label,#dd8629);font-size:var(--dsh-plugin-fs-12,12px);margin:0;padding:8px 10px}.dsrw-card{border:1px solid var(--dsw-alias-border-l2,color-mix(in srgb, CanvasText 14%, transparent));border-radius:var(--dsw-radius-lg,12px);background:var(--dsw-alias-bg-layer-1,Canvas);flex-direction:column;gap:12px;padding:16px;display:flex}.dsrw-cardTitleRow{align-items:center;gap:8px;display:flex}.dsrw-cardTitle{font-size:var(--dsh-plugin-fs-14,14px);line-height:calc(20px + var(--dsh-plugin-font-boost,0px));margin:0;font-weight:600}.dsrw-field{flex-direction:column;gap:6px;display:flex}.dsrw-label{font-size:var(--dsh-plugin-fs-12,12px);color:var(--dsw-alias-label-secondary,GrayText)}.dsrw-input{box-sizing:border-box;border-radius:var(--dsw-radius-sm,6px);border:1px solid var(--dsw-alias-border-l2,color-mix(in srgb, CanvasText 40%, transparent));background:var(--dsw-alias-bg-layer-1,Canvas);width:100%;color:inherit;font:inherit;font-size:var(--dsh-plugin-fs-14,14px);padding:8px 10px}.dsrw-input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#3b82f6);outline-offset:1px;border-color:transparent}.dsrw-input[readonly]{border:1px solid var(--dsw-alias-border-l2,color-mix(in srgb, CanvasText 40%, transparent));background:var(--dsw-alias-bg-layer-1,Canvas);color:inherit}.dsrw-hint{font-size:var(--dsh-plugin-fs-12,12px);line-height:calc(18px + var(--dsh-plugin-font-boost,0px));color:var(--dsw-alias-label-tertiary,GrayText);margin:0}.dsrw-primary,.dsrw-secondary{border-radius:var(--dsw-radius-sm,6px);font:inherit;font-size:var(--dsh-plugin-fs-13,13px);cursor:pointer;align-self:flex-start;padding:7px 14px;font-weight:500}.dsrw-primary{background:var(--dsw-alias-brand-primary,AccentColor);color:var(--dsw-alias-label-primary-foreground,AccentColorText);border:0}.dsrw-secondary{border:1px solid var(--dsw-alias-border-l2,color-mix(in srgb, CanvasText 18%, transparent));color:inherit;background:0 0}.dsrw-primary:disabled,.dsrw-secondary:disabled{opacity:.6;cursor:default}.dsrw-primary:focus-visible,.dsrw-secondary:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,AccentColor);outline-offset:1px}.dsrw-badgeOn,.dsrw-badgeOff{corner-shape:round;font-size:var(--dsh-plugin-fs-11,11px);line-height:calc(16px + var(--dsh-plugin-font-boost,0px));border-radius:999px;padding:1px 8px}.dsrw-badgeOn{background:color-mix(in srgb, var(--dsw-alias-state-success-primary,#2e9e5b) 14%, transparent);color:var(--dsw-alias-state-success-label,#2e9e5b)}.dsrw-badgeOff{background:var(--dsw-alias-interactive-bg-hover,color-mix(in srgb, CanvasText 8%, Canvas));color:var(--dsw-alias-label-tertiary,GrayText)}.dsrw-noticeOk,.dsrw-noticeError{border-radius:var(--dsw-radius-sm,6px);font-size:var(--dsh-plugin-fs-12,12px);margin:0;padding:8px 10px}.dsrw-noticeOk{background:color-mix(in srgb, var(--dsw-alias-state-success-primary,#2e9e5b) 12%, transparent);color:var(--dsw-alias-state-success-label,#2e9e5b)}.dsrw-noticeError{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#d9534f) 12%, transparent);color:var(--dsw-alias-state-error-primary,#d9534f)}.dsrw-passwordRow{align-items:stretch;gap:8px;display:flex}.dsrw-passwordRow .dsrw-input{flex:auto;min-width:0}.dsrw-eye{border-radius:var(--dsw-radius-sm,6px);border:1px solid var(--dsw-alias-border-l2,color-mix(in srgb, CanvasText 18%, transparent));color:var(--dsw-alias-label-secondary,GrayText);font:inherit;font-size:var(--dsh-plugin-fs-12,12px);cursor:pointer;background:0 0;flex:none;padding:0 12px}.dsrw-eye:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,AccentColor);outline-offset:1px}.dsrw-switch{corner-shape:round;background:var(--dsw-alias-interactive-bg-hover,color-mix(in srgb, CanvasText 14%, Canvas));cursor:pointer;border:0;border-radius:999px;flex:none;width:36px;height:20px;margin-left:auto;padding:0;transition:background-color .12s;position:relative}.dsrw-switch[aria-checked=true]{background:var(--dsw-alias-brand-primary,AccentColor)}.dsrw-switch:disabled{opacity:.5;cursor:default}.dsrw-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,AccentColor);outline-offset:2px}.dsrw-switchKnob{corner-shape:round;background:var(--dsw-alias-label-primary-foreground,Canvas);border-radius:50%;width:16px;height:16px;transition:transform .12s;position:absolute;top:2px;left:2px}.dsrw-switch[aria-checked=true] .dsrw-switchKnob{transform:translate(16px)}.dsrw-addresses{flex-direction:column;gap:4px;margin:0;padding:0;list-style:none;display:flex}.dsrw-addressRow{align-items:center;gap:8px;min-width:0;display:flex}.dsrw-addressUrl{min-width:0;font-family:var(--dsw-font-family-mono,ui-monospace, Consolas, monospace);font-size:var(--dsh-plugin-fs-11,11px);overflow-wrap:anywhere;user-select:all;flex:auto}.dsrw-addressKind{font-size:var(--dsh-plugin-fs-11,11px);color:var(--dsw-alias-label-tertiary,GrayText);flex:none}.dsrw-copy{border-radius:var(--dsw-radius-sm,6px);min-width:22px;height:22px;color:var(--dsw-alias-label-tertiary,GrayText);cursor:pointer;background:0 0;border:0;flex:none;justify-content:center;align-items:center;padding:0 6px;display:inline-flex}.dsrw-copy:hover{background:var(--dsw-alias-interactive-bg-hover,color-mix(in srgb, CanvasText 8%, Canvas));color:var(--dsw-alias-label-primary,CanvasText)}.dsrw-copy:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,AccentColor);outline-offset:1px}.dsrw-copied{font-size:var(--dsh-plugin-fs-11,11px);color:var(--dsw-alias-state-success-label,#2e9e5b)}.dsrw-hostList{border:1px solid var(--dsw-alias-border-l2,color-mix(in srgb, CanvasText 14%, transparent));border-radius:var(--dsw-radius-sm,6px);flex-direction:column;gap:2px;padding:6px 8px;display:flex}.dsrw-hostOption{border-radius:var(--dsw-radius-xs,4px);cursor:pointer;min-height:28px;font-size:var(--dsh-plugin-fs-13,13px);align-items:center;gap:8px;padding:2px 4px;display:flex}.dsrw-hostOption:hover{background:var(--dsw-alias-interactive-bg-hover,color-mix(in srgb, CanvasText 6%, Canvas))}.dsrw-hostOption input[type=checkbox]{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary,AccentColor);flex:none;margin:0}.dsrw-hostOptionMuted{opacity:.5;cursor:default}.dsrw-hostLabel{text-overflow:ellipsis;white-space:nowrap;flex:auto;min-width:0;overflow:hidden}.dsrw-hostValue{font-family:var(--dsw-font-family-mono,ui-monospace, Consolas, monospace);font-size:var(--dsh-plugin-fs-11,11px);color:var(--dsw-alias-label-tertiary,GrayText);flex:none}.dsrw-qrBox{align-items:center;display:flex;justify-content:center;padding:12px;background:#fff;border-radius:8px}.dsrw-micBtn{transition:background .15s}[data-shell-overlay]{z-index:80 !important;}");
		var SettingsTab_module_css_default = {
			"addressKind": "dsrw-addressKind",
			"addressRow": "dsrw-addressRow",
			"addressUrl": "dsrw-addressUrl",
			"addresses": "dsrw-addresses",
			"badgeOff": "dsrw-badgeOff",
			"badgeOn": "dsrw-badgeOn",
			"card": "dsrw-card",
			"cardTitle": "dsrw-cardTitle",
			"cardTitleRow": "dsrw-cardTitleRow",
			"copied": "dsrw-copied",
			"copy": "dsrw-copy",
			"dotOff": "dsrw-dotOff",
			"dotOn": "dsrw-dotOn",
			"divider": "dsrw-divider",
			"eye": "dsrw-eye",
			"field": "dsrw-field",
			"header": "dsrw-header",
			"hint": "dsrw-hint",
			"hostLabel": "dsrw-hostLabel",
			"hostList": "dsrw-hostList",
			"hostOption": "dsrw-hostOption",
			"hostOptionMuted": "dsrw-hostOptionMuted",
			"hostValue": "dsrw-hostValue",
			"input": "dsrw-input",
			"label": "dsrw-label",
			"noticeError": "dsrw-noticeError",
			"noticeOk": "dsrw-noticeOk",
			"passwordRow": "dsrw-passwordRow",
			"primary": "dsrw-primary",
			"qrBox": "dsrw-qrBox",
			"secondary": "dsrw-secondary",
			"section": "dsrw-section",
			"statusBlock": "dsrw-statusBlock",
			"statusError": "dsrw-statusError",
			"statusMeta": "dsrw-statusMeta",
			"statusRow": "dsrw-statusRow",
			"statusWarn": "dsrw-statusWarn",
			"subtitle": "dsrw-subtitle",
			"switch": "dsrw-switch",
			"switchKnob": "dsrw-switchKnob",
			"title": "dsrw-title"
		};
		// ../src/client/SettingsTab.tsx
		/**
		* Remote access settings page.
		*
		* Rendered as one Web Settings section (`settings.section`). Every value comes
		* from `/dshyes/api` on the origin it was loaded from: the DSH Host
		* origin in the desktop shell, or the plugin's own entry origin in a remote
		* browser. Both mounts share one implementation on the Host.
		*/
		const MIN_PASSWORD_LENGTH = 8;
		async function readJson(response) {
			const text = await response.text();
			if (text.length === 0) return {};
			try {
				return JSON.parse(text);
			} catch {
				return {};
			}
		}
		/** Surface the upstream error text when the body carries one. */
		function messageOf(value, status) {
			if (typeof value === "object" && value !== null && "error" in value) {
				const error = value.error;
				if (typeof error === "string" && error.length > 0) return error;
			}
			return `HTTP ${String(status)}`;
		}
		/** Call one settings route on the current origin. */
		async function request(path, init) {
			const response = await fetch(`/dshyes/api${path}`, {
				cache: "no-store",
				credentials: "same-origin",
				...init
			});
			const body = await readJson(response);
			if (!response.ok) throw new Error(messageOf(body, response.status));
			return body;
		}
		/** Generate a QR code data URI using the vendored qrcode.js (injected into <head>). */
		function qrDataUri(text) {
			try {
				const qrFn = window.qrcode;
				if (typeof qrFn !== "function") return "";
				const qr = qrFn(0, "M");
				qr.addData(text);
				qr.make();
				return qr.createDataURL(4, 0);
			} catch {
				return "";
			}
		}
		/**
		* Copy through the async clipboard, falling back to the legacy selection
		* command: a plain-HTTP entry is not a secure context, where `navigator.clipboard`
		* is unavailable.
		*/
		async function copyText(text) {
			try {
				if (navigator.clipboard !== void 0) {
					await navigator.clipboard.writeText(text);
					return true;
				}
			} catch {}
			try {
				const area = document.createElement("textarea");
				area.value = text;
				area.style.position = "fixed";
				area.style.top = "-1000px";
				area.style.opacity = "0";
				document.body.appendChild(area);
				area.select();
				const ok = document.execCommand("copy");
				area.remove();
				return ok;
			} catch {
				return false;
			}
		}
		/** Small copy glyph. */
		function CopyIcon() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "14",
				height: "14",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "2",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
					x: "9",
					y: "9",
					width: "13",
					height: "13",
					rx: "2"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })]
			});
		}
