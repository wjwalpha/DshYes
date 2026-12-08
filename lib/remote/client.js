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
		/** Render the remote Web UI settings page. */
		function RemoteAccessSection({ t, load, configure, setPassword, generalLoad, generalSave }) {
			const baseId = (0, react.useId)();
			const [enterSends, setEnterSends] = (0, react.useState)(false);
			const [generalReady, setGeneralReady] = (0, react.useState)(false);
			const [haEnabled, setHaEnabled] = (0, react.useState)(false);
			const [haBaseUrl, setHaBaseUrl] = (0, react.useState)("");
			const [haToken, setHaToken] = (0, react.useState)("");
			const [haRequireApproval, setHaRequireApproval] = (0, react.useState)(true);
			const [haAllowedDomains, setHaAllowedDomains] = (0, react.useState)("");
			const [haConfigured, setHaConfigured] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				let live = true;
				generalLoad().then((v) => {
					if (live) {
						setEnterSends(v.enterSends === true);
						setHaEnabled(v.haEnabled === true);
						setHaBaseUrl(typeof v.haBaseUrl === "string" ? v.haBaseUrl : "");
						setHaToken(typeof v.haToken === "string" ? v.haToken : "");
						setHaRequireApproval(v.haRequireApproval !== false);
						setHaAllowedDomains(Array.isArray(v.haAllowedDomains) ? v.haAllowedDomains.join(", ") : "");
						setHaConfigured(Boolean(typeof v.haBaseUrl === "string" && v.haBaseUrl.trim()) && Boolean(typeof v.haToken === "string" && v.haToken.trim()));
						setGeneralReady(true);
					}
				}, () => void 0);
				return () => { live = false; };
			}, [generalLoad]);
			const toggleEnter = () => {
				const next = !enterSends;
				setEnterSends(next); // optimistic; the keydown handler reads window.__dshyesEnterSends live
				window.__dshyesEnterSends = next;
				generalSave({ enterSends: next }).then((v) => {
					if (v && v.ok) setEnterSends(v.enterSends === true);
				}, () => void 0);
			};
			const saveHa = (patch) => {
				return generalSave(patch).then((v) => {
					if (!v || v.ok !== true) return false;
					if (typeof v.haEnabled === "boolean") setHaEnabled(v.haEnabled === true);
					if (typeof v.haBaseUrl === "string") setHaBaseUrl(v.haBaseUrl);
					if (typeof v.haToken === "string") setHaToken(v.haToken);
					if (typeof v.haRequireApproval === "boolean") setHaRequireApproval(v.haRequireApproval !== false);
					if (Array.isArray(v.haAllowedDomains)) setHaAllowedDomains(v.haAllowedDomains.join(", "));
					return true;
				}, () => false);
			};
			const toggleHaEnabled = () => {
				const next = !haEnabled;
				setHaEnabled(next);
				saveHa({ haEnabled: next });
			};
			const toggleHaRequireApproval = () => {
				const next = !haRequireApproval;
				setHaRequireApproval(next);
				saveHa({ haRequireApproval: next });
			};
			const saveHaAll = () => {
				const url = haBaseUrl.trim();
				const token = haToken.trim();
				if (!url || !token) {
					setNotice({ kind: "error", text: t("homeAssistantCompleteFields") });
					return;
				}
				setBusy("ha");
				setNotice(void 0);
				const domains = haAllowedDomains.split(/[,\s]+/).map((d) => d.trim()).filter(Boolean);
				saveHa({
					haEnabled,
					haBaseUrl: url,
					haToken: token,
					haRequireApproval,
					haAllowedDomains: domains
				}).then((ok) => {
					if (ok) {
						setHaConfigured(true);
						setNotice({ kind: "ok", text: t("saved") });
					} else {
						setNotice({ kind: "error", text: t("requestFailed", { error: "" }) });
					}
				}).finally(() => {
					setBusy(void 0);
				});
			};
			const [view, setView] = (0, react.useState)(void 0);
			const [loadError, setLoadError] = (0, react.useState)(void 0);
			const [notice, setNotice] = (0, react.useState)(void 0);
			const [busy, setBusy] = (0, react.useState)(void 0);
			const [copied, setCopied] = (0, react.useState)(void 0);
			const [hosts, setHosts] = (0, react.useState)([]);
			const [port, setPort] = (0, react.useState)("");
			const [sessionDays, setSessionDays] = (0, react.useState)("");
			const [publicUrl, setPublicUrl] = (0, react.useState)("");
			const [nextPassword, setNextPassword] = (0, react.useState)("");
			const [passwordVisible, setPasswordVisible] = (0, react.useState)(false);
			const apply = (next) => {
				setView(next);
				setHosts([...next.status.hosts]);
				setPort(String(next.status.port));
				setSessionDays(String(next.status.sessionDays));
				setPublicUrl(next.publicUrl);
			};
			(0, react.useEffect)(() => {
				let live = true;
				load().then((next) => {
					if (live) {
						apply(next);
						setLoadError(void 0);
					}
				}, (error) => {
					if (live) setLoadError(error instanceof Error ? error.message : String(error));
				});
				return () => {
					live = false;
				};
			}, [load]);
			/**
			* 重绑是宿主延后一个 tick 做的（响应必须先写完），所以变更响应里的
			* `listening` / `addresses` 还是重绑前的快照。轮询到 `listening` 与开关
			* 一致为止，最多 2 秒；只更新视图，不碰用户正在编辑的输入框。
			*/
			const settle = (wantEnabled) => {
				const deadline = Date.now() + 2e3;
				const tick = () => {
					load().then((fresh) => {
						setView(fresh);
						if (fresh.status.listening === wantEnabled || Date.now() > deadline) return;
						window.setTimeout(tick, 150);
					}, () => void 0);
				};
				window.setTimeout(tick, 200);
			};
			const saved = (next, okText) => {
				if (next.ok) {
					apply({
						status: next.status,
						localUrl: next.localUrl,
						publicUrl: next.publicUrl,
						addresses: next.addresses,
						availableHosts: next.availableHosts
					});
					setNotice({
						kind: "ok",
						text: okText
					});
					setNextPassword("");
					setPasswordVisible(false);
					settle(next.status.enabled);
				} else setNotice({
					kind: "error",
					text: next.error
				});
			};
			/**
			* `0.0.0.0` already covers every IPv4 interface, so selecting it excludes
			* concrete addresses and vice versa — listening on both would collide.
			*/
			const toggleHost = (value) => {
				setHosts((current) => {
					if (current.includes(value)) {
						const next = current.filter((host) => host !== value);
						return next.length > 0 ? next : current;
					}
					if (value === "0.0.0.0") return ["0.0.0.0"];
					return [...current.filter((host) => host !== "0.0.0.0"), value];
				});
			};
			const submitConfig = () => {
				const parsedPort = Number(port);
				const parsedDays = Number(sessionDays);
				setBusy("config");
				setNotice(void 0);
				configure({
					hosts,
					port: Number.isInteger(parsedPort) ? parsedPort : void 0,
					sessionDays: Number.isInteger(parsedDays) ? parsedDays : void 0,
					publicUrl
				}).then((next) => {
					saved(next, t("saved"));
				}, (error) => {
					setNotice({
						kind: "error",
						text: t("requestFailed", { error: error instanceof Error ? error.message : String(error) })
					});
				}).finally(() => {
					setBusy(void 0);
				});
			};
			const submitPassword = () => {
				if (nextPassword.length < MIN_PASSWORD_LENGTH) {
					setNotice({
						kind: "error",
						text: t("passwordTooShort", { min: String(MIN_PASSWORD_LENGTH) })
					});
					return;
				}
				setBusy("password");
				setNotice(void 0);
				setPassword(nextPassword).then((next) => {
					saved(next, t("saved"));
				}, (error) => {
					setNotice({
						kind: "error",
						text: t("requestFailed", { error: error instanceof Error ? error.message : String(error) })
					});
				}).finally(() => {
					setBusy(void 0);
				});
			};
			/**
			* 开关服务。没有密码时宿主会拒绝启用（密码是这个入口唯一的防线），这里先拦
			* 一次：省一次往返，也能立刻说清为什么点不动。
			*/
			const toggleService = (next) => {
				if (next && view?.status.hasPassword !== true) {
					setNotice({
						kind: "error",
						text: t("passwordRequired")
					});
					return;
				}
				setBusy("service");
				setNotice(void 0);
				configure({ enabled: next }).then((result) => {
					saved(result, t("saved"));
				}, (error) => {
					setNotice({
						kind: "error",
						text: t("requestFailed", { error: error instanceof Error ? error.message : String(error) })
					});
				}).finally(() => {
					setBusy(void 0);
				});
			};
			const copy = (url) => {
				copyText(url).then((ok) => {
					if (!ok) {
						setNotice({
							kind: "error",
							text: t("copyFailed")
						});
						return;
					}
					setCopied(url);
					setTimeout(() => {
						setCopied((current) => current === url ? void 0 : current);
					}, 1800);
				});
			};
			const status = view?.status;
			const anySelected = hosts.includes("0.0.0.0");
			const addressRows = (view?.addresses ?? []).map((entry) => ({
				url: entry.url,
				kindLabel: entry.kind === "loopback" ? t("loopback") : t("lan")
			}));
			if (view !== void 0 && view.publicUrl !== "") addressRows.push({
				url: view.publicUrl,
				kindLabel: t("externalUrl")
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SettingsTab_module_css_default.section,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: SettingsTab_module_css_default.cardTitle,
						children: t("generalTitle")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: SettingsTab_module_css_default.card,
						"aria-labelledby": `${baseId}-enter`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
								className: SettingsTab_module_css_default.cardTitle,
								id: `${baseId}-enter`,
								children: t("enterKeyTitle")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: SettingsTab_module_css_default.statusRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										children: t("enterKeyHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "switch",
										"aria-checked": enterSends,
										"aria-label": t("enterKeyTitle"),
										className: SettingsTab_module_css_default.switch,
										disabled: !generalReady,
										onClick: toggleEnter,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: SettingsTab_module_css_default.switchKnob,
											"aria-hidden": "true"
										})
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: SettingsTab_module_css_default.card,
						"aria-labelledby": `${baseId}-homeassistant`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.cardTitleRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
										className: SettingsTab_module_css_default.cardTitle,
										id: `${baseId}-homeassistant`,
										children: t("homeAssistantTitle")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: haConfigured ? SettingsTab_module_css_default.badgeOn : SettingsTab_module_css_default.badgeOff,
										children: haConfigured ? t("passwordSet") : t("passwordUnset")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: SettingsTab_module_css_default.statusRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										children: t("homeAssistantHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										"aria-checked": haEnabled,
										"aria-label": t("homeAssistantEnabled"),
										className: SettingsTab_module_css_default.switch,
										disabled: !generalReady,
										onClick: toggleHaEnabled,
										role: "switch",
										type: "button",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: SettingsTab_module_css_default.switchKnob,
											"aria-hidden": "true"
										})
									})
								]
							}),
									haEnabled ? [
	/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: SettingsTab_module_css_default.field,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
				className: SettingsTab_module_css_default.label,
				htmlFor: `${baseId}-haBaseUrl`,
				children: t("homeAssistantBaseUrl")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
				id: `${baseId}-haBaseUrl`,
				className: SettingsTab_module_css_default.input,
				type: "url",
				placeholder: "http://homeassistant.local:8123",
				"aria-label": t("homeAssistantBaseUrl"),
				disabled: !generalReady,
				value: haBaseUrl,
				onChange: (event) => setHaBaseUrl(event.target.value)
			})
		]
	}),
	/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: SettingsTab_module_css_default.field,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
				className: SettingsTab_module_css_default.label,
				htmlFor: `${baseId}-haToken`,
				children: t("homeAssistantToken")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
				id: `${baseId}-haToken`,
				className: SettingsTab_module_css_default.input,
				type: "password",
				placeholder: t("homeAssistantTokenHint"),
				"aria-label": t("homeAssistantToken"),
				autoComplete: "off",
				disabled: !generalReady,
				value: haToken,
				onChange: (event) => setHaToken(event.target.value)
			})
		]
	}),
	/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
		className: SettingsTab_module_css_default.statusRow,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				children: t("homeAssistantRequireApproval")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				"aria-checked": haRequireApproval,
				"aria-label": t("homeAssistantRequireApproval"),
				className: SettingsTab_module_css_default.switch,
				disabled: !generalReady,
				onClick: toggleHaRequireApproval,
				role: "switch",
				type: "button",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: SettingsTab_module_css_default.switchKnob,
					"aria-hidden": "true"
				})
			})
		]
	}),
	/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: SettingsTab_module_css_default.field,
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
				className: SettingsTab_module_css_default.label,
				htmlFor: `${baseId}-haAllowedDomains`,
				children: t("homeAssistantAllowedDomains")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
				id: `${baseId}-haAllowedDomains`,
				className: SettingsTab_module_css_default.input,
				type: "text",
				placeholder: t("homeAssistantAllowedDomainsHint"),
				"aria-label": t("homeAssistantAllowedDomains"),
				disabled: !generalReady,
				value: haAllowedDomains,
				onChange: (event) => setHaAllowedDomains(event.target.value)
			})
		]
	}),
	/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
		className: SettingsTab_module_css_default.primary,
		disabled: !generalReady || busy === "ha",
		onClick: saveHaAll,
		type: "button",
		children: busy === "ha" ? t("saving") : t("homeAssistantSave")
	})
							] : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SettingsTab_module_css_default.divider,
						"aria-hidden": true
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
						className: SettingsTab_module_css_default.cardTitle,
						children: t("remoteTitle")
					}),
					loadError !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: SettingsTab_module_css_default.statusError,
						role: "alert",
						children: t("loadFailed", { error: loadError })
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: SettingsTab_module_css_default.card,
						"aria-labelledby": `${baseId}-config`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
								className: SettingsTab_module_css_default.cardTitle,
								id: `${baseId}-config`,
								children: t("listenHost")
							}),
							view !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.hostList,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
										className: SettingsTab_module_css_default.statusRow,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: view.status.listening ? SettingsTab_module_css_default.dotOn : SettingsTab_module_css_default.dotOff,
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												"data-remote-listening": view.status.listening ? "true" : "false",
												children: view.status.listening ? t("statusListening") : view.status.enabled ? t("statusStopped") : t("statusOff")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												role: "switch",
												"aria-checked": view.status.enabled,
												"aria-label": t("serviceToggle"),
												className: SettingsTab_module_css_default.switch,
												disabled: busy !== void 0,
												onClick: () => {
													toggleService(!view.status.enabled);
												},
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: SettingsTab_module_css_default.switchKnob,
													"aria-hidden": "true"
												})
											})
										]
									}),
									view.status.error === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.statusError,
										role: "alert",
										children: t("statusError", { error: view.status.error })
									}),
									view.status.hasPassword ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.statusWarn,
										role: "status",
										children: t("statusNoPassword")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
										className: SettingsTab_module_css_default.addresses,
										children: addressRows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
											className: SettingsTab_module_css_default.addressRow,
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
													className: SettingsTab_module_css_default.addressUrl,
													children: row.url
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: SettingsTab_module_css_default.addressKind,
													children: row.kindLabel
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: SettingsTab_module_css_default.copy,
													title: t("copy"),
													"aria-label": t("copy"),
													onClick: () => {
														copy(row.url);
													},
													children: copied === row.url ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: SettingsTab_module_css_default.copied,
														children: t("copied")
													}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CopyIcon, {})
												})
											]
										}, row.url))
									})
								]
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.field,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: SettingsTab_module_css_default.label,
										children: t("listenHost")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: SettingsTab_module_css_default.hostList,
										children: (view?.availableHosts ?? []).map((option) => {
											const checked = hosts.includes(option.value);
											const conflict = anySelected && option.value !== "0.0.0.0";
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
												className: conflict ? `${SettingsTab_module_css_default.hostOption} ${SettingsTab_module_css_default.hostOptionMuted}` : SettingsTab_module_css_default.hostOption,
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
														type: "checkbox",
														checked,
														disabled: conflict,
														onChange: () => {
															toggleHost(option.value);
														}
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: SettingsTab_module_css_default.hostLabel,
														children: option.label
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
														className: SettingsTab_module_css_default.hostValue,
														children: option.value
													})
												]
											}, option.value);
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.hint,
										children: t("listenHostHint")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.field,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: SettingsTab_module_css_default.label,
										htmlFor: `${baseId}-port`,
										children: t("port")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: `${baseId}-port`,
										className: SettingsTab_module_css_default.input,
										inputMode: "numeric",
										value: port,
										onChange: (event) => {
											setPort(event.currentTarget.value);
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.hint,
										children: t("portHint")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.field,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: SettingsTab_module_css_default.label,
										htmlFor: `${baseId}-days`,
										children: t("sessionDays")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: `${baseId}-days`,
										className: SettingsTab_module_css_default.input,
										inputMode: "numeric",
										value: sessionDays,
										onChange: (event) => {
											setSessionDays(event.currentTarget.value);
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.hint,
										children: t("sessionDaysHint")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.field,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: SettingsTab_module_css_default.label,
										htmlFor: `${baseId}-public`,
										children: t("externalUrl")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: `${baseId}-public`,
										className: SettingsTab_module_css_default.input,
										placeholder: "https://dsh.example.com",
										value: publicUrl,
										onChange: (event) => {
											setPublicUrl(event.currentTarget.value);
										}
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.hint,
										children: t("externalUrlHint")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: SettingsTab_module_css_default.primary,
								disabled: busy !== void 0,
								onClick: submitConfig,
								children: busy === "config" ? t("saving") : t("save")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: SettingsTab_module_css_default.card,
						"aria-labelledby": `${baseId}-password`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.cardTitleRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
									className: SettingsTab_module_css_default.cardTitle,
									id: `${baseId}-password`,
									children: t("passwordTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: status?.hasPassword === true ? SettingsTab_module_css_default.badgeOn : SettingsTab_module_css_default.badgeOff,
									children: status?.hasPassword === true ? t("passwordSet") : t("passwordUnset")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.field,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: SettingsTab_module_css_default.label,
										htmlFor: `${baseId}-next`,
										children: t("nextPassword")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: SettingsTab_module_css_default.passwordRow,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											id: `${baseId}-next`,
											className: SettingsTab_module_css_default.input,
											type: passwordVisible ? "text" : "password",
											autoComplete: "new-password",
											value: nextPassword,
											onChange: (event) => {
												setNextPassword(event.currentTarget.value);
											}
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: SettingsTab_module_css_default.eye,
											onClick: () => {
												setPasswordVisible((value) => !value);
											},
											"aria-label": passwordVisible ? t("hidePassword") : t("showPassword"),
											children: passwordVisible ? t("hidePassword") : t("showPassword")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.hint,
										children: t("passwordHint", { min: String(MIN_PASSWORD_LENGTH) })
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: SettingsTab_module_css_default.primary,
								disabled: busy !== void 0,
								onClick: submitPassword,
								children: busy === "password" ? t("saving") : t("setPassword")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
					className: SettingsTab_module_css_default.card,
					"aria-labelledby": `${baseId}-qr`,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
							className: SettingsTab_module_css_default.cardTitle,
							id: `${baseId}-qr`,
							children: t("qrTitle")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: SettingsTab_module_css_default.hint,
							children: t("qrHint")
						}),
						addressRows.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: SettingsTab_module_css_default.qrBox,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
								src: qrDataUri(view?.publicUrl || addressRows.find((r) => !r.url.includes("127.0.0.1"))?.url || addressRows[0].url),
								alt: "QR",
								width: 160,
								height: 160
							})
						}) : null
					]
				}),
				notice === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: notice.kind === "ok" ? SettingsTab_module_css_default.noticeOk : SettingsTab_module_css_default.noticeError,
						role: notice.kind === "ok" ? "status" : "alert",
						children: notice.text
					})
				]
			});
		}
		// Voice input nav icon (mic glyph, same style as RemoteAccessNavIcon).
		function VoiceNavIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "6",
						y: "1.5",
						width: "4",
						height: "7.5",
						rx: "2"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M3.5 7v0.5a4.5 4.5 0 0 0 9 0V7" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", { x1: "8", y1: "12.5", x2: "8", y2: "14.5" })
				]
			});
		}
		/** Render the dshyes voice-input settings page (ASR endpoint config). */
		function VoiceSection({ t, asrLoad, asrSave, asrModels, asrTranscribe }) {
			const baseId = (0, react.useId)();
			const [url, setUrl] = (0, react.useState)("");
			const [model, setModel] = (0, react.useState)("");
			const [language, setLanguage] = (0, react.useState)("");
			const [notice, setNotice] = (0, react.useState)(void 0);
			const [busy, setBusy] = (0, react.useState)(false); // save only
			const [testing, setTesting] = (0, react.useState)(false);
			const [testBusy, setTestBusy] = (0, react.useState)(false); // audio test only
			const [loadState, setLoadState] = (0, react.useState)("loading"); // "loading" | "loaded" | "error"
			const [savedUrl, setSavedUrl] = (0, react.useState)(""); // last saved url (badge source)
			const [modelState, setModelState] = (0, react.useState)(""); // "" | loading | none | error
			const [testResult, setTestResult] = (0, react.useState)("");
			const configured = !!url && url.trim().length > 0;

			(0, react.useEffect)(() => {
				let alive = true;
				asrLoad().then((v) => {
					if (!alive) return;
					setUrl(v.url || "");
					setModel(v.model || "");
					setLanguage(v.language || "");
					setSavedUrl(v.url || "");
					setLoadState("loaded");
				}).catch((e) => {
					if (!alive) return;
					setLoadState("error");
					setNotice({ kind: "error", text: e.message });
				});
				return () => { alive = false; };
			}, []);

			// No auto-fetch on URL change: the model is only pulled when the
			// user taps 识别 (see recognize below) — explicit action only.

			// 识别: record ~3s of audio, transcribe it, show the result.
			// 识别: fetch the model name via the address — verifies the address
			// is correct and fills the model field. No audio involved.
			const recognize = () => (async () => {
				if (!configured) { setNotice({ kind: "error", text: t("voiceNotConfigured") }); return; }
				setTesting(true); setNotice(void 0);
				setModelState("loading");
				try {
					const r = await asrModels(url.trim());
					if (r && r.ok && Array.isArray(r.models) && r.models.length) {
						setModel(r.models[0]); setModelState("");
						setNotice({ kind: "ok", text: t("voiceProbeOk") + " " + r.models.join(", ") });
					} else {
						setModelState("none");
						setNotice({ kind: "error", text: (r && r.error) || t("voiceProbeFail") });
					}
				} catch (e) {
					setModelState("error");
					setNotice({ kind: "error", text: e.message });
				} finally {
					setTesting(false);
				}
			})();

			// 测试: the real audio test — record 3s, transcribe, show the text
			// in the 测试语音识别内容 field.
			const probe = () => (async () => {
				if (!configured) { setNotice({ kind: "error", text: t("voiceNotConfigured") }); return; }
				if (!model) { setNotice({ kind: "error", text: t("voiceTestNoModel") }); return; }
				setTestBusy(true); setNotice(void 0); setTestResult("");
				try {
					if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
						setNotice({ kind: "error", text: t("voiceNoMic") }); return;
					}
					const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
					const rec = new MediaRecorder(stream);
					const chunks = [];
					rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
					const stopped = new Promise((resolve) => { rec.onstop = resolve; });
					rec.start(250);
					await new Promise((r) => setTimeout(r, 3000));
					rec.stop();
					await stopped;
					stream.getTracks().forEach((tr) => tr.stop());
					const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
					const b64 = await new Promise((resolve, reject) => {
						const fr = new FileReader();
						fr.onload = () => resolve(String(fr.result).split(",")[1] || "");
						fr.onerror = reject;
						fr.readAsDataURL(blob);
					});
					// Test uses the address/model currently in the form, not
					// the saved config — the user tests before saving.
					const r = await asrTranscribe({ audio: b64, language, url: url.trim(), model });
					setTestResult(r && r.ok ? (r.text || "") : (r && r.error ? r.error : t("voiceTestFail")));
				} catch (e) {
					setTestResult(e && e.message ? e.message : t("voiceTestFail"));
				} finally {
					setTestBusy(false);
				}
			})();

			const save = () => (async () => {
				setBusy(true); setNotice(void 0);
				try {
					const r = await asrSave({ url: url.trim(), model, language });
					// Saving with an empty url clears the config (feature off).
					setSavedUrl(url.trim());
					setNotice(r && r.cleared ? { kind: "ok", text: t("voiceCleared") } : { kind: "ok", text: t("saved") });
				}
				catch (e) { setNotice({ kind: "error", text: e.message }); }
				finally { setBusy(false); }
			})();

			// Header badge: loading… / 加载失败 / 已配置 / 未配置
			const badgeText = loadState === "loading" ? t("voiceLoading")
				: loadState === "error" ? t("voiceLoadFailed")
				: savedUrl ? t("voiceConfigured") : t("voiceUnconfigured");

			const modelHint = modelState === "loading" ? t("voiceModelLoading")
				: modelState === "none" ? t("voiceModelNone")
				: modelState === "error" ? t("voiceModelErr")
				: t("voiceAsrModelHint");

			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SettingsTab_module_css_default.section,
				children: [
					(0, react_jsx_runtime.jsxs)("div", {
						className: SettingsTab_module_css_default.header,
						children: [
							(0, react_jsx_runtime.jsxs)("div", {
								style: { display: "flex", alignItems: "center", gap: "8px" },
								children: [
									(0, react_jsx_runtime.jsx)("h3", { className: SettingsTab_module_css_default.title, children: t("voiceTitle") }),
									(0, react_jsx_runtime.jsx)("span", {
										className: (loadState === "loaded" && savedUrl) ? SettingsTab_module_css_default.badgeOn : SettingsTab_module_css_default.badgeOff,
										children: badgeText
									})
								]
							}),
							(0, react_jsx_runtime.jsx)("p", { className: SettingsTab_module_css_default.subtitle, children: t("voiceSubtitle") })
						]
					}),
					(0, react_jsx_runtime.jsxs)("div", {
						className: SettingsTab_module_css_default.card,
						children: [
							(0, react_jsx_runtime.jsxs)("label", { className: SettingsTab_module_css_default.label, htmlFor: `${baseId}-url`, children: t("voiceAsrUrl") }),
							(0, react_jsx_runtime.jsx)("input", { className: SettingsTab_module_css_default.input, id: `${baseId}-url`, value: url, placeholder: "http://127.0.0.1:8000/v1", onChange: (e) => setUrl(e.target.value) }),
							(0, react_jsx_runtime.jsx)("p", { className: SettingsTab_module_css_default.hint, children: t("voiceAsrUrlHint") }),
							(0, react_jsx_runtime.jsxs)("label", { className: SettingsTab_module_css_default.label, htmlFor: `${baseId}-model`, children: t("voiceAsrModel") }),
							(0, react_jsx_runtime.jsx)("input", { className: SettingsTab_module_css_default.input, id: `${baseId}-model`, value: model, readOnly: true, onChange: () => {} }),
							(0, react_jsx_runtime.jsx)("p", { className: SettingsTab_module_css_default.hint, children: modelHint }),
							(0, react_jsx_runtime.jsxs)("label", { className: SettingsTab_module_css_default.label, htmlFor: `${baseId}-lang`, children: t("voiceAsrLanguage") }),
							(0, react_jsx_runtime.jsx)("input", { className: SettingsTab_module_css_default.input, id: `${baseId}-lang`, value: language, onChange: (e) => setLanguage(e.target.value) }),
							(0, react_jsx_runtime.jsx)("p", { className: SettingsTab_module_css_default.hint, children: t("voiceAsrLanguageHint") }),
							(0, react_jsx_runtime.jsxs)("label", { className: SettingsTab_module_css_default.label, htmlFor: `${baseId}-testresult`, children: t("voiceTestResult") }),
							(0, react_jsx_runtime.jsx)("input", { className: SettingsTab_module_css_default.input, id: `${baseId}-testresult`, value: testResult, readOnly: true, placeholder: t("voiceTestResultPlaceholder"), onChange: () => {} })
						]
					}),
					(0, react_jsx_runtime.jsxs)("div", {
						style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" },
						children: [
							(0, react_jsx_runtime.jsx)("button", { className: SettingsTab_module_css_default.primary, disabled: !configured || testing, onClick: recognize, children: testing ? t("voiceRecognizing") : t("voiceRecognize") }),
							(0, react_jsx_runtime.jsxs)("div", {
								style: { marginLeft: "auto", display: "flex", gap: "8px" },
								children: [
									(0, react_jsx_runtime.jsx)("button", { className: SettingsTab_module_css_default.primary, disabled: testBusy || !configured, onClick: probe, children: testBusy ? t("voiceTesting") : t("voiceTest") }),
									(0, react_jsx_runtime.jsx)("button", { className: SettingsTab_module_css_default.primary, disabled: busy, onClick: save, children: busy ? t("saving") : t("save") })
								]
							})
						]
					}),
					notice === void 0 ? null : (0, react_jsx_runtime.jsx)("p", {
						className: notice.kind === "ok" ? SettingsTab_module_css_default.noticeOk : SettingsTab_module_css_default.noticeError,
						role: notice.kind === "ok" ? "status" : "alert",
						children: notice.text
					})
				]
			});
		}
		/** Build the API client bound to this page's origin. */
		function createApi() {
			return {
				load: async () => await request("/state"),
				configure: async (patch) => {
					return await request("/config", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify(patch)
					});
				},
				setPassword: async (next) => {
					return await request("/password", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({ next })
					});
				},
				asrLoad: async () => {
					return await request("/asr-settings");
				},
				asrSave: async (patch) => {
					return await request("/asr-settings", {
						method: "PUT",
						headers: { "content-type": "application/json" },
						body: JSON.stringify(patch)
					});
				},
				asrModels: async (url) => {
					return await request("/asr-models" + (url ? "?url=" + encodeURIComponent(url) : ""));
				},
				asrTranscribe: async (patch) => {
					return await request("/asr", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify(patch)
					});
				},
				generalLoad: async () => {
					return await request("/general");
				},
				generalSave: async (patch) => {
					return await request("/general", {
						method: "PUT",
						headers: { "content-type": "application/json" },
						body: JSON.stringify(patch)
					});
				}
			};
		}
		// ../src/client/SectionIcon.tsx
		/** 渲染地球字形。 */
		function RemoteAccessNavIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "8",
						cy: "8",
						r: "6.1"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ellipse", {
						cx: "8",
						cy: "8",
						rx: "2.7",
						ry: "6.1"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M1.9 8h12.2" })
				]
			});
		}
		// ../src/client/locales.ts
		/**
		* 本插件自己的文案命名空间。不复用宿主设置页的字典：那些键归宿主所有，
		* 插件往里补键会在注册时抛错。
		*/
		/** 中文（默认）。 */
		const zh = {
			nav: "dshyes配置",
			title: "dshyes配置",
			subtitle: "通用配置：本机浏览器行为开关。远程配置：把本机 DSH 暴露成一个带独立密码的 Web 入口。前置用 frp、cloudflared 还是端口转发都可以，插件只负责监听和鉴权。",
			generalTitle: "通用配置",
			remoteTitle: "远程配置",
			enterKeyTitle: "键盘回车键",
			enterKeyHint: "手机上输入框的回车键行为：开启 = 直接发送消息；关闭 = 换行（用发送按钮提交）。",
			savedGeneral: "已保存",
			homeAssistantTitle: "Home Assistant",
			homeAssistantHint: "让代理通过 ha_* 工具读取与控制智能家居。工具名以 ha_ 开头是 Home Assistant 工具的约定，与本文件夹/包名无关。",
			homeAssistantEnabled: "启用 Home Assistant 工具",
			homeAssistantEnabledHint: "开启后代理可用 ha_health / ha_list_entities / ha_dashboard 等工具。",
			homeAssistantBaseUrl: "地址",
			homeAssistantBaseUrlHint: "例如 http://homeassistant.local:8123",
			homeAssistantToken: "访问令牌",
			homeAssistantTokenHint: "输入homeassistant生成的token",
			homeAssistantRequireApproval: "敏感操作需确认",
			homeAssistantRequireApprovalHint: "ha_call_service / ha_render_template 等会改变智能家居状态的工具，每次执行前需要逐次确认。",
			homeAssistantAllowedDomains: "允许的服务域",
			homeAssistantAllowedDomainsHint: "逗号分隔，例如 light,switch,climate。留空 = 不限制。仅 ha_call_service 受限。",
			homeAssistantSave: "保存配置",
			homeAssistantCompleteFields: "请先填写地址和访问令牌",
			statusListening: "监听中",
			statusStopped: "未监听",
			statusOff: "已关闭",
			serviceToggle: "服务开关",
			passwordRequired: "需要先设置访问密码，服务不能启动。",
			statusNoPassword: "尚未设置访问密码，外部无法登录。",
			statusError: "监听失败：{error}",
			loopback: "本机",
			lan: "局域网",
			copy: "复制地址",
			copied: "已复制",
			copyFailed: "复制失败，请手动选择地址",
			externalUrl: "外部地址",
			externalUrlHint: "可选。填了只用于展示，不参与鉴权。",
			listenHost: "监听地址",
			listenHostHint: "可多选。「所有 IPv4 网卡」已覆盖全部地址，选它时其余 IPv4 项会被禁用；改为局域网地址后，同网段可直接访问，此时密码就是唯一防线。",
			port: "监听端口",
			portHint: "1-65535。修改后立即重新监听；端口被占用会显示在上方状态里。",
			sessionDays: "会话有效期（天）",
			sessionDaysHint: "登录一次可保持的天数，-1 = 永久，1-365。",
			save: "保存",
			saving: "保存中…",
			saved: "已保存",
			passwordTitle: "访问密码",
			passwordSet: "已设置",
			passwordUnset: "未设置",
			nextPassword: "新密码",
			passwordHint: "至少 {min} 位。保存后输入框会清空，密码不会回显；修改会让所有已登录会话失效。",
			setPassword: "设置密码",
			passwordTooShort: "密码至少 {min} 位",
			showPassword: "显示",
			hidePassword: "隐藏",
			qrTitle: "扫码连接",
			qrHint: "手机扫码或打开上方地址，通过 DSH 浏览器认证后与本机共享同一套会话。",
			loadFailed: "读取配置失败：{error}",
			requestFailed: "请求失败：{error}",
			voiceNav: "dshyes语音配置",
			voiceTitle: "dshyes语音配置",
			voiceSubtitle: "点按输入框旁的麦克风说话，转写后自动插入。下方配置 ASR 服务端点。",
			voiceAsrUrl: "地址",
			voiceAsrUrlHint: "api：http://127.0.0.1:8000/v1",
			voiceAsrModel: "模型",
			voiceAsrModelHint: "点击识别自动获取",
			voiceAsrLanguage: "语言",
			voiceAsrLanguageHint: "留空 = 自动检测；或填 zh、en 等。",
			voiceRecognize: "识别",
			voiceRecognizing: "获取中…",
			voiceTest: "测试",
			voiceTesting: "测试中…",
			voiceTestNoModel: "请先点「识别」获取模型",
			voiceTestResult: "测试语音识别内容",
			voiceTestResultPlaceholder: "点「识别」录音 3 秒，结果显示在这里",
			voiceTestFail: "识别失败",
			voiceModelLoading: "获取中…",
			voiceModelNone: "未获取到模型（请检查 URL）",
			voiceModelErr: "获取模型失败",
			voiceNotConfigured: "请先填写 ASR 地址",
			voiceProbeOk: "连接成功，模型：",
			voiceProbeFail: "无法连接 ASR 服务",
			voiceNoMic: "当前环境不支持录音（需 HTTPS 或 localhost）",
			voiceCleared: "已清空 ASR 配置（语音输入关闭）",
			voiceUnconfiguredModel: "未配置模型",
			voiceLoading: "加载中…",
			voiceLoadFailed: "加载失败",
			voiceConfigured: "已配置",
			voiceUnconfigured: "未配置",
			mapNav: "dshyes 地图",
			mapTitle: "地图工具",
			mapSubtitle: "为模型提供高德/OSM 地图与路线工具；配置存于 dshyes-general.json。",
			mapUnavailable: "无法读取地图配置",
			mapUnavailableHint: "请确认 dshyes 后端已加载后重试。",
			mapStatusLabel: "当前状态",
			mapStatusLoading: "加载中…",
			mapStatusOsm: "OSM（无需 Key）",
			mapStatusAmapKey: "高德（Key 已配置）",
			mapStatusAmapNoKey: "高德（Key 未配置，需补填）",
			mapProvider: "地图来源",
			mapProviderAmap: "高德（Amap）",
			mapProviderOsm: "OpenStreetMap（OSM）",
			mapProviderHint: "OSM 无需 Key；高德需下方 Key。",
			mapKeyNeeded: "还没有高德 Key？点下面的链接免费申请，拿到后贴回这里。",
			mapKeyLink: "到高德开放平台申请 Key ↗",
			mapKeyLinkChange: "在高德开放平台管理 Key ↗",
			mapKeyLabel: "高德 Web 服务 Key",
			mapKeyPlaceholderNew: "粘贴 Key（不落前端）",
			mapKeyPlaceholderSet: "留空保持不变；粘贴新值则替换",
			mapKeyHint: "Key 只写入服务端 dshyes-general.json，浏览器只看到「已配置」状态。",
			mapTimeoutLabel: "HTTP 超时（毫秒）",
			mapTimeoutHint: "范围 100–600000，默认 15000。",
			mapTimeoutHintInvalid: "请输入 100–600000 之间的整数。",
			mapSave: "保存",
			mapSaving: "保存中…",
			mapSaved: "已保存并生效",
			mapSaveFailed: "保存失败",
			mapLoadFailed: "加载失败",
			mapNoChanges: "没有需要保存的改动"
		};
		/** English. */
		const en = {
			nav: "dshyes Settings",
			title: "dshyes Settings",
			subtitle: "General: browser-behavior switches. Remote: exposes this local DSH as a Web entry with its own password. frp, cloudflared or a plain port forward can front it; the plugin only listens and authenticates.",
			generalTitle: "General settings",
			remoteTitle: "Remote settings",
			enterKeyTitle: "Keyboard Enter key",
			enterKeyHint: "What the on-screen Enter key does in the composer on phones: on = send the message; off = insert a newline (use the send button).",
			savedGeneral: "Saved",
			homeAssistantTitle: "Home Assistant",
			homeAssistantHint: "Let the agent read and control your smart home via ha_* tools. The ha_ prefix is Home Assistant's own convention, unrelated to this plugin's file/folder naming.",
			homeAssistantEnabled: "Enable Home Assistant tools",
			homeAssistantEnabledHint: "When on, the agent can use ha_health / ha_list_entities / ha_dashboard and more.",
			homeAssistantBaseUrl: "Base URL",
			homeAssistantBaseUrlHint: "e.g. http://homeassistant.local:8123",
			homeAssistantToken: "Access token",
			homeAssistantTokenHint: "Enter the token generated by Home Assistant",
			homeAssistantRequireApproval: "Require approval for sensitive tools",
			homeAssistantRequireApprovalHint: "ha_call_service / ha_render_template etc. that change smart-home state must be approved each time.",
			homeAssistantAllowedDomains: "Allowed service domains",
			homeAssistantAllowedDomainsHint: "Comma-separated, e.g. light,switch,climate. Empty = no limit. Only ha_call_service is restricted by this list.",
			homeAssistantSave: "Save configuration",
			homeAssistantCompleteFields: "Please enter the base URL and access token first",
			statusListening: "Listening",
			statusStopped: "Not listening",
			statusOff: "Off",
			serviceToggle: "Service switch",
			passwordRequired: "Set an access password first; the service cannot start without one.",
			statusNoPassword: "No access password yet, so external login is impossible.",
			statusError: "Listener failed: {error}",
			loopback: "local",
			lan: "LAN",
			copy: "Copy address",
			copied: "Copied",
			copyFailed: "Copy failed; select the address manually",
			externalUrl: "External address",
			externalUrlHint: "Optional. Shown only; it grants no trust.",
			listenHost: "Listen addresses",
			listenHostHint: "Multiple choices allowed. \"All IPv4 interfaces\" already covers every address and disables the concrete IPv4 entries; a LAN address makes the entry reachable from the same network, where the password is the only defense.",
			port: "Listen port",
			portHint: "1-65535. Saving rebinds immediately; a taken port shows in the status above.",
			sessionDays: "Session lifetime (days)",
			sessionDaysHint: "How long one login lasts. -1 = never, 1-365.",
			save: "Save",
			saving: "Saving…",
			saved: "Saved",
			passwordTitle: "Access password",
			passwordSet: "Set",
			passwordUnset: "Not set",
			nextPassword: "New password",
			passwordHint: "At least {min} characters. The field clears after saving and the password never renders back; changing it invalidates every signed-in session.",
			setPassword: "Set password",
			passwordTooShort: "Password must be at least {min} characters",
			showPassword: "Show",
			hidePassword: "Hide",
			qrTitle: "Scan to connect",
			qrHint: "Scan with your phone or open the address above. After DSH browser auth, it shares the same session as this machine.",
			loadFailed: "Could not read settings: {error}",
			requestFailed: "Request failed: {error}",
			voiceNav: "dshyes Voice",
			voiceTitle: "dshyes Voice",
			voiceSubtitle: "Tap the microphone by the input to speak; the transcript is inserted automatically. Configure the ASR endpoint below.",
			voiceAsrUrl: "Base URL",
			voiceAsrUrlHint: "api: http://127.0.0.1:8000/v1",
			voiceAsrModel: "Model",
			voiceAsrModelHint: "Auto-fetched when Recognize is tapped",
			voiceAsrLanguage: "Language",
			voiceAsrLanguageHint: "Leave empty = auto-detect; or set zh, en, etc.",
			voiceRecognize: "Recognize",
			voiceRecognizing: "Fetching…",
			voiceTest: "Test",
			voiceTesting: "Testing…",
			voiceTestNoModel: "Tap Recognize first to fetch the model",
			voiceTestResult: "Test recognition content",
			voiceTestResultPlaceholder: "Tap Recognize to record 3s; result shows here",
			voiceTestFail: "Recognition failed",
			voiceModelLoading: "Fetching…",
			voiceModelNone: "No model found (check URL)",
			voiceModelErr: "Failed to fetch model",
			voiceNotConfigured: "Please fill in the ASR URL first",
			voiceProbeOk: "Connected, model:",
			voiceProbeFail: "Cannot reach the ASR service",
			voiceNoMic: "This context can't record (needs HTTPS or localhost)",
			voiceCleared: "ASR config cleared (voice input disabled)",
			voiceUnconfiguredModel: "Model not configured",
			voiceLoading: "Loading…",
			voiceLoadFailed: "Load failed",
			voiceConfigured: "Configured",
			voiceUnconfigured: "Not configured",
			mapNav: "dshyes Map",
			mapTitle: "Map tools",
			mapSubtitle: "Amap/OSM map & route tools for the model; config lives in dshyes-general.json.",
			mapUnavailable: "Cannot read map config",
			mapUnavailableHint: "Make sure the dshyes backend is loaded, then retry.",
			mapStatusLabel: "Status",
			mapStatusLoading: "Loading…",
			mapStatusOsm: "OSM (no key needed)",
			mapStatusAmapKey: "Amap (key configured)",
			mapStatusAmapNoKey: "Amap (no key — fill in below)",
			mapProvider: "Map provider",
			mapProviderAmap: "Amap",
			mapProviderOsm: "OpenStreetMap (OSM)",
			mapProviderHint: "OSM needs no key; Amap needs the key below.",
			mapKeyNeeded: "No Amap key yet? Get one free via the link, then paste it here.",
			mapKeyLink: "Get an Amap key ↗",
			mapKeyLinkChange: "Manage your Amap key ↗",
			mapKeyLabel: "Amap Web Service Key",
			mapKeyPlaceholderNew: "Paste key (never leaves the server)",
			mapKeyPlaceholderSet: "Leave blank to keep; paste to replace",
			mapKeyHint: "The key is only written to dshyes-general.json on the server; the browser only sees the configured status.",
			mapTimeoutLabel: "HTTP timeout (ms)",
			mapTimeoutHint: "100–600000, default 15000.",
			mapTimeoutHintInvalid: "Enter an integer between 100 and 600000.",
			mapSave: "Save",
			mapSaving: "Saving…",
			mapSaved: "Saved and applied",
			mapSaveFailed: "Save failed",
			mapLoadFailed: "Load failed",
			mapNoChanges: "Nothing to save"
		};
		/** Locale namespace owned by this plugin. */
		const LOCALE_NS = "dshyes";
		// ../src/client/index.ts
		/**
		* Services `apply` touches. Cordis gates property access on this list, and a
		* missing export fails activation — which, on the desktop shell, rewrites the
		* profile (see the package AGENTS.md).
		*/
		const inject = ["slots", "locale", "layout", "uiConversation"];

		// ─── Archive-manager ported from @michengai/dsh-archive-manager ───
		// The archive factory body is inlined verbatim via the __archiveFactory
		// wrapper (see lib/archive/ for the server-side half). The wrapper owns its
		// own module/exports vars; the outer exports are unchanged for dshyes.
function __archiveFactory(require) {
    globalThis.__dshArchiveReact = require("react");
    globalThis.__dshArchiveJsx = require("react/jsx-runtime");
    globalThis.__dshArchiveReactDOM = require("react-dom");
    globalThis.__dshArchiveReactDOMClient = require("react-dom/client");
    var module = { exports: {} };
    var exports = module.exports;
    "use strict";var Kt=Object.defineProperty;var Ga=Object.getOwnPropertyDescriptor;var Ka=Object.getOwnPropertyNames;var $a=Object.prototype.hasOwnProperty;var e=(t,a)=>Kt(t,"name",{value:a,configurable:!0});var Ya=(t,a)=>{for(var o in a)Kt(t,o,{get:a[o],enumerable:!0})},Za=(t,a,o,n)=>{if(a&&typeof a=="object"||typeof a=="function")for(let c of Ka(a))!$a.call(t,c)&&c!==o&&Kt(t,c,{get:()=>a[c],enumerable:!(n=Ga(a,c))||n.enumerable});return t};var Ja=t=>Za(Kt({},"__esModule",{value:!0}),t);var yi={};Ya(yi,{startArchiveClient:()=>fi});module.exports=Ja(yi);function ae(t){if(typeof t!="object"||t===null||Array.isArray(t))throw new TypeError("\u53C2\u6570\u5FC5\u987B\u4E3A\u5BF9\u8C61");return t}e(ae,"record");function Ve(t){return String(t&&typeof t=="object"&&"message"in t?t.message??t:t)}e(Ve,"errorMessage");function mt(t){return t&&typeof t=="object"&&"code"in t?t.code:void 0}e(mt,"errorCode");var pn=Function("return globalThis.__dshArchiveReact")(),{Children:ki,Component:Ci,Fragment:mn,Profiler:Ai,PureComponent:Ei,StrictMode:zi,Suspense:Ti,cloneElement:Ri,createContext:Ii,createElement:gn,createRef:ji,forwardRef:_i,isValidElement:Fi,lazy:Mi,memo:Di,startTransition:Pi,useCallback:Ni,useContext:Li,useDebugValue:Oi,useDeferredValue:Bi,useEffect:fn,useId:Hi,useImperativeHandle:qi,useInsertionEffect:Wi,useLayoutEffect:Ui,useMemo:Vi,useReducer:Gi,useRef:Ki,useState:gt,useSyncExternalStore:$i,useTransition:Yi,version:Zi}=pn,Ir=pn;function bn(t){return Ir.createElement("input",{className:"dsham_number",type:"number",min:t.min,max:t.max,value:t.value??"",disabled:t.disabled,"aria-label":t["aria-label"],onChange:e(a=>{let o=a.target.value;if(o===""){t.onChange(null);return}let n=Number(o);t.onChange(Number.isNaN(n)?null:n)},"onChange")})}e(bn,"NumberField");function Xa(t=Ir.createElement){return t("svg",{className:"dsham_dateIcon",width:14,height:14,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.25,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0},t("rect",{x:2,y:3,width:12,height:11,rx:2}),t("line",{x1:2,y1:6.5,x2:14,y2:6.5}),t("line",{x1:5.5,y1:1.5,x2:5.5,y2:3.5}),t("line",{x1:10.5,y1:1.5,x2:10.5,y2:3.5}))}e(Xa,"CalendarIcon");function jt(t,a,o){let n=String(a+1).padStart(2,"0"),c=String(o).padStart(2,"0");return`${t}-${n}-${c}`}e(jt,"formatYmd");function ft(t){let a=/^(\d{4})-(\d{2})-(\d{2})$/.exec(t);return a?{year:Number(a[1]),monthIndex:Number(a[2])-1,day:Number(a[3])}:null}e(ft,"parseYmd");function ei(t,a){let o=new Date(t,a,1).getDay(),n=(o===0?7:o)-1,c=new Date(t,a+1,0).getDate(),p=new Date(t,a,0).getDate(),b=[];for(let z=0;z<42;z++){let k=t,B=a,H=0,f=!1;z<n?(H=p-n+z+1,B=a-1,B<0&&(B=11,k--),f=!0):z<n+c?H=z-n+1:(H=z-n-c+1,B=a+1,B>11&&(B=0,k++),f=!0),b.push({year:k,monthIndex:B,day:H,dateStr:jt(k,B,H),isOutside:f})}return b}e(ei,"buildMonthGrid");function ri(t,a=new Date){if(t==="all")return{from:"",to:""};let o=jt(a.getFullYear(),a.getMonth(),a.getDate());if(t==="today")return{from:o,to:o};let n=t==="7d"?6:t==="30d"?29:89,c=new Date(a.getTime()-n*864e5);return{from:jt(c.getFullYear(),c.getMonth(),c.getDate()),to:o}}e(ri,"getPresetRange");function yn(t,a,o,n){let c=a+n,p=new Date(t,c+1,0).getDate();return new Date(t,c,Math.min(o,p))}e(yn,"shiftMonthClamped");function Sn(t){let a=t.React||Ir;function o(A,le){let Ze=A==="from"?le:t.from,Gr=A==="to"?le:t.to;if(Ze===""&&Gr===""){t.onClear();return}A==="from"?t.onFrom(le):t.onTo(le)}e(o,"change");let n=!!(t.from||t.to),c="";t.from&&t.to?c=`${t.from} \u2013 ${t.to}`:t.from?c=`${t.from} \u2013`:t.to?c=`\u2013 ${t.to}`:c=t.t?t.t("discovery.timeRange")||`${t.fromLabel} \u2013 ${t.toLabel}`:`${t.fromLabel} \u2013 ${t.toLabel}`;let b=(a.useRef??(A=>{let[le]=a.useState({current:A});return le}))(null),[z,k]=a.useState(!!t.defaultOpen),B=ft(t.from||t.to)??{year:new Date().getFullYear(),monthIndex:new Date().getMonth(),day:new Date().getDate()},[H,f]=a.useState(B.year),[S,I]=a.useState(B.monthIndex),[T,W]=a.useState(null),[O,q]=a.useState(null),[ye,Ge]=a.useState(null);a.useEffect(()=>{if(!z)return;let A=e(Ze=>{b.current&&!b.current.contains(Ze.target)&&(k(!1),W(null))},"onPointerDown"),le=e(Ze=>{Ze.key==="Escape"&&(Ze.preventDefault(),Ze.stopPropagation(),k(!1),W(null))},"onKeyDown");return typeof document<"u"&&document.addEventListener("mousedown",A,!0),typeof window<"u"&&window.addEventListener("keydown",le,!0),()=>{typeof document<"u"&&document.removeEventListener("mousedown",A,!0),typeof window<"u"&&window.removeEventListener("keydown",le,!0)}},[z]),a.useEffect(()=>{if(!z||!ye||!b.current)return;b.current.querySelector(`[data-date="${ye}"]`)?.focus()},[z,ye]);let Se=t.t?(t.t("locale.language")||"").toLowerCase():"",je=Se.startsWith("en")?"en":Se.startsWith("ja")?"ja":Se.startsWith("es")?"es":Se.startsWith("fr")?"fr":Se.startsWith("de")?"de":Se.startsWith("ru")?"ru":Se.startsWith("pt")?"pt":t.t?.("discovery.today")==="Today"?"en":t.t?.("discovery.today")==="\u0421\u0435\u0433\u043E\u0434\u043D\u044F"?"ru":t.t?.("discovery.today")==="\u4ECA\u65E5"?"ja":"zh",xr={zh:"zh-CN",en:"en-US",ja:"ja-JP",es:"es-ES",fr:"fr-FR",de:"de-DE",ru:"ru-RU",pt:"pt-BR"}[je]||"zh-CN",ze={zh:["\u4E00","\u4E8C","\u4E09","\u56DB","\u4E94","\u516D","\u65E5"],en:["Mo","Tu","We","Th","Fr","Sa","Su"],ja:["\u6708","\u706B","\u6C34","\u6728","\u91D1","\u571F","\u65E5"],es:["Lu","Ma","Mi","Ju","Vi","S\xE1","Do"],fr:["Lu","Ma","Me","Je","Ve","Sa","Di"],de:["Mo","Di","Mi","Do","Fr","Sa","So"],ru:["\u041F\u043D","\u0412\u0442","\u0421\u0440","\u0427\u0442","\u041F\u0442","\u0421\u0431","\u0412\u0441"],pt:["Seg","Ter","Qua","Qui","Sex","S\xE1b","Dom"]},Y=ze[je]||ze.zh;function jr(A){A.stopPropagation(),S<=0?(I(11),f(le=>le-1)):I(le=>le-1)}e(jr,"prevMonth");function Lr(A){A.stopPropagation(),S>=11?(I(0),f(le=>le+1)):I(le=>le+1)}e(Lr,"nextMonth");function Or(A){T?(A>=T?(t.onFrom(T),t.onTo(A)):(t.onFrom(A),t.onTo(T)),W(null),k(!1)):(W(A),q(A))}e(Or,"handleDayClick");function Ne(A){let le=ri(A);A==="all"?t.onClear():(t.onFrom(le.from),t.onTo(le.to)),W(null),k(!1)}e(Ne,"applyPreset");function dr(A){let le=jt(A.getFullYear(),A.getMonth(),A.getDate());Ge(le),T&&q(le),(A.getFullYear()!==H||A.getMonth()!==S)&&(f(A.getFullYear()),I(A.getMonth()))}e(dr,"moveFocusToDate");function P(A,le){let Ze=ft(A);Ze&&dr(new Date(Ze.year,Ze.monthIndex,Ze.day+le))}e(P,"moveFocus");let Me=t.from,br=t.to;T&&O&&(Me=T<=O?T:O,br=T<=O?O:T);let Qr=ei(H,S),Xr=new Date,Xt=ye||Me||jt(Xr.getFullYear(),Xr.getMonth(),Xr.getDate()),ks=Qr.map((A,le)=>{let Ze=Me===A.dateStr,Gr=br===A.dateStr,Dt=!!(Me&&br&&A.dateStr>Me&&A.dateStr<br),Pt=A.year===Xr.getFullYear()&&A.monthIndex===Xr.getMonth()&&A.day===Xr.getDate(),ur="dsham_dateDay";A.isOutside&&(ur+=" is-outside"),Pt&&(ur+=" is-today"),Ze&&(ur+=" is-start"),Gr&&(ur+=" is-end"),Dt&&(ur+=" is-in-range");let it=!A.isOutside&&(A.dateStr===Xt||A.day===1&&!Qr.some(te=>!te.isOutside&&te.dateStr===Xt));return a.createElement("div",{key:le,className:ur,role:"button",tabIndex:it?0:-1,"data-date":A.dateStr,"aria-label":A.dateStr,"aria-pressed":!!(Ze||Gr||Dt),onClick:e(te=>{te.stopPropagation(),Or(A.dateStr)},"onClick"),onKeyDown:e(te=>{if(te.key==="Enter"||te.key===" ")te.preventDefault(),te.stopPropagation(),Or(A.dateStr);else if(te.key==="ArrowLeft")te.preventDefault(),te.stopPropagation(),P(A.dateStr,-1);else if(te.key==="ArrowRight")te.preventDefault(),te.stopPropagation(),P(A.dateStr,1);else if(te.key==="ArrowUp")te.preventDefault(),te.stopPropagation(),P(A.dateStr,-7);else if(te.key==="ArrowDown")te.preventDefault(),te.stopPropagation(),P(A.dateStr,7);else if(te.key==="Home"){te.preventDefault(),te.stopPropagation();let De=ft(A.dateStr);if(De){let hr=new Date(De.year,De.monthIndex,De.day),ot=(hr.getDay()===0?7:hr.getDay())-1;hr.setDate(hr.getDate()-ot),dr(hr)}}else if(te.key==="End"){te.preventDefault(),te.stopPropagation();let De=ft(A.dateStr);if(De){let hr=new Date(De.year,De.monthIndex,De.day),ot=(hr.getDay()===0?7:hr.getDay())-1;hr.setDate(hr.getDate()+(6-ot)),dr(hr)}}else if(te.key==="PageUp"){te.preventDefault(),te.stopPropagation();let De=ft(A.dateStr);De&&dr(yn(De.year,De.monthIndex,De.day,-1))}else if(te.key==="PageDown"){te.preventDefault(),te.stopPropagation();let De=ft(A.dateStr);De&&dr(yn(De.year,De.monthIndex,De.day,1))}},"onKeyDown"),onMouseEnter:e(()=>{T&&q(A.dateStr)},"onMouseEnter")},A.day)}),Mt=`${H}\u5E74 ${S+1}\u6708`;try{Mt=new Intl.DateTimeFormat(xr,{year:"numeric",month:"long"}).format(new Date(H,S,1))}catch{Mt=je==="zh"||je==="ja"?`${H}\u5E74 ${S+1}\u6708`:`${H}-${String(S+1).padStart(2,"0")}`}return a.createElement("div",{ref:b,className:"dsham_dateRange",role:"group","aria-label":t.label},a.createElement("input",{className:"dsham_dateInputSrOnly",type:"date",tabIndex:-1,"aria-hidden":!0,value:t.from,"aria-label":t.fromLabel,"aria-invalid":t.invalid||void 0,onChange:e(A=>o("from",A.target.value),"onChange")}),a.createElement("input",{className:"dsham_dateInputSrOnly",type:"date",tabIndex:-1,"aria-hidden":!0,value:t.to,"aria-label":t.toLabel,"aria-invalid":t.invalid||void 0,onChange:e(A=>o("to",A.target.value),"onChange")}),a.createElement("div",{className:"dsham_dateTrigger"+(z?" is-open":""),role:"button",tabIndex:0,"aria-expanded":z,"aria-controls":z?"dsham-date-popover":void 0,onClick:e(()=>{z&&W(null),k(!z)},"onClick"),onKeyDown:e(A=>{(A.key==="Enter"||A.key===" ")&&(A.preventDefault(),z&&W(null),k(!z))},"onKeyDown")},Xa(a.createElement),a.createElement("span",{className:"dsham_dateText"+(n?"":" placeholder")},c),n?a.createElement("button",{type:"button",className:"dsham_dateClearBtn","aria-label":"clear",title:"clear",onClick:e(A=>{A.stopPropagation(),t.onClear(),W(null)},"onClick"),children:"\xD7"}):null,a.createElement("span",{className:"dsham_dateChevron"},wn(a.createElement,z))),z&&a.createElement("div",{id:"dsham-date-popover",className:"dsham_datePopover",role:"region","aria-label":t.label,onClick:e(A=>A.stopPropagation(),"onClick")},a.createElement("div",{className:"dsham_datePresets"},a.createElement("button",{type:"button",className:"dsham_datePresetBtn",onClick:e(()=>Ne("all"),"onClick")},t.t?t.t("discovery.allTime"):"\u5168\u90E8\u65F6\u95F4"),a.createElement("button",{type:"button",className:"dsham_datePresetBtn",onClick:e(()=>Ne("today"),"onClick")},t.t?t.t("discovery.today"):"\u4ECA\u5929"),a.createElement("button",{type:"button",className:"dsham_datePresetBtn",onClick:e(()=>Ne("7d"),"onClick")},t.t?t.t("discovery.last7Days"):"\u8FD1 7 \u5929"),a.createElement("button",{type:"button",className:"dsham_datePresetBtn",onClick:e(()=>Ne("30d"),"onClick")},t.t?t.t("discovery.last30Days"):"\u8FD1 30 \u5929"),a.createElement("button",{type:"button",className:"dsham_datePresetBtn",onClick:e(()=>Ne("90d"),"onClick")},t.t?t.t("discovery.last90Days"):"\u8FD1 90 \u5929")),a.createElement("div",{className:"dsham_dateCalendar"},a.createElement("div",{className:"dsham_dateCalHeader"},a.createElement("button",{type:"button",className:"dsham_dateNavBtn",onClick:jr,"aria-label":"prev month"},"\u2039"),a.createElement("span",{className:"dsham_dateMonthTitle"},Mt),a.createElement("button",{type:"button",className:"dsham_dateNavBtn",onClick:Lr,"aria-label":"next month"},"\u203A")),a.createElement("div",{className:"dsham_dateGrid"},Y.map((A,le)=>a.createElement("div",{key:le,className:"dsham_dateWeekday"},A))),a.createElement("div",{className:"dsham_dateGrid"},ks))))}e(Sn,"DateRange");function $t(t){return Ir.createElement("div",{className:t.className},Ir.createElement("button",{type:"button",className:"dsham_disclosure","aria-expanded":t.open,onClick:t.onToggle},wn(Ir.createElement,t.open),t.title),t.open?Ir.createElement("div",null,t.children):null)}e($t,"Disclosure");function wn(t,a){return t("svg",{className:"dsham_foldChevron"+(a?" is-open":""),viewBox:"0 0 16 16",width:12,height:12,fill:"none",stroke:"currentColor",strokeWidth:1.5,"aria-hidden":!0},t("path",{d:"M4 6l4 4 4-4",strokeLinecap:"round",strokeLinejoin:"round"}))}e(wn,"foldChevron");function us(t){let a=Ir.useRef(null);return Ir.useEffect(()=>{a.current&&(a.current.indeterminate=!!t.indeterminate&&!t.checked)},[t.indeterminate,t.checked]),Ir.createElement("input",{ref:a,className:"dsham_checkbox",type:"checkbox",checked:t.checked,disabled:t.disabled,"aria-label":t.label,onChange:e(o=>t.onChange({target:{checked:o.target.checked}}),"onChange")})}e(us,"SelectionCheckbox");var _t=e(t=>{if(typeof t!="string"||!t.length||t.length>1024)throw new TypeError("\u4F1A\u8BDD ID \u65E0\u6548");return t},"id"),kn=e((t,a=!1)=>{if(typeof t!="string"||t.length>200||a&&!t.trim())throw new TypeError("\u5173\u952E\u8BCD\u987B\u4E3A 1\uFF5E200 \u4E2A\u5B57\u7B26");return t.trim()},"queryText"),xn={parse(t){let a=ae(t);if(!a||!Array.isArray(a.sessionIds)||!a.sessionIds.length||a.sessionIds.length>20)throw new TypeError("\u6BCF\u6B21\u68C0\u7D22\u987B\u5305\u542B 1\uFF5E20 \u4E2A\u4F1A\u8BDD");return{sessionIds:[...new Set(a.sessionIds.map(_t))],query:kn(a.query,!0)}}},ti={parse(t){let a=ae(t);if(!a)throw new TypeError("\u9884\u89C8\u53C2\u6570\u65E0\u6548");return{sessionId:_t(a.sessionId),query:kn(a.query??"")}}},hs=e((t,a)=>{if(typeof t!="string"||t.length>a)throw new TypeError("\u8FD4\u56DE\u6587\u672C\u65E0\u6548");return t},"boundedString"),Cn=e(t=>{if(typeof t!="number"||!Number.isSafeInteger(t)||t<0)throw new TypeError("\u6D88\u606F\u5E8F\u53F7\u65E0\u6548");return t},"sequence"),vs={parse(t){let a=ae(t);if(!a||!Array.isArray(a.items)||!Array.isArray(a.failures)||a.items.length>20||a.failures.length>20)throw new TypeError("\u68C0\u7D22\u7ED3\u679C\u65E0\u6548");return{items:a.items.map(ae).map(o=>({sessionId:_t(o.sessionId),seq:Cn(o.seq),snippet:hs(o.snippet,400)})),failures:a.failures.map(ae).map(o=>({sessionId:_t(o.sessionId),message:hs(o.message,500)}))}}},si={parse(t){let a=ae(t);if(!a||!Array.isArray(a.messages)||a.messages.length>8||typeof a.hasEarlier!="boolean"||typeof a.hasLater!="boolean")throw new TypeError("\u9884\u89C8\u7ED3\u679C\u65E0\u6548");return{sessionId:_t(a.sessionId),hasEarlier:a.hasEarlier,hasLater:a.hasLater,messages:a.messages.map(ae).map(o=>{if(typeof o.role!="string"||!["user","assistant"].includes(o.role)||typeof o.truncated!="boolean")throw new TypeError("\u6D88\u606F\u89D2\u8272\u6216\u622A\u65AD\u72B6\u6001\u65E0\u6548");return{seq:Cn(o.seq),role:o.role,text:hs(o.text,2e3),truncated:o.truncated}})}}};async function yt(t,a=globalThis.navigator?.clipboard){if(typeof t!="string"||!t)throw Object.assign(new Error("\u6CA1\u6709\u53EF\u590D\u5236\u7684\u5185\u5BB9"),{code:"copy.empty"});if(!a?.writeText)throw Object.assign(new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u526A\u8D34\u677F\uFF0C\u8BF7\u5728 HTTPS \u6216\u672C\u673A\u5730\u5740\u4E2D\u6253\u5F00\u9875\u9762"),{code:"copy.unavailable"});try{await a.writeText(t)}catch{throw Object.assign(new Error("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u8BBF\u95EE\u526A\u8D34\u677F\u540E\u91CD\u8BD5"),{code:"copy.denied"})}}e(yt,"copySessionText");function An(){let t=e((o,n)=>({mode:"strict",typeSymbol:`@michengai/dsh-archive-manager/types#${o}`,create:e(()=>n,"create"),schema:n}),"codec");return[["searchSessionContent",xn,vs],["searchArchivedContent",xn,vs],["previewArchivedSession",ti,si]].map(([o,n,c])=>({id:`@michengai/dsh-archive-manager#workspaceRegistry/${o}`,service:"workspaceRegistry",namespace:"workspaceRegistry",method:o,invocation:{kind:"direct"},parameters:[{name:"input",wire:"input",source:"json",codec:t(o+"Input",n)}],result:t(o+"Result",c),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}}))}e(An,"discoveryInvocations");function En(t,a){let o=a?.trim().toLowerCase();if(!o)return null;let n=t.toLowerCase().indexOf(o);if(n<0)return null;let c=0,p=0,b;for(let z of t){let k=p+z.toLowerCase().length;if(b===void 0&&k>n&&(b=c),c+=z.length,k>=n+o.length)return{start:b??c,end:c};p=k}return null}e(En,"findTextRange");function Yt(t,a=!1){if(!/^\d{4}-\d{2}-\d{2}$/.test(t))return NaN;let[o,n,c]=t.split("-").map(Number),p=new Date(o,n-1,c);return p.getFullYear()!==o||p.getMonth()!==n-1||p.getDate()!==c?NaN:(a&&p.setDate(p.getDate()+1),p.getTime())}e(Yt,"dayBoundary");function ps(t,a){return(!t||Number.isFinite(Yt(t)))&&(!a||Number.isFinite(Yt(a)))&&(!t||!a||t<=a)}e(ps,"validUpdatedRange");function zn(t,a,o){if(!ps(a,o))return!1;if(!a&&!o)return!0;let n=typeof t=="number"?t:Date.parse(t??"");return Number.isFinite(n)&&(!a||n>=Yt(a))&&(!o||n<Yt(o,!0))}e(zn,"matchesUpdatedRange");async function Tn(t,a,o,{signal:n,onProgress:c}={}){let p=[],b=[],z=[...new Set(t)],k=e(()=>{if(n?.aborted)throw new Error("\u641C\u7D22\u5DF2\u53D6\u6D88")},"check");for(let B=0;B<z.length;B+=20){k();let H=vs.parse(await o({sessionIds:z.slice(B,B+20),query:a}));k(),p.push(...H.items),b.push(...H.failures),c?.({done:Math.min(B+20,z.length),total:z.length,items:[...p],failures:[...b]})}return k(),{items:p,failures:b}}e(Tn,"searchArchiveBatches");function Rn(t,a={}){let o=t.createElement;function n({text:f,query:S=""}){let I=En(f,S);return I?o(t.Fragment,null,f.slice(0,I.start),o("mark",null,f.slice(I.start,I.end)),f.slice(I.end)):f}e(n,"HighlightedText");function c(f,S,I,T){let W=JSON.stringify(f),O=JSON.stringify([W,S]),[q,ye]=t.useState(0),[Ge,Se]=t.useState({key:"",status:"idle",items:[],failures:[]});return t.useEffect(()=>{if(!I||!S.trim()||!T)return;let Ce=new AbortController;Se({key:O,status:"loading",items:[],failures:[],done:0,total:f.length});let xr=setTimeout(()=>{Tn(JSON.parse(W),S,T,{signal:Ce.signal,onProgress:e(ze=>{Ce.signal.aborted||Se({key:O,status:"loading",...ze})},"onProgress")}).then(ze=>{Ce.signal.aborted||Se({key:O,status:"ready",done:f.length,total:f.length,...ze})}).catch(ze=>{Ce.signal.aborted||Se(Y=>({...Y,key:O,status:"error",error:Ve(ze)}))})},350);return()=>{Ce.abort(),clearTimeout(xr)}},[W,S,I,T,q]),{...I&&S.trim()&&T?Ge.key===O?Ge:{key:O,status:"loading",items:[],failures:[],done:0,total:f.length}:{status:"idle",items:[],failures:[]},retry:e(()=>ye(Ce=>Ce+1),"retry")}}e(c,"useArchiveSearch");function p(f,S){let[I,T]=t.useState(null),[W,O]=t.useState({status:"idle"}),[q,ye]=t.useState(0),Ge=I,Se=I&&S.includes(I.session.id);return t.useEffect(()=>{I&&!Se&&T(null)},[I,Se]),t.useEffect(()=>{if(!Se||typeof window>"u")return;let je=e(Ce=>{Ce.key==="Escape"&&(Ce.preventDefault(),Ce.stopPropagation(),Ce.stopImmediatePropagation(),T(null))},"onKeyDown");return window.addEventListener("keydown",je,!0),()=>window.removeEventListener("keydown",je,!0)},[Se]),t.useEffect(()=>{if(!I||!Se||!f)return;let je=!0;return O({key:Ge,status:"loading"}),Promise.resolve().then(()=>f({sessionId:I.session.id,query:I.query})).then(Ce=>{je&&O({key:Ge,status:"ready",value:Ce})}).catch(Ce=>{je&&O({key:Ge,status:"error",error:Ve(Ce)})}),()=>{je=!1}},[Ge,Se,f,q]),{target:Se?I:null,...W.key===Ge?W:{status:"loading"},open:e((je,Ce="")=>T({session:je,query:Ce}),"open"),close:e(()=>T(null),"close"),retry:e(()=>ye(je=>je+1),"retry")}}e(p,"useArchivePreview");function b({title:f,failures:S,separator:I}){let[T,W]=t.useState(!1),O=o("ul",null,S.map(q=>o("li",{key:q.sessionId},q.sessionId,I,q.message)));return o($t,{title:f,open:T,onToggle:e(()=>W(q=>!q),"onToggle")},O)}e(b,"FailureDetails");function z(f,S){let I=a.Button??(T=>o("button",{type:"button",disabled:T.disabled,onClick:T.onClick},T.children));return o(I,{variant:"outline",size:"sm",...S},f)}e(z,"textButton");function k({t:f,from:S,to:I,onFrom:T,onTo:W,invalid:O,onClear:q}){return o("div",{className:"dsham_dateFilter"},o(Sn,{React:t,from:S,to:I,invalid:O,label:f("discovery.date"),fromLabel:f("discovery.from"),toLabel:f("discovery.to"),onFrom:T,onTo:W,onClear:q,t:f}),O?o("p",{className:"dsham_dateAlert",role:"alert"},f("discovery.invalidDate")):null)}e(k,"DiscoveryFilters");function B({state:f,t:S}){return f.status==="idle"?null:o("div",{className:"dsham_discoveryStatus",role:"status","aria-live":"polite"},o("p",null,S(f.status==="loading"?"discovery.searching":f.status==="error"?"discovery.searchError":"discovery.searched",{done:f.done??0,total:f.total??0})),f.status==="error"&&o("p",null,f.error),f.failures.length>0&&o(b,{title:S("discovery.failed",{n:f.failures.length}),failures:f.failures,separator:S("common.separator")}),(f.status==="error"||f.status==="ready"&&f.failures.length>0)&&z(S("discovery.retry"),{onClick:f.retry}))}e(B,"SearchStatus");function H({preview:f,t:S,MarkdownText:I}){let[T,W]=t.useState(!1);if(f.status==="loading")return o("p",{role:"status"},S("discovery.loading"));if(f.status==="error")return o("div",null,o("p",{role:"alert"},f.error),z(S("discovery.retry"),{onClick:f.retry}));let O=f.value;return O?o("div",{className:"dsham_previewMessages"},o("div",{className:"dsham_previewToolbar"},o("span",{title:S("discovery.previewHint")},S("discovery.readOnly")," \xB7 ",S("discovery.messageCount",{n:O.messages.length})),I&&o(a.SegmentedControl??"div",{id:"dsham-preview-mode",label:S("discovery.displayMode"),value:T?"raw":"formatted",options:[{value:"formatted",label:S("discovery.formatted")},{value:"raw",label:S("discovery.raw")}],onChange:e(q=>W(q==="raw"),"onChange")})),O.hasEarlier&&o("p",null,S("discovery.earlier")),!O.messages.length&&o("p",null,S("discovery.empty")),O.messages.map(q=>o("article",{key:q.seq,className:"dsham_previewMessage"},o("div",{className:"dsham_previewRole","data-role":q.role},o("span",{"aria-hidden":!0},S(q.role==="user"?"discovery.you":"discovery.ai")),o("strong",null,S("discovery."+q.role))),T||!I?o("pre",{className:"dsham_previewRaw"},o(n,{text:q.text,query:f.target?.query})):o(I,{text:q.text,streaming:!1,labels:{code:{copyLabel:S("discovery.copyCode"),copiedLabel:S("details.copied")},footnotes:S("discovery.footnotes")}}),q.truncated&&o("small",null,S("discovery.truncated")))),O.hasLater&&o("p",null,S("discovery.later"))):null}return e(H,"PreviewContent"),{HighlightedText:n,useArchiveSearch:c,useArchivePreview:p,DiscoveryFilters:k,SearchStatus:B,PreviewContent:H}}e(Rn,"createDiscoveryTools");var In=[".dsham_dateFilter{display:flex;align-items:center;gap:8px;min-width:0;position:relative}",".dsham_dateAlert{position:absolute;top:calc(100% + 4px);right:0;margin:0;width:max-content;max-width:240px;padding:4px 8px;background:var(--dsw-alias-bg-layer-2);border:0.5px solid var(--dsw-alias-state-error-primary);border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,0.25);z-index:1100;font-size:12px;line-height:16px;color:var(--dsw-alias-state-error-primary);pointer-events:none}",".dsham_dateRange{position:relative;display:inline-flex;align-items:center;flex:1 1 auto;min-width:0;box-sizing:border-box}",".dsham_dateTrigger{display:inline-flex;align-items:center;gap:6px;width:100%;height:32px;padding:0 10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;cursor:pointer;box-sizing:border-box;transition:all .15s ease}",".dsham_dateTrigger:hover{border-color:var(--dsw-alias-border-l3)}",".dsham_dateTrigger.is-open{border-color:var(--dsw-alias-state-business-primary);box-shadow:0 0 0 1px var(--dsw-alias-state-business-primary)}",".dsham_dateIcon{flex:none;color:var(--dsw-alias-label-tertiary);display:flex;align-items:center}",".dsham_dateText{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;color:var(--dsw-alias-label-primary)}",".dsham_dateText.placeholder{color:var(--dsw-alias-label-primary)}",".dsham_dateClearBtn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);border-radius:50%;cursor:pointer;font-size:13px;line-height:1}",".dsham_dateClearBtn:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}",".dsham_dateChevron{flex:none;color:var(--dsw-alias-label-tertiary);display:flex;align-items:center}",".dsham_dateInputSrOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}",".dsham_datePopover{position:absolute;top:calc(100% + 4px);right:0;left:auto;z-index:1000;display:flex;gap:10px;padding:10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,10px);background:var(--dsw-alias-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,0.12),0 2px 6px rgba(0,0,0,0.06);box-sizing:border-box}",".dsham_datePresets{width:84px;border-right:0.5px solid var(--dsw-alias-border-l2);padding-right:8px;display:flex;flex-direction:column;gap:3px;flex:none}",".dsham_datePresetBtn{border:0;background:transparent;padding:5px 6px;text-align:left;font:inherit;font-size:12px;color:var(--dsw-alias-label-secondary);border-radius:var(--dsw-radius-sm,6px);cursor:pointer;transition:all .15s ease;white-space:nowrap}",".dsham_datePresetBtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}",".dsham_dateCalendar{width:224px;display:flex;flex-direction:column;gap:6px;flex:none}",".dsham_dateCalHeader{display:flex;justify-content:space-between;align-items:center;padding:0 2px}",".dsham_dateMonthTitle{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}",".dsham_dateNavBtn{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border:0;border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:14px;line-height:1}",".dsham_dateNavBtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}",".dsham_dateGrid{display:grid;grid-template-columns:repeat(7,1fr);row-gap:2px}",".dsham_dateWeekday{font-size:11px;color:var(--dsw-alias-label-tertiary);text-align:center;padding:3px 0;font-weight:500}",".dsham_dateDay{position:relative;height:26px;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--dsw-alias-label-primary);cursor:pointer;border-radius:0}",".dsham_dateDay.is-outside{color:var(--dsw-alias-label-quaternary)}",".dsham_dateDay:not(.is-outside):hover{background:var(--dsw-alias-interactive-bg-hover);border-radius:4px}",".dsham_dateDay.is-start{background:var(--dsw-alias-state-business-primary)!important;color:#fff!important;border-top-left-radius:6px;border-bottom-left-radius:6px}",".dsham_dateDay.is-end{background:var(--dsw-alias-state-business-primary)!important;color:#fff!important;border-top-right-radius:6px;border-bottom-right-radius:6px}",".dsham_dateDay.is-start.is-end{border-radius:6px!important}",".dsham_dateDay.is-in-range{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-state-business-primary)}",".dsham_dateDay.is-today::after{content:'';position:absolute;bottom:2px;width:3px;height:3px;border-radius:50%;background:var(--dsw-alias-state-business-primary)}",".dsham_dateDay.is-start.is-today::after,.dsham_dateDay.is-end.is-today::after{background:#fff}",".dsham_discoveryStatus{font-size:12px;margin-bottom:12px;overflow-wrap:anywhere}",".dsham_settingsSnippet{display:block;width:100%;padding:0;margin:4px 0 0;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}",".dsham_previewMessages{max-height:65vh;overflow:auto;overflow-wrap:anywhere;padding-right:8px}",".dsham_previewToolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;color:var(--dsw-alias-label-secondary);font-size:12px}",".dsham_previewRole{display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:13px}",".dsham_previewRole>span{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;background:var(--dsw-alias-bg-layer-3);font-size:11px}",".dsham_previewRole[data-role=user]>span{color:var(--dsw-alias-state-business-primary)}",".dsham_previewRaw{white-space:pre-wrap;font:13px/1.8 ui-monospace,monospace;overflow-wrap:anywhere}",".dsham_previewMessage pre:not(.dsham_previewRaw){white-space:pre;overflow-x:auto;max-width:100%}",".dsham_previewMessage table{display:block;max-width:100%;overflow-x:auto}",".dsham_previewMessage img{max-width:100%}","@media(max-width:520px){.dsham_previewToolbar{align-items:flex-start;flex-wrap:wrap}}",".dsham_previewMessage{padding:18px 0;border-bottom:1px solid var(--dsw-alias-border-l2)}",".dsham_previewMessage p{font-size:14px;line-height:1.8}",".dsham_previewHint,.dsham_previewMessage small{color:var(--dsw-alias-label-secondary);font-size:12px}",".dsham_settings mark,.dsham_previewMessages mark{background:var(--dsw-alias-state-warn-tertiary);color:inherit;border-radius:2px}",".dsham_settingsSnippet:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}"].join(""),jn={"common.separator":"\uFF1A","copy.empty":"\u6CA1\u6709\u53EF\u590D\u5236\u7684\u5185\u5BB9","copy.unavailable":"\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u526A\u8D34\u677F\uFF0C\u8BF7\u5728 HTTPS \u6216\u672C\u673A\u5730\u5740\u4E2D\u6253\u5F00\u9875\u9762","copy.denied":"\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u5141\u8BB8\u6D4F\u89C8\u5668\u8BBF\u95EE\u526A\u8D34\u677F\u540E\u91CD\u8BD5","discovery.you":"\u4F60","discovery.ai":"AI","discovery.readOnly":"\u53EA\u8BFB\u9884\u89C8","discovery.messageCount":"\u672C\u6B21\u663E\u793A {n} \u6761\u6D88\u606F","discovery.displayMode":"\u663E\u793A\u65B9\u5F0F","discovery.formatted":"\u6392\u7248","discovery.raw":"\u539F\u6587\u4E0E\u9AD8\u4EAE","discovery.copyCode":"\u590D\u5236\u4EE3\u7801","discovery.footnotes":"\u6CE8\u91CA","details.copyId":"\u590D\u5236\u4F1A\u8BDD ID","details.copied":"\u5DF2\u590D\u5236","discovery.date":"\u65E5\u671F","discovery.timeRange":"\u65F6\u95F4\u8303\u56F4","discovery.allTime":"\u5168\u90E8\u65F6\u95F4","discovery.today":"\u4ECA\u5929","discovery.last7Days":"\u8FD1 7 \u5929","discovery.last30Days":"\u8FD1 30 \u5929","discovery.last90Days":"\u8FD1 90 \u5929","discovery.customRange":"\u81EA\u5B9A\u4E49\u2026","discovery.dateActive":"\u65E5\u671F\xB7\u5DF2\u9009","discovery.clearDate":"\u6E05\u9664\u65E5\u671F","discovery.active":"\u5DF2\u542F\u7528","discovery.scope":"\u67E5\u627E\u8303\u56F4","discovery.titleOnly":"\u4EC5\u6807\u9898","discovery.titleAndContent":"\u6807\u9898\u4E0E\u6B63\u6587","discovery.from":"\u66F4\u65B0\u65F6\u95F4\u4ECE","discovery.to":"\u81F3","discovery.clear":"\u6E05\u9664\u6761\u4EF6","discovery.invalidDate":"\u5F00\u59CB\u65E5\u671F\u4E0D\u80FD\u665A\u4E8E\u7ED3\u675F\u65E5\u671F\uFF0C\u8BF7\u68C0\u67E5\u65E5\u671F\u8303\u56F4\u3002","discovery.searching":"\u6B63\u5728\u68C0\u7D22\u6B63\u6587\uFF1A{done} / {total}","discovery.searched":"\u6B63\u6587\u68C0\u7D22\u5B8C\u6210\uFF1A{done} / {total}","discovery.searchError":"\u6B63\u6587\u68C0\u7D22\u672A\u5B8C\u6210\uFF0C\u5F53\u524D\u7ED3\u679C\u53EF\u80FD\u4E0D\u5B8C\u6574\u3002","discovery.failed":"{n} \u6761\u4F1A\u8BDD\u8BFB\u53D6\u5931\u8D25","discovery.retry":"\u91CD\u8BD5","discovery.preview":"\u5FEB\u901F\u9884\u89C8","discovery.loading":"\u6B63\u5728\u8BFB\u53D6\u4F1A\u8BDD\u2026","discovery.previewHint":"\u53EA\u8BFB\u9884\u89C8\u539F\u59CB\u5BF9\u8BDD\u6587\u672C\uFF0C\u4E0D\u6062\u590D\u4F1A\u8BDD\uFF1B\u4E0D\u542B\u5DE5\u5177\u8F93\u51FA\u3001\u9644\u4EF6\u3001\u63A8\u7406\u548C\u7CFB\u7EDF\u5185\u5BB9\u3002","discovery.earlier":"\u524D\u9762\u8FD8\u6709\u6D88\u606F\uFF0C\u53EF\u6253\u5F00\u5B8C\u6574\u4F1A\u8BDD\u67E5\u770B\u3002","discovery.later":"\u540E\u9762\u8FD8\u6709\u6D88\u606F\uFF0C\u53EF\u6253\u5F00\u5B8C\u6574\u4F1A\u8BDD\u67E5\u770B\u3002","discovery.empty":"\u6CA1\u6709\u53EF\u9884\u89C8\u7684\u7528\u6237\u6216\u52A9\u624B\u6587\u672C\u3002","discovery.truncated":"\u672C\u6761\u4EC5\u663E\u793A\u90E8\u5206\u5185\u5BB9\u3002","discovery.user":"\u7528\u6237","discovery.assistant":"\u52A9\u624B","discovery.openFull":"\u6253\u5F00\u5B8C\u6574\u4F1A\u8BDD","discovery.searchPlaceholder":"\u641C\u7D22\u6807\u9898\u6216\u6B63\u6587"},_n={"common.separator":": ","copy.empty":"Nothing to copy","copy.unavailable":"Clipboard unavailable. Open the page over HTTPS or localhost.","copy.denied":"Copy failed. Allow clipboard access and retry.","discovery.you":"You","discovery.ai":"AI","discovery.readOnly":"Read-only preview","discovery.messageCount":"Showing {n} messages","discovery.displayMode":"Display mode","discovery.formatted":"Formatted","discovery.raw":"Source and highlights","discovery.copyCode":"Copy code","discovery.footnotes":"Footnotes","details.copyId":"Copy session ID","details.copied":"Copied","discovery.date":"Date","discovery.timeRange":"Time range","discovery.allTime":"All time","discovery.today":"Today","discovery.last7Days":"Past 7 days","discovery.last30Days":"Past 30 days","discovery.last90Days":"Past 90 days","discovery.customRange":"Custom\u2026","discovery.dateActive":"Date \xB7 Set","discovery.clearDate":"Clear dates","discovery.active":"Active","discovery.scope":"Search in","discovery.titleOnly":"Titles","discovery.titleAndContent":"Titles and content","discovery.from":"Updated from","discovery.to":"To","discovery.clear":"Clear filters","discovery.invalidDate":"Check the date range: the start must not be after the end.","discovery.searching":"Searching content: {done} / {total}","discovery.searched":"Content search complete: {done} / {total}","discovery.searchError":"Content search is incomplete; results may be missing.","discovery.failed":"Could not read {n} conversations","discovery.retry":"Retry","discovery.preview":"Quick preview","discovery.loading":"Reading conversation\u2026","discovery.previewHint":"Read-only original conversation text; keeps the conversation archived. Excludes tools, attachments, reasoning and system content.","discovery.earlier":"More messages before this preview. Open the full conversation to read them.","discovery.later":"More messages after this preview. Open the full conversation to read them.","discovery.empty":"No user or assistant text to preview.","discovery.truncated":"Only part of this message is shown.","discovery.user":"User","discovery.assistant":"Assistant","discovery.openFull":"Open full conversation","discovery.searchPlaceholder":"Search titles or content"},Fn={"common.separator":": ","copy.empty":"\u041D\u0435\u0447\u0435\u0433\u043E \u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C","copy.unavailable":"\u0411\u0443\u0444\u0435\u0440 \u043E\u0431\u043C\u0435\u043D\u0430 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443 \u043F\u043E HTTPS \u0438\u043B\u0438 localhost.","copy.denied":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C. \u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u0435 \u0434\u043E\u0441\u0442\u0443\u043F \u043A \u0431\u0443\u0444\u0435\u0440\u0443 \u043E\u0431\u043C\u0435\u043D\u0430 \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.","discovery.you":"\u0412\u044B","discovery.ai":"\u0418\u0418","discovery.readOnly":"\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u043B\u044F \u0447\u0442\u0435\u043D\u0438\u044F","discovery.messageCount":"\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u043E \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439: {n}","discovery.displayMode":"\u0420\u0435\u0436\u0438\u043C \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F","discovery.formatted":"\u0424\u043E\u0440\u043C\u0430\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043E","discovery.raw":"\u0418\u0441\u0445\u043E\u0434\u043D\u0438\u043A \u0438 \u043F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430","discovery.copyCode":"\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043A\u043E\u0434","discovery.footnotes":"\u0421\u043D\u043E\u0441\u043A\u0438","details.copyId":"\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C ID \u0441\u0435\u0441\u0441\u0438\u0438","details.copied":"\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E","discovery.date":"\u0414\u0430\u0442\u0430","discovery.timeRange":"\u041F\u0435\u0440\u0438\u043E\u0434","discovery.allTime":"\u0412\u0441\u0435 \u0432\u0440\u0435\u043C\u044F","discovery.today":"\u0421\u0435\u0433\u043E\u0434\u043D\u044F","discovery.last7Days":"\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 7 \u0434\u043D\u0435\u0439","discovery.last30Days":"\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 30 \u0434\u043D\u0435\u0439","discovery.last90Days":"\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0435 90 \u0434\u043D\u0435\u0439","discovery.customRange":"\u0421\u0432\u043E\u0439 \u043F\u0435\u0440\u0438\u043E\u0434\u2026","discovery.dateActive":"\u0414\u0430\u0442\u0430 \xB7 \u0412\u044B\u0431\u0440\u0430\u043D\u0430","discovery.clearDate":"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0434\u0430\u0442\u044B","discovery.active":"\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043E","discovery.scope":"\u0418\u0441\u043A\u0430\u0442\u044C \u0432","discovery.titleOnly":"\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u044F","discovery.titleAndContent":"\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u0438 \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0435","discovery.from":"\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u043E \u0441","discovery.to":"\u041F\u043E","discovery.clear":"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0444\u0438\u043B\u044C\u0442\u0440\u044B","discovery.invalidDate":"\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0434\u0438\u0430\u043F\u0430\u0437\u043E\u043D \u0434\u0430\u0442: \u043D\u0430\u0447\u0430\u043B\u043E \u043D\u0435 \u0434\u043E\u043B\u0436\u043D\u043E \u0431\u044B\u0442\u044C \u043F\u043E\u0437\u0436\u0435 \u043A\u043E\u043D\u0446\u0430.","discovery.searching":"\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u043C\u0443: {done} / {total}","discovery.searched":"\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u043C\u0443 \u0437\u0430\u0432\u0435\u0440\u0448\u0451\u043D: {done} / {total}","discovery.searchError":"\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u043C\u0443 \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u0439; \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u043D\u0435\u043F\u043E\u043B\u043D\u044B\u043C\u0438.","discovery.failed":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C {n} \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u043E\u0432","discovery.retry":"\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C","discovery.preview":"\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440","discovery.loading":"\u0427\u0442\u0435\u043D\u0438\u0435 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u0430\u2026","discovery.previewHint":"\u0422\u043E\u043B\u044C\u043A\u043E \u0447\u0442\u0435\u043D\u0438\u0435 \u0438\u0441\u0445\u043E\u0434\u043D\u043E\u0433\u043E \u0442\u0435\u043A\u0441\u0442\u0430 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440\u0430; \u0441\u0435\u0441\u0441\u0438\u044F \u043E\u0441\u0442\u0430\u0451\u0442\u0441\u044F \u0432 \u0430\u0440\u0445\u0438\u0432\u0435. \u0411\u0435\u0437 \u0432\u044B\u0432\u043E\u0434\u0430 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432, \u0432\u043B\u043E\u0436\u0435\u043D\u0438\u0439, \u0440\u0430\u0441\u0441\u0443\u0436\u0434\u0435\u043D\u0438\u0439 \u0438 \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u043E\u0433\u043E \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u0433\u043E.","discovery.earlier":"\u041F\u0435\u0440\u0435\u0434 \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u043E\u043C \u0435\u0441\u0442\u044C \u0435\u0449\u0451 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043F\u043E\u043B\u043D\u044B\u0439 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440, \u0447\u0442\u043E\u0431\u044B \u0438\u0445 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C.","discovery.later":"\u041F\u043E\u0441\u043B\u0435 \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430 \u0435\u0441\u0442\u044C \u0435\u0449\u0451 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F. \u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u043F\u043E\u043B\u043D\u044B\u0439 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440, \u0447\u0442\u043E\u0431\u044B \u0438\u0445 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u044C.","discovery.empty":"\u041D\u0435\u0442 \u0442\u0435\u043A\u0441\u0442\u0430 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u0438\u043B\u0438 \u0430\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442\u0430 \u0434\u043B\u044F \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430.","discovery.truncated":"\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u0430 \u0442\u043E\u043B\u044C\u043A\u043E \u0447\u0430\u0441\u0442\u044C \u044D\u0442\u043E\u0433\u043E \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F.","discovery.user":"\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C","discovery.assistant":"\u0410\u0441\u0441\u0438\u0441\u0442\u0435\u043D\u0442","discovery.openFull":"\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u043E\u043B\u043D\u044B\u0439 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440","discovery.searchPlaceholder":"\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F\u043C \u0438\u043B\u0438 \u0441\u043E\u0434\u0435\u0440\u0436\u0438\u043C\u043E\u043C\u0443"},Mn={"common.separator":"\uFF1A","copy.empty":"\u30B3\u30D4\u30FC\u3067\u304D\u308B\u5185\u5BB9\u304C\u3042\u308A\u307E\u305B\u3093","copy.unavailable":"\u73FE\u5728\u306E\u74B0\u5883\u3067\u306F\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u3092\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002HTTPS \u307E\u305F\u306F\u30ED\u30FC\u30AB\u30EB\u74B0\u5883\u3067\u958B\u3044\u3066\u304F\u3060\u3055\u3044","copy.denied":"\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30D6\u30E9\u30A6\u30B6\u306E\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u3092\u8A31\u53EF\u3057\u3066\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044","discovery.you":"\u3042\u306A\u305F","discovery.ai":"AI","discovery.readOnly":"\u8AAD\u307F\u53D6\u308A\u5C02\u7528\u30D7\u30EC\u30D3\u30E5\u30FC","discovery.messageCount":"\u4ECA\u56DE\u306F {n} \u4EF6\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u3092\u8868\u793A","discovery.displayMode":"\u8868\u793A\u5F62\u5F0F","discovery.formatted":"\u6574\u5F62\u8868\u793A","discovery.raw":"\u539F\u6587\u3068\u5F37\u8ABF\u8868\u793A","discovery.copyCode":"\u30B3\u30FC\u30C9\u3092\u30B3\u30D4\u30FC","discovery.footnotes":"\u811A\u6CE8","details.copyId":"\u30BB\u30C3\u30B7\u30E7\u30F3 ID \u3092\u30B3\u30D4\u30FC","details.copied":"\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F","discovery.date":"\u65E5\u4ED8","discovery.timeRange":"\u671F\u9593","discovery.allTime":"\u3059\u3079\u3066\u306E\u671F\u9593","discovery.today":"\u4ECA\u65E5","discovery.last7Days":"\u904E\u53BB 7 \u65E5\u9593","discovery.last30Days":"\u904E\u53BB 30 \u65E5\u9593","discovery.last90Days":"\u904E\u53BB 90 \u65E5\u9593","discovery.customRange":"\u30AB\u30B9\u30BF\u30E0\u671F\u9593\u2026","discovery.dateActive":"\u65E5\u4ED8\u30FB\u6307\u5B9A\u3042\u308A","discovery.clearDate":"\u65E5\u4ED8\u3092\u30AF\u30EA\u30A2","discovery.active":"\u6709\u52B9","discovery.scope":"\u691C\u7D22\u5BFE\u8C61","discovery.titleOnly":"\u30BF\u30A4\u30C8\u30EB\u306E\u307F","discovery.titleAndContent":"\u30BF\u30A4\u30C8\u30EB\u3068\u672C\u6587","discovery.from":"\u66F4\u65B0\u65E5\uFF08\u958B\u59CB\uFF09","discovery.to":"\u66F4\u65B0\u65E5\uFF08\u7D42\u4E86\uFF09","discovery.clear":"\u6761\u4EF6\u3092\u30AF\u30EA\u30A2","discovery.invalidDate":"\u958B\u59CB\u65E5\u306F\u7D42\u4E86\u65E5\u3088\u308A\u524D\u306E\u65E5\u4ED8\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002","discovery.searching":"\u672C\u6587\u3092\u691C\u7D22\u4E2D\uFF1A{done} / {total}","discovery.searched":"\u672C\u6587\u306E\u691C\u7D22\u5B8C\u4E86\uFF1A{done} / {total}","discovery.searchError":"\u672C\u6587\u306E\u691C\u7D22\u304C\u672A\u5B8C\u4E86\u3067\u3059\u3002\u7D50\u679C\u306E\u4E00\u90E8\u304C\u8868\u793A\u3055\u308C\u3066\u3044\u306A\u3044\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\u3002","discovery.failed":"{n} \u4EF6\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F","discovery.retry":"\u518D\u8A66\u884C","discovery.preview":"\u30AF\u30A4\u30C3\u30AF\u30D7\u30EC\u30D3\u30E5\u30FC","discovery.loading":"\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026","discovery.previewHint":"\u5143\u306E\u4F1A\u8A71\u30C6\u30AD\u30B9\u30C8\u3092\u8AAD\u307F\u53D6\u308A\u5C02\u7528\u3067\u30D7\u30EC\u30D3\u30E5\u30FC\u3057\u307E\u3059\uFF08\u5FA9\u5143\u306F\u884C\u308F\u308C\u307E\u305B\u3093\uFF09\u3002\u30C4\u30FC\u30EB\u51FA\u529B\u3001\u6DFB\u4ED8\u30D5\u30A1\u30A4\u30EB\u3001\u63A8\u8AD6\u3001\u30B7\u30B9\u30C6\u30E0\u5185\u5BB9\u306F\u542B\u307E\u308C\u307E\u305B\u3093\u3002","discovery.earlier":"\u3053\u308C\u4EE5\u524D\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u304C\u3042\u308A\u307E\u3059\u3002\u5168\u5185\u5BB9\u3092\u78BA\u8A8D\u3059\u308B\u306B\u306F\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002","discovery.later":"\u3053\u308C\u4EE5\u964D\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u304C\u3042\u308A\u307E\u3059\u3002\u5168\u5185\u5BB9\u3092\u78BA\u8A8D\u3059\u308B\u306B\u306F\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002","discovery.empty":"\u30D7\u30EC\u30D3\u30E5\u30FC\u3067\u304D\u308B\u30E6\u30FC\u30B6\u30FC\u307E\u305F\u306F\u30A2\u30B7\u30B9\u30BF\u30F3\u30C8\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u304C\u3042\u308A\u307E\u305B\u3093\u3002","discovery.truncated":"\u4E00\u90E8\u306E\u307F\u8868\u793A\u3055\u308C\u3066\u3044\u307E\u3059\u3002","discovery.user":"\u30E6\u30FC\u30B6\u30FC","discovery.assistant":"\u30A2\u30B7\u30B9\u30BF\u30F3\u30C8","discovery.openFull":"\u30BB\u30C3\u30B7\u30E7\u30F3\u5168\u4F53\u3092\u958B\u304F","discovery.searchPlaceholder":"\u30BF\u30A4\u30C8\u30EB\u307E\u305F\u306F\u672C\u6587\u3092\u691C\u7D22"},Dn={"common.separator":": ","copy.empty":"No hay nada para copiar","copy.unavailable":"Portapapeles no disponible. Abra la p\xE1gina a trav\xE9s de HTTPS o localhost.","copy.denied":"Error al copiar. Permita el acceso al portapapeles y reintente.","discovery.you":"T\xFA","discovery.ai":"IA","discovery.readOnly":"Vista previa de solo lectura","discovery.messageCount":"Mostrando {n} mensajes","discovery.displayMode":"Modo de visualizaci\xF3n","discovery.formatted":"Con formato","discovery.raw":"Texto original y resaltados","discovery.copyCode":"Copiar c\xF3digo","discovery.footnotes":"Notas al pie","details.copyId":"Copiar ID de sesi\xF3n","details.copied":"Copiado","discovery.date":"Fecha","discovery.timeRange":"Rango de fechas","discovery.allTime":"Todo el tiempo","discovery.today":"Hoy","discovery.last7Days":"\xDAltimos 7 d\xEDas","discovery.last30Days":"\xDAltimos 30 d\xEDas","discovery.last90Days":"\xDAltimos 90 d\xEDas","discovery.customRange":"Personalizado\u2026","discovery.dateActive":"Fecha \xB7 Establecida","discovery.clearDate":"Borrar fechas","discovery.active":"Activo","discovery.scope":"Buscar en","discovery.titleOnly":"Solo t\xEDtulos","discovery.titleAndContent":"T\xEDtulos y contenido","discovery.from":"Actualizado desde","discovery.to":"Hasta","discovery.clear":"Borrar filtros","discovery.invalidDate":"Verifique el rango de fechas: el inicio no puede ser posterior al final.","discovery.searching":"Buscando contenido: {done} / {total}","discovery.searched":"B\xFAsqueda de contenido completada: {done} / {total}","discovery.searchError":"La b\xFAsqueda de contenido est\xE1 incompleta; pueden faltar resultados.","discovery.failed":"No se pudieron leer {n} conversaciones","discovery.retry":"Reintentar","discovery.preview":"Vista previa r\xE1pida","discovery.loading":"Leyendo conversaci\xF3n\u2026","discovery.previewHint":"Texto original en modo solo lectura; mantiene la conversaci\xF3n archivada. Excluye herramientas, adjuntos, razonamiento y mensajes de sistema.","discovery.earlier":"Hay m\xE1s mensajes antes de esta vista previa. Abra la conversaci\xF3n completa para verlos.","discovery.later":"Hay m\xE1s mensajes despu\xE9s de esta vista previa. Abra la conversaci\xF3n completa para verlos.","discovery.empty":"No hay texto de usuario o asistente para previsualizar.","discovery.truncated":"Solo se muestra parte de este mensaje.","discovery.user":"Usuario","discovery.assistant":"Asistente","discovery.openFull":"Abrir conversaci\xF3n completa","discovery.searchPlaceholder":"Buscar t\xEDtulos o contenido"},Pn={"common.separator":" : ","copy.empty":"Rien \xE0 copier","copy.unavailable":"Presse-papiers non disponible. Ouvrez la page via HTTPS ou localhost.","copy.denied":"\xC9chec de la copie. Autorisez l'acc\xE8s au presse-papiers et r\xE9essayez.","discovery.you":"Vous","discovery.ai":"IA","discovery.readOnly":"Aper\xE7u en lecture seule","discovery.messageCount":"Affichage de {n} messages","discovery.displayMode":"Mode d'affichage","discovery.formatted":"Mis en forme","discovery.raw":"Source et surlignages","discovery.copyCode":"Copier le code","discovery.footnotes":"Notes de bas de page","details.copyId":"Copier l'ID de session","details.copied":"Copi\xE9","discovery.date":"Date","discovery.timeRange":"Plage de dates","discovery.allTime":"Tout l'historique","discovery.today":"Aujourd'hui","discovery.last7Days":"7 derniers jours","discovery.last30Days":"30 derniers jours","discovery.last90Days":"90 derniers jours","discovery.customRange":"Personnalis\xE9\u2026","discovery.dateActive":"Date \xB7 D\xE9finie","discovery.clearDate":"Effacer les dates","discovery.active":"Actif","discovery.scope":"Rechercher dans","discovery.titleOnly":"Titres uniquement","discovery.titleAndContent":"Titres et contenu","discovery.from":"Mis \xE0 jour du","discovery.to":"Au","discovery.clear":"Effacer les filtres","discovery.invalidDate":"V\xE9rifiez la plage de dates : le d\xE9but ne peut pas \xEAtre post\xE9rieur \xE0 la fin.","discovery.searching":"Recherche dans le contenu : {done} / {total}","discovery.searched":"Recherche termin\xE9e : {done} / {total}","discovery.searchError":"La recherche est incompl\xE8te ; des r\xE9sultats peuvent manquer.","discovery.failed":"Impossible de lire {n} conversations","discovery.retry":"R\xE9essayer","discovery.preview":"Aper\xE7u rapide","discovery.loading":"Lecture de la conversation\u2026","discovery.previewHint":"Aper\xE7u en lecture seule du texte original ; garde la conversation archiv\xE9e. Exclut outils, pi\xE8ces jointes, raisonnement et syst\xE8me.","discovery.earlier":"D'autres messages pr\xE9c\xE8dent cet aper\xE7u. Ouvrez la conversation compl\xE8te pour les lire.","discovery.later":"D'autres messages suivent cet aper\xE7u. Ouvrez la conversation compl\xE8te pour les lire.","discovery.empty":"Aucun message d'utilisateur ou d'assistant \xE0 pr\xE9visualiser.","discovery.truncated":"Seule une partie de ce message est affich\xE9e.","discovery.user":"Utilisateur","discovery.assistant":"Assistant","discovery.openFull":"Ouvrir la conversation compl\xE8te","discovery.searchPlaceholder":"Rechercher des titres ou du contenu"},Nn={"common.separator":": ","copy.empty":"Nichts zu kopieren","copy.unavailable":"Zwischenablage nicht verf\xFCgbar. \xD6ffnen Sie die Seite \xFCber HTTPS oder localhost.","copy.denied":"Kopieren fehlgeschlagen. Zugriff auf die Zwischenablage erlauben und wiederholen.","discovery.you":"Du","discovery.ai":"KI","discovery.readOnly":"Schreibgesch\xFCtzte Vorschau","discovery.messageCount":"{n} Nachrichten angezeigt","discovery.displayMode":"Anzeigemodus","discovery.formatted":"Formatiert","discovery.raw":"Quelltext und Hervorhebungen","discovery.copyCode":"Code kopieren","discovery.footnotes":"Fu\xDFnoten","details.copyId":"Sitzungs-ID kopieren","details.copied":"Kopiert","discovery.date":"Datum","discovery.timeRange":"Zeitbereich","discovery.allTime":"Gesamter Zeitraum","discovery.today":"Heute","discovery.last7Days":"Letzte 7 Tage","discovery.last30Days":"Letzte 30 Tage","discovery.last90Days":"Letzte 90 Tage","discovery.customRange":"Benutzerdefiniert\u2026","discovery.dateActive":"Datum \xB7 Festgelegt","discovery.clearDate":"Datumsangaben l\xF6schen","discovery.active":"Aktiv","discovery.scope":"Suchen in","discovery.titleOnly":"Nur Titel","discovery.titleAndContent":"Titel und Inhalt","discovery.from":"Aktualisiert von","discovery.to":"Bis","discovery.clear":"Filter l\xF6schen","discovery.invalidDate":"Datumsbereich pr\xFCfen: Das Startdatum darf nicht nach dem Enddatum liegen.","discovery.searching":"Inhalt wird durchsucht: {done} / {total}","discovery.searched":"Inhaltssuche abgeschlossen: {done} / {total}","discovery.searchError":"Inhaltssuche unvollst\xE4ndig; m\xF6glicherweise fehlen Ergebnisse.","discovery.failed":"{n} Unterhaltungen konnten nicht gelesen werden","discovery.retry":"Wiederholen","discovery.preview":"Schnellvorschau","discovery.loading":"Unterhaltung wird gelesen\u2026","discovery.previewHint":"Schreibgesch\xFCtzte Vorschau des Originaltextes; bel\xE4sst die Unterhaltung im Archiv. Werkzeuge, Anh\xE4nge, Denkprozesse und Systeminhalte sind ausgeschlossen.","discovery.earlier":"Vor dieser Vorschau gibt es weitere Nachrichten. \xD6ffnen Sie die vollst\xE4ndige Unterhaltung, um sie zu lesen.","discovery.later":"Nach dieser Vorschau gibt es weitere Nachrichten. \xD6ffnen Sie die vollst\xE4ndige Unterhaltung, um sie zu lesen.","discovery.empty":"Kein Text von Benutzer oder Assistent f\xFCr eine Vorschau vorhanden.","discovery.truncated":"Nur ein Teil dieser Nachricht wird angezeigt.","discovery.user":"Benutzer","discovery.assistant":"Assistent","discovery.openFull":"Vollst\xE4ndige Unterhaltung \xF6ffnen","discovery.searchPlaceholder":"Titel oder Inhalt suchen"},Ln={"common.separator":": ","copy.empty":"Nada para copiar","copy.unavailable":"\xC1rea de transfer\xEAncia indispon\xEDvel. Abra a p\xE1gina via HTTPS ou localhost.","copy.denied":"Falha ao copiar. Permita o acesso \xE0 \xE1rea de transfer\xEAncia e tente novamente.","discovery.you":"Voc\xEA","discovery.ai":"IA","discovery.readOnly":"Pr\xE9via somente leitura","discovery.messageCount":"Exibindo {n} mensagens","discovery.displayMode":"Modo de exibi\xE7\xE3o","discovery.formatted":"Formatado","discovery.raw":"Texto original e destaques","discovery.copyCode":"Copiar c\xF3digo","discovery.footnotes":"Notas de rodap\xE9","details.copyId":"Copiar ID da sess\xE3o","details.copied":"Copiado","discovery.date":"Data","discovery.timeRange":"Intervalo de datas","discovery.allTime":"Todo o per\xEDodo","discovery.today":"Hoje","discovery.last7Days":"\xDAltimos 7 dias","discovery.last30Days":"\xDAltimos 30 dias","discovery.last90Days":"\xDAltimos 90 dias","discovery.customRange":"Personalizado\u2026","discovery.dateActive":"Data \xB7 Definida","discovery.clearDate":"Limpar datas","discovery.active":"Ativo","discovery.scope":"Pesquisar em","discovery.titleOnly":"Apenas t\xEDtulos","discovery.titleAndContent":"T\xEDtulos e conte\xFAdo","discovery.from":"Atualizado de","discovery.to":"At\xE9","discovery.clear":"Limpar filtros","discovery.invalidDate":"Verifique o intervalo de datas: o in\xEDcio n\xE3o pode ser posterior ao fim.","discovery.searching":"Pesquisando conte\xFAdo: {done} / {total}","discovery.searched":"Pesquisa de conte\xFAdo conclu\xEDda: {done} / {total}","discovery.searchError":"A pesquisa de conte\xFAdo est\xE1 incompleta; alguns resultados podem estar ausentes.","discovery.failed":"N\xE3o foi poss\xEDvel ler {n} conversas","discovery.retry":"Tentar novamente","discovery.preview":"Pr\xE9via r\xE1pida","discovery.loading":"Lendo conversa\u2026","discovery.previewHint":"Texto original em modo somente leitura; mant\xE9m a conversa arquivada. Exclui ferramentas, anexos, racioc\xEDnio e sistema.","discovery.earlier":"H\xE1 mais mensagens antes desta pr\xE9via. Abra a conversa completa para l\xEA-las.","discovery.later":"H\xE1 mais mensagens depois desta pr\xE9via. Abra a conversa completa para l\xEA-las.","discovery.empty":"Nenhum texto de usu\xE1rio ou assistente para pr\xE9via.","discovery.truncated":"Apenas parte desta mensagem \xE9 exibida.","discovery.user":"Usu\xE1rio","discovery.assistant":"Assistente","discovery.openFull":"Abrir conversa completa","discovery.searchPlaceholder":"Pesquisar t\xEDtulos ou conte\xFAdo"};var ni=["lookup","read","save","request"];var On=e(t=>{let a=ae(t);if(!a||typeof a.sessionId!="string"||!a.sessionId.length||a.sessionId.length>1024||typeof a.identity!="string"||!a.identity.length||a.identity.length>4096)throw new TypeError("invalid cache rebuild candidate");return{sessionId:a.sessionId,identity:a.identity}},"candidate"),ai={parse(t){let a=ae(t);if(!a||!Array.isArray(a.items)||!a.items.length||a.items.length>20)throw new TypeError("invalid cache rebuild batch (1\u201320 items required)");return{items:a.items.map(On)}}},ms={parse(t){let a=ae(t);if(!a||!Array.isArray(a.items)||a.count!==a.items.length)throw new TypeError("invalid cache diagnosis");return{count:a.items.length,items:a.items.map(On)}}},gs={parse(t){let a=ae(t);for(let n of["rebuiltSessionIds","skippedSessionIds"])if(!Array.isArray(a?.[n])||a[n].some(c=>typeof c!="string"))throw new TypeError("invalid cache rebuild result");let o=a.missingSourceSessionIds;if(o!==void 0&&(!Array.isArray(o)||new Set(o).size!==o.length||o.some(n=>typeof n!="string"||!a.skippedSessionIds.includes(n))))throw new TypeError("invalid missing cache sources");if(!Array.isArray(a.failures)||a.failures.some(n=>!n||typeof n.sessionId!="string"||typeof n.message!="string"||n.stage!==void 0&&!ni.includes(n.stage)))throw new TypeError("invalid cache rebuild failures");return a}};function Bn(){let t=e((a,o)=>({mode:"strict",typeSymbol:`@michengai/dsh-archive-manager/types#${a}`,create:e(()=>o,"create"),schema:o}),"codec");return[{method:"diagnoseSessionCaches",parameters:[],result:t("CacheDiagnosis",ms)},{method:"rebuildSessionCaches",parameters:[{name:"input",wire:"input",source:"json",codec:t("CacheRebuildInput",ai)}],result:t("CacheRebuildResult",gs)}].map(({method:a,...o})=>({id:`@michengai/dsh-archive-manager#workspaceRegistry/${a}`,service:"workspaceRegistry",namespace:"workspaceRegistry",method:a,invocation:{kind:"direct"},...o,sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}}))}e(Bn,"cacheRebuildInvocations");function Hn(t,a={}){let{maxLoadRetries:o=3,retryDelayMs:n=200}=a,c={diagnosis:{count:0,items:[]},busy:!1,progress:null,result:null,error:null,refreshError:null},p=!0,b=0,z=[],k,B=new Set,H=e(S=>{if(p){c={...c,...S};for(let I of B)I()}},"update"),f=e(async(S=o)=>{if(!p)return;k!==void 0&&(clearTimeout(k),k=void 0);let I=++b;try{let T=ms.parse(await t.diagnose());p&&I===b&&H({diagnosis:T,error:null})}catch(T){if(S>0&&p&&I===b){k=setTimeout(()=>{k=void 0,p&&I===b&&f(S-1)},n);return}p&&I===b&&H({error:Ve(T)})}},"load");return{snapshot:e(()=>c,"snapshot"),subscribe(S){return B.add(S),()=>{B.delete(S)}},load:f,async run(S=!1){if(!p||c.busy)return;++b,k!==void 0&&(clearTimeout(k),k=void 0);let I=S?[...z]:[...c.diagnosis.items],T={rebuiltSessionIds:[],skippedSessionIds:[],failures:[]};z=[],H({busy:!0,result:null,error:null,refreshError:null,progress:{done:0,total:I.length}});for(let[W,O]of I.entries()){if(!p)return;try{let q=gs.parse(await t.rebuild({items:[O]}));if(!p)return;T.rebuiltSessionIds.push(...q.rebuiltSessionIds),T.skippedSessionIds.push(...q.skippedSessionIds),T.failures.push(...q.failures),q.missingSourceSessionIds?.length&&(T.missingSourceSessionIds??=[]).push(...q.missingSourceSessionIds),q.failures.length&&z.push(O)}catch(q){if(!p)return;T.failures.push({sessionId:O.sessionId,stage:"request",message:Ve(q)}),z.push(O)}H({progress:{done:W+1,total:I.length}})}H({result:T});try{await t.refresh()}catch(W){H({refreshError:Ve(W)})}p&&(await f(),H({busy:!1,progress:null}))},dismiss(){p&&H({result:null,error:null,refreshError:null})},dispose(){p=!1,++b,k!==void 0&&(clearTimeout(k),k=void 0),B.clear()}}}e(Hn,"createCacheRebuildController");var Jr=class extends Error{static{e(this,"ArchiveNavigationError")}code;constructor(a){super(a),this.name="ArchiveNavigationError",this.code=a}};function qn(t,a){return t instanceof Jr?a(`archives.${t.code}`):Ve(t)}e(qn,"formatArchiveNavigationError");function ii(t,a){if(typeof t?.retainInfo!="function")return;let o=t.retainInfo(a),n=o&&typeof o=="object"&&"getSnapshot"in o&&typeof o.getSnapshot=="function"?o.getSnapshot():o;if(!n||typeof n!="object"||!("retainedBy"in n))return;let c=n.retainedBy;if(!(!c||typeof c!="object"||!("mainView"in c)||typeof c.mainView!="number"))return{retainedBy:{mainView:c.mainView}}}e(ii,"retainInfoSnapshot");function oi(t){let a=t?.byId;if(a!==void 0){for(let o of Object.values(a))if(o&&(o.retainedBy?.mainView??0)>0)return o.id}}e(oi,"mainViewSessionId");function Zt(t){return oi(t)}e(Zt,"currentSessionId");function ci(t,a,o){return a===void 0||a===""?!1:(t?.byId?.[a]?.retainedBy?.mainView??0)>0||(ii(o,a)?.retainedBy?.mainView??0)>0}e(ci,"sessionIsCurrent");async function Wn(t,a,o,n=()=>!0){if(o){if(typeof t.prepare=="function"&&await t.prepare(a),!n())return;await t.restore(a)}n()&&await t.open(a)}e(Wn,"openArchivedConversation");function Un(t,a,o,{onOpened:n=e(()=>{},"onOpened"),beginNavigation:c,warn:p=e((...b)=>console.warn(...b),"warn")}={}){let b,z=t?.clearArchivedCurrent,k=t&&Object.getOwnPropertyDescriptor(t,"clearArchivedCurrent"),B=e(S=>ci(a.list.getSnapshot(),S,a),"viewing"),H=e(function(...S){return b!==void 0&&B(b)&&o.list.getSnapshot().archivedSessionIds.includes(b)?!1:(b=void 0,z?.apply(this,S))},"wrapped"),f=e(()=>t&&Object.getOwnPropertyDescriptor(t,"clearArchivedCurrent")?.value===H,"ownsWrapper");if(t&&typeof z=="function")try{if(t.clearArchivedCurrent=H,!f())throw new Error("\u5BFC\u822A\u65B9\u6CD5\u672A\u63A5\u7EB3\u5F52\u6863\u9002\u914D")}catch(S){p("archive-manager: \u65E0\u6CD5\u9002\u914D\u5F52\u6863\u5BFC\u822A\uFF0C\u8BF7\u6062\u590D\u4F1A\u8BDD\u540E\u6253\u5F00\u3002",S)}return{open(S){b=S;try{if(typeof z=="function"&&!f()&&o.list.getSnapshot().archivedSessionIds.includes(S))throw p("archive-manager: \u5F52\u6863\u5BFC\u822A\u9002\u914D\u4E0D\u53EF\u7528\u6216\u5DF2\u88AB\u66FF\u6362\u3002"),new Jr("navigationUnavailable");if(c?.(),typeof t?.openSession!="function")throw p("archive-manager: \u5BBF\u4E3B\u672A\u63D0\u4F9B\u4F1A\u8BDD\u6253\u5F00\u63A5\u53E3\u3002"),new Jr("navigationUnavailable");if(t.openSession(S),!B(S))throw p("archive-manager: \u5BBF\u4E3B\u672A\u4FDD\u7559\u76EE\u6807\u4F1A\u8BDD\u3002",{cleanupAvailable:typeof z=="function"}),new Jr("sessionNotRetained");n()}catch(I){throw b=void 0,I}},dispose(){b=void 0,!(!t||Object.getOwnPropertyDescriptor(t,"clearArchivedCurrent")?.value!==H)&&(k?Object.defineProperty(t,"clearArchivedCurrent",k):delete t.clearArchivedCurrent,z?.call(t))}}}e(Un,"allowArchivedNavigation");var Ft=require("@deepseek-ai/dsh-client-ui-primitives");var ir=gn,li="@michengai/dsh-archive-manager",fs="archived-sessions",di=4,Vn="dsham-sidebar-entry-style",ui=`
.dsham_mainPanel{box-sizing:border-box;height:100%;min-height:0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;padding:28px clamp(24px,4vw,48px) 48px}
.dsham_mainPanel>*{width:100%;max-width:960px}
.dsham_bundle_row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:0.5px solid var(--dsw-alias-border-l2)}
.dsham_bundle_label_box{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;text-align:left}
.dsham_bundle_title{font-size:13px;font-weight:500;line-height:20px;color:var(--dsw-alias-label-primary)}
.dsham_bundle_desc{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
.dsham_bundle_error{font-size:12px;line-height:16px;color:var(--dsw-alias-state-error-primary,#ef4444);margin-top:2px}
`;function Gn(){if(typeof document>"u"||typeof document.getElementById!="function"||document.getElementById(Vn)!==null||typeof document.createElement!="function")return;let t=document.createElement("style");t.id=Vn,t.textContent=ui,(document.head??document.documentElement)?.appendChild?.(t)}e(Gn,"ensureSidebarEntryStyle");function hi(t){let a=t&&typeof t.size=="number"?t.size:16;return ir(Ft.IconArchiveOutlineMedium,{size:a})}e(hi,"ArchiveSidebarIcon");function ys(t){Gn();let{t:a,location:o,onLocationChange:n,errorMessage:c,enabled:p=!1,onToggle:b,disabled:z,sidebarFavoriteStarEnabled:k=!0,onToggleSidebarFavoriteStar:B,sidebarFavoriteStarDisabled:H,sidebarFavoriteStarMode:f,onSidebarFavoriteStarModeChange:S}=t,I=o??(p?"both":"settings"),T=f??(k===!1?"none":"all"),W=e(ye=>{(ye==="both"||ye==="sidebar"||ye==="settings")&&(typeof n=="function"?n(ye):typeof b=="function"&&b(ye!=="settings"))},"handleLocationChange"),O=e(ye=>{(ye==="all"||ye==="favorites"||ye==="none")&&(typeof S=="function"?S(ye):typeof B=="function"&&B(ye!=="none"))},"handleStarModeChange"),q=[ir("div",{key:"entry-location",className:"dsham_bundle_row"},ir("div",{className:"dsham_bundle_label_box"},ir("span",{className:"dsham_bundle_title"},a("entry.location.title")),ir("span",{className:"dsham_bundle_desc"},a("entry.location.desc")),c?ir("span",{className:"dsham_bundle_error",role:"alert"},c):null),ir(Ft.SegmentedControl,{id:"dsham-bundle-entry-location",value:I,onChange:W,label:a("entry.location.title"),disabled:z,options:[{value:"both",label:a("entry.location.both")},{value:"sidebar",label:a("entry.location.sidebar")},{value:"settings",label:a("entry.location.settings")}]}))];return(typeof S=="function"||typeof B=="function")&&q.push(ir("div",{key:"sidebar-favorite-star",className:"dsham_bundle_row"},ir("div",{className:"dsham_bundle_label_box"},ir("span",{className:"dsham_bundle_title"},a("sidebar.favoriteStar.title")),ir("span",{className:"dsham_bundle_desc"},a("sidebar.favoriteStar.desc"))),ir(Ft.SegmentedControl,{id:"dsham-bundle-favorite-star-mode",value:T,onChange:O,label:a("sidebar.favoriteStar.title"),disabled:H??z,options:[{value:"all",label:a("sidebar.favoriteStar.all")},{value:"favorites",label:a("sidebar.favoriteStar.favorites")},{value:"none",label:a("sidebar.favoriteStar.none")}]}))),ir(mn,null,q)}e(ys,"ArchiveBundleConfigCard");function bs(t){let[a,o]=gt(t.getLocation),n=e(()=>t.getSidebarFavoriteStarMode?t.getSidebarFavoriteStarMode():t.getSidebarFavoriteStarEnabled?t.getSidebarFavoriteStarEnabled()?"all":"none":"all","resolveInitialStarMode"),[c,p]=gt(n),[b,z]=gt(null),[k,B]=gt(!1),[H,f]=gt(!1);fn(()=>{let T=e(()=>{o(t.getLocation()),z(null),t.getSidebarFavoriteStarMode?p(t.getSidebarFavoriteStarMode()):t.getSidebarFavoriteStarEnabled&&p(t.getSidebarFavoriteStarEnabled()?"all":"none")},"syncState");return T(),t.subscribe(T)},[t]);let S=e(T=>{B(!0),z(null),o(T),t.setLocation(T).catch(W=>{console.error("archive-manager: setLocation failed:",W),o(t.getLocation()),z(t.t("entry.location.saveFailed")||"\u4FDD\u5B58\u5165\u53E3\u8BBE\u7F6E\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u91CD\u542F\u5BBF\u4E3B\u8FDB\u7A0B")}).finally(()=>{B(!1)})},"onLocationChange"),I=t.setSidebarFavoriteStarMode||t.setSidebarFavoriteStar?T=>{f(!0),p(T),(t.setSidebarFavoriteStarMode?t.setSidebarFavoriteStarMode(T):t.setSidebarFavoriteStar(T!=="none")).catch(()=>{p(n())}).finally(()=>{f(!1)})}:void 0;return ir(ys,{t:t.t,location:a,errorMessage:b,disabled:k,onLocationChange:S,sidebarFavoriteStarMode:c,sidebarFavoriteStarEnabled:c!=="none",sidebarFavoriteStarDisabled:H,onSidebarFavoriteStarModeChange:I,onToggleSidebarFavoriteStar:I?T=>I(T?"all":"none"):void 0})}e(bs,"ArchiveBundleConfigCardWrapper");function Ss(t,a){if(Gn(),!t.locale)return{getLocation:e(()=>"settings","getLocation"),setLocation:e(async()=>"settings","setLocation"),isSettingsSectionEnabled:e(()=>!0,"isSettingsSectionEnabled"),isEnabled:e(()=>!1,"isEnabled"),isSupported:e(()=>!1,"isSupported"),setEnabled:e(async()=>!1,"setEnabled"),isSidebarFavoriteStarEnabled:e(()=>!0,"isSidebarFavoriteStarEnabled"),setSidebarFavoriteStar:e(async()=>!1,"setSidebarFavoriteStar"),getSidebarFavoriteStarMode:e(()=>"all","getSidebarFavoriteStarMode"),setSidebarFavoriteStarMode:e(async()=>"all","setSidebarFavoriteStarMode"),destroy:e(()=>{},"destroy")};let{callApi:o,renderPanel:n,ns:c}=a,p="settings",b=!1,z=!1,k=null,B=null,H=0,f=!1,S,I=new Set,T=e(()=>p==="both"||p==="sidebar","isSidebarEnabled"),W=e(()=>p==="both"||p==="settings","isSettingsSectionEnabled"),O=e(()=>{if(!f)for(let P of I)try{P()}catch{}},"notify"),q=e(()=>{if(f||!z||!T()||k)return;let P=t.slots.register({name:"main",key:fs,locale:c,inject:e(()=>{let Me=typeof a.injectProps=="function"?a.injectProps():{};return Object.assign({t:t.locale?.bind?t.locale.bind(c):void 0},Me)},"inject")},Me=>ir("div",{className:"dsham_mainPanel"},n(Me)));k=typeof P=="function"?P:()=>{}},"mountMain"),ye=e(()=>{if(k){try{k()}catch{}k=null}},"unmountMain"),Ge=e(()=>{if(f||!b||!T()||B)return;let P=t.slots.register({name:"sidebar.panellist",id:fs,order:di,label:e(()=>t.locale.bind(c)("archives.title"),"label"),locale:c},Me=>hi(Me&&typeof Me=="object"&&"size"in Me?Me:void 0));B=typeof P=="function"?P:()=>{}},"mountRow"),Se=e(()=>{if(B){try{B()}catch{}B=null}},"unmountRow"),je=e(()=>{if(!f)if(T())q(),Ge();else{if(S?.panelInfo&&typeof S.selectPanel=="function")try{S.panelInfo.getSnapshot().activePanelId===fs&&S.selectPanel(null)}catch{}Se(),ye()}},"sync"),Ce=e(async P=>{if(f)return p;let Me=++H,br=p;if(p=P,je(),O(),typeof a.onLocationChange=="function")try{a.onLocationChange(P)}catch{}try{return await o("/sidebar-entry",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({location:P})}),P}catch(Qr){if(Me===H&&(p=br,je(),O(),typeof a.onLocationChange=="function"))try{a.onLocationChange(br)}catch{}throw Qr}},"setLocation"),xr=e(async P=>(await Ce(P?"both":"settings"),T()),"setEnabled"),ze="all",Y=0,jr=e(async P=>{if(f)return ze;let Me=++Y,br=ze;if(ze=P,O(),typeof a.onSidebarFavoriteStarModeChange=="function")try{a.onSidebarFavoriteStarModeChange(P)}catch{}else if(typeof a.onSidebarFavoriteStarChange=="function")try{a.onSidebarFavoriteStarChange(P!=="none")}catch{}try{return await o("/sidebar-favorite-star",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({mode:P,enabled:P!=="none"})}),P}catch(Qr){if(Me===Y){if(ze=br,O(),typeof a.onSidebarFavoriteStarModeChange=="function")try{a.onSidebarFavoriteStarModeChange(br)}catch{}else if(typeof a.onSidebarFavoriteStarChange=="function")try{a.onSidebarFavoriteStarChange(br!=="none")}catch{}}throw Qr}},"setSidebarFavoriteStarMode"),Lr=e(async P=>await jr(P?"all":"none")!=="none","setSidebarFavoriteStar"),Or=H;o("/sidebar-entry").then(P=>{if(!f&&H===Or&&P&&(P.location==="both"||P.location==="sidebar"||P.location==="settings"?p=P.location:typeof P.enabled=="boolean"&&(p=P.enabled?"both":"settings"),je(),O(),typeof a.onLocationChange=="function"))try{a.onLocationChange(p)}catch{}}).catch(()=>{});let Ne=Y;o("/sidebar-favorite-star").then(P=>{if(!f&&Y===Ne&&P){if(P.mode==="all"||P.mode==="favorites"||P.mode==="none"?ze=P.mode:typeof P.enabled=="boolean"&&(ze=P.enabled?"all":"none"),O(),typeof a.onSidebarFavoriteStarModeChange=="function")try{a.onSidebarFavoriteStarModeChange(ze)}catch{}else if(typeof a.onSidebarFavoriteStarChange=="function")try{a.onSidebarFavoriteStarChange(ze!=="none")}catch{}}}).catch(()=>{});let dr=t;return typeof dr.inject=="function"&&dr.inject(["layout"],P=>{!f&&P.layout&&(S=P.layout)}),t.slots.inject("main",()=>{if(!f)return z=!0,q(),()=>{z=!1,ye()}}),t.slots.inject("sidebar.panellist",()=>{if(!f)return b=!0,Ge(),()=>{b=!1,Se()}}),t.slots.inject("plugins.bundle.config",()=>{if(!f)return t.slots.register({name:"plugins.bundle.config",key:li,locale:c},P=>P&&P.view==="summary"?null:ir(bs,{t:t.locale.bind(c),getLocation:e(()=>p,"getLocation"),setLocation:Ce,getEnabled:e(()=>T(),"getEnabled"),setSidebar:xr,getSidebarFavoriteStarEnabled:e(()=>ze!=="none","getSidebarFavoriteStarEnabled"),setSidebarFavoriteStar:Lr,getSidebarFavoriteStarMode:e(()=>ze,"getSidebarFavoriteStarMode"),setSidebarFavoriteStarMode:jr,subscribe:e(Me=>(I.add(Me),()=>{I.delete(Me)}),"subscribe")}))}),{getLocation:e(()=>p,"getLocation"),setLocation:Ce,isSettingsSectionEnabled:W,isEnabled:e(()=>T(),"isEnabled"),isSupported:e(()=>b,"isSupported"),setEnabled:xr,isSidebarFavoriteStarEnabled:e(()=>ze!=="none","isSidebarFavoriteStarEnabled"),setSidebarFavoriteStar:Lr,getSidebarFavoriteStarMode:e(()=>ze,"getSidebarFavoriteStarMode"),setSidebarFavoriteStarMode:jr,destroy:e(()=>{f||(f=!0,H++,Y++,S=void 0,I.clear(),Se(),ye())},"destroy")}}e(Ss,"setupSidebarEntry");function vi(){let t=globalThis.document;if(typeof t>"u"||t===null)return;let a=t.baseURI;if(!(typeof a!="string"||a===""))try{let o=new URL(a),n=o.pathname.lastIndexOf("/"),c=o.pathname.slice(n+1);return/\.(html?|php|aspx?|jsp)$/i.test(c)?o.pathname=o.pathname.slice(0,n+1):o.pathname.endsWith("/")||(o.pathname+="/"),o.href}catch{return}}e(vi,"pageBaseHref");function Jt(t){if(typeof t!="string"||t.charAt(0)!=="/"||t.charAt(1)==="/")return t;let a=vi();if(a===void 0)return t;try{return new URL(t.slice(1),a).href}catch{return t}}e(Jt,"resolveApiUrl");function ws(t){if(typeof t!="string"||t.length===0||t.length>1024)throw new TypeError("\u4F1A\u8BDD ID \u957F\u5EA6\u987B\u4E3A 1\uFF5E1024 \u4E2A\u5B57\u7B26");return t}e(ws,"checkedId");var pi={parse(t){let a=ae(t);if(!a||typeof a!="object"||typeof a.favorite!="boolean")throw new TypeError("\u6536\u85CF\u72B6\u6001\u5FC5\u987B\u4E3A\u5E03\u5C14\u503C");return{sessionId:ws(a.sessionId),favorite:a.favorite}}},mi={parse(t){let a=ae(t);if(!a||!Array.isArray(a.favoriteSessionIds)||a.favoriteSessionIds.length>1e5)throw new TypeError("\u6536\u85CF\u96C6\u5408\u65E0\u6548");return{favoriteSessionIds:[...new Set(a.favoriteSessionIds.map(ws))]}},safeParse(t){try{return{success:!0,data:this.parse(t)}}catch(a){return{success:!1,error:a}}}};function Kn(){let t=e((a,o)=>({mode:"strict",typeSymbol:`@michengai/dsh-archive-manager/types#${a}`,create:e(()=>o,"create"),schema:o}),"codec");return["favoriteSessions","setSessionFavorite"].map(a=>({id:`@michengai/dsh-archive-manager#workspaceRegistry/${a}`,service:"workspaceRegistry",namespace:"workspaceRegistry",method:a,invocation:{kind:"direct"},parameters:a==="favoriteSessions"?[]:[{name:"input",wire:"input",source:"json",codec:t("FavoriteInput",pi)}],result:t("FavoriteState",mi),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}}))}e(Kn,"favoriteInvocations");function xs(t,{days:a,now:o=Date.now(),favorites:n=new Set,currentId:c,pending:p=new Map}){if(!t||!Number.isInteger(a)||a<1||a>36500||n.has(t.id)||t.id===c||(t.retainedBy?.mainView??0)>0||t.running||(t.runningSubagentCount??0)>0||t.pendingInteraction!=null||p.has(t.id))return!1;let b=typeof t.updatedAt=="number"?t.updatedAt:Date.parse(t.updatedAt??"");return Number.isFinite(b)&&b<=o-a*864e5}e(xs,"idleArchiveCandidate");async function Qt(t,a,{onProgress:o,refresh:n}={}){let c=[...new Set(t.map(ws))],p={requested:c,succeeded:[],skipped:[],failures:[],remaining:[],refreshError:null},b=e(()=>o?.({total:c.length,done:p.succeeded.length+p.skipped.length+p.failures.length,succeeded:p.succeeded.length,skipped:p.skipped.length,failed:p.failures.length}),"report");b();for(let z of c){try{(await a(z)?p.succeeded:p.skipped).push(z)}catch(k){p.failures.push({sessionId:z,message:k instanceof Error?k.message:String(k)}),p.remaining.push(z)}b()}try{await n?.()}catch(z){p.refreshError=z instanceof Error?z.message:String(z)}return p}e(Qt,"runSessionBatch");function $n({workspaces:t,sessions:a,archive:o,restore:n,deleteOne:c,getFavorites:p,refresh:b,currentSessionId:z}){return async(k,B,H={})=>{if(!["archive","restore","undo","delete"].includes(k))throw new TypeError("\u672A\u77E5\u6279\u91CF\u64CD\u4F5C");return Qt(B,async f=>{let I=t.getSnapshot().archivedSessionIds.includes(f);if(k==="archive"){if(I||!a.getSnapshot().byId[f])return!1;if(H.idleDays!==void 0){let ye=new Set((await p()).favoriteSessionIds),Ge=a.getSnapshot();if(!xs(Ge.byId[f],{days:H.idleDays,favorites:ye,currentId:z(Ge),pending:H.getPending?.()??H.pending}))return!1}return await o(f),t.getSnapshot().archivedSessionIds.includes(f)}return I?k==="delete"?(await c(f),!0):!((await n(f))?.archivedSessionIds??t.getSnapshot().archivedSessionIds).includes(f):!1},{onProgress:H.onProgress,refresh:b})}}e($n,"createSessionOrganizer");function gi(t){return!t||t<=0?"0 B":t<1024?t+" B":t<1024*1024?(t/1024).toFixed(1)+" KB":(t/(1024*1024)).toFixed(1)+" MB"}e(gi,"formatBytes");function Yn(t,a){let o=t.createElement;function n(p,b){return o(a??(k=>o("button",{type:"button",disabled:k.disabled,onClick:k.onClick},k.children)),{variant:"outline",size:"sm",...b},p)}e(n,"textButton");function c({title:p,failures:b,separator:z,cacheTranslate:k}){let[B,H]=t.useState(!1),[f,S]=t.useState(null),I=b.map(O=>{let q=O.stage&&k?k(`organizer.cacheFailure.${O.stage}`)+z:"";return O.sessionId+z+q+O.message}),T=o("ul",{style:k?{overflowWrap:"anywhere",userSelect:"text"}:void 0},b.map((O,q)=>o("li",{key:O.sessionId},I[q]))),W=k&&n(k("organizer.cacheCopyFailures"),{onClick:e(async()=>{try{await yt(I.join(`
`)),S({message:k("organizer.cacheCopied")})}catch(O){S({message:k(String(mt(O)??"copy.denied")),failed:!0})}},"onClick")});return o($t,{title:p,open:B,onToggle:e(()=>H(O=>!O),"onToggle")},T,W,f&&o("p",{role:f.failed?"alert":"status"},f.message))}return e(c,"FailureDetails"),e(function({t:b,archived:z,busy:k,ready:B,days:H,onDays:f,count:S,onPreview:I,progress:T,result:W,onRetry:O,undoCount:q,onUndo:ye,onReload:Ge,orphanCount:Se=0,orphanSizeBytes:je=0,orphanCleaning:Ce=!1,onCleanOrphans:xr,cacheCount:ze=0,cacheRepair:Y,onRebuildCaches:jr,onRetryCaches:Lr,onReloadCaches:Or,onDismissCaches:Ne}){return o(t.Fragment,null,o("style",null,".dsham_organizer,.dsham_batchFeedback{display:grid;gap:12px;margin:0 0 16px;padding:14px 16px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-2)}.dsham_organizerControls{display:flex;align-items:center;flex-wrap:wrap;gap:10px}.dsham_organizer label{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--dsw-alias-label-primary)}.dsham_number{width:88px;height:32px;padding:0 10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px}.dsham_number:hover{border-color:var(--dsw-alias-border-l3)}.dsham_number:focus{outline:none;border-color:var(--dsw-alias-state-business-primary)}.dsham_disclosure{display:inline-flex;align-items:center;gap:6px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}.dsham_foldChevron{transition:transform 150ms ease}.dsham_foldChevron.is-open{transform:rotate(180deg)}.dsham_organizer p,.dsham_batchFeedback p{margin:0;font-size:12px;color:var(--dsw-alias-label-secondary)}.dsham_batchFeedback progress{width:100%}.dsham_batchFeedback details{font-size:12px;overflow-wrap:anywhere}.dsham_archivePreview{max-height:260px;overflow:auto;display:grid;gap:8px;padding:8px 0}.dsham_archivePreview label{display:flex;gap:8px;align-items:center;overflow-wrap:anywhere}"),(!z||!B)&&o("div",{className:"dsham_organizer"},o("div",{className:"dsham_organizerControls"},!B&&n(b("organizer.reloadFavorites"),{disabled:k,onClick:Ge}),!z&&o(t.Fragment,null,o("label",null,b("organizer.idleDays"),o(bn,{min:1,max:36500,value:H===""?null:Number(H),disabled:k,"aria-label":b("organizer.idleDays"),onChange:e(dr=>f(dr==null?"":String(dr)),"onChange")})),n(b("organizer.preview",{n:S}),{disabled:k||!B||S===0,onClick:I}))),!z&&o("p",null,b("organizer.rules"))),Se>0&&o("div",{className:"dsham_organizer"},o("div",{className:"dsham_organizerControls"},o("strong",null,b("organizer.orphanTitle",{n:Se})),xr&&n(b(Ce?"organizer.cleaning":"organizer.cleanOrphans"),{disabled:k||Ce,onClick:xr})),o("p",null,b("organizer.orphanDesc",{size:gi(je)}))),ze>0&&o("div",{className:"dsham_organizer"},o("div",{className:"dsham_organizerControls"},o("strong",null,b("organizer.cacheTitle",{n:ze})),jr&&n(b(Y?.busy?"organizer.cacheRebuilding":"organizer.cacheRebuild"),{disabled:k||Y?.busy,onClick:jr})),o("p",null,b("organizer.cacheDesc"))),Y&&(Y.result||Y.progress||Y.error||Y.refreshError)&&o("section",{className:"dsham_batchFeedback","aria-label":b("organizer.cacheRebuild")},Y.progress&&o("div",{role:"status"},o("progress",{value:Y.progress.done,max:Math.max(1,Y.progress.total)}),b("organizer.progressCount",Y.progress)),Y.result&&o("div",{role:"status"},o("p",null,b("organizer.result",{succeeded:Y.result.rebuiltSessionIds.length,skipped:Y.result.skippedSessionIds.length,failed:Y.result.failures.length})),!!Y.result.missingSourceSessionIds?.length&&o("p",null,b("organizer.cacheMissing",{n:Y.result.missingSourceSessionIds.length})),Y.result.failures.length>0&&o(c,{title:b("organizer.failureDetails"),failures:Y.result.failures,separator:b("common.separator"),cacheTranslate:b}),Y.result.failures.length>0&&Lr&&n(b("organizer.cacheRetry",{n:Y.result.failures.length}),{disabled:k||Y.busy,onClick:Lr})),Y.error&&o("p",{role:"alert"},b("organizer.cacheError",{detail:Y.error})),Y.refreshError&&o("p",{role:"alert"},b("organizer.refreshError",{detail:Y.refreshError})),o("div",{className:"dsham_organizerControls"},Or&&n(b("organizer.cacheCheck"),{disabled:k||Y.busy,onClick:Or}),Ne&&n(b("organizer.dismiss"),{disabled:k||Y.busy,onClick:Ne}))),(T||W||q>0)&&o("section",{className:"dsham_batchFeedback","aria-label":b("organizer.feedback")},T&&o("div",{role:"status","aria-live":"polite"},o("progress",{value:T.done,max:Math.max(1,T.total),"aria-label":b("organizer.progress")}),b("organizer.progressCount",{done:T.done,total:T.total})),W&&o("div",{role:"status"},o("strong",null,b(`organizer.${W.kind??"archive"}Result`)),o("p",null,b("organizer.result",{succeeded:W.succeeded.length,skipped:W.skipped.length,failed:W.failures.length})),W.failures.length>0&&o(c,{title:b("organizer.failureDetails"),failures:W.failures,separator:b("common.separator")}),W.refreshError&&o("p",{role:"alert"},b("organizer.refreshError",{detail:W.refreshError})),W.remaining.length>0&&n(b("organizer.retry",{n:W.remaining.length}),{disabled:k,onClick:O})),q>0&&o("div",{className:"dsham_organizerControls"},n(b("organizer.undo",{n:q}),{disabled:k,onClick:ye}),o("p",null,b("organizer.undoHint")))))},"OrganizerPanel")}e(Yn,"createOrganizerPanel");var Zn={"organizer.cacheMissing":"\u8DF3\u8FC7 {n} \u6761\uFF1A\u539F\u59CB\u65E5\u5FD7\u4E0D\u5B58\u5728","organizer.cacheFailure.lookup":"\u67E5\u627E\u539F\u59CB\u65E5\u5FD7","organizer.cacheFailure.read":"\u8BFB\u53D6\u539F\u59CB\u65E5\u5FD7","organizer.cacheFailure.save":"\u786E\u8BA4\u7F13\u5B58\u5199\u5165","organizer.cacheFailure.request":"\u8BF7\u6C42\u91CD\u5EFA","organizer.cacheCopyFailures":"\u590D\u5236\u5931\u8D25\u8BE6\u60C5","organizer.cacheCopied":"\u5DF2\u590D\u5236\u5931\u8D25\u8BE6\u60C5","organizer.cacheTitle":"\u53D1\u73B0 {n} \u4E2A\u4F1A\u8BDD\u7F3A\u5C11\u53EF\u7528\u5217\u8868\u7F13\u5B58","organizer.cacheDesc":"\u68C0\u67E5\u5DE5\u4F5C\u533A\u3001\u672A\u5206\u7EC4\u53CA\u5F52\u6863\u666E\u901A\u4F1A\u8BDD\u7684\u5934\u90E8\u4E0E\u5B98\u65B9\u7F13\u5B58\u3002\u70B9\u51FB\u540E\u9010\u6761\u53EA\u8BFB\u65E5\u5FD7\u5E76\u91CD\u5EFA\u5B98\u65B9\u5217\u8868\u7F13\u5B58\uFF1B\u8DF3\u8FC7\u6D3B\u52A8\u4F1A\u8BDD\uFF0C\u4E0D\u6253\u5F00\u4F1A\u8BDD\u3001\u4E0D\u8C03\u7528\u6A21\u578B\uFF0C\u4E5F\u4E0D\u6539\u53D8\u5F52\u6863\u6216\u5B9A\u65F6\u4EFB\u52A1\u3002\u8D85\u65F6\u8868\u793A\u4FDD\u5B58\u672A\u786E\u8BA4\uFF0C\u53EF\u91CD\u8BD5\u3002","organizer.cacheRebuild":"\u91CD\u5EFA\u5217\u8868\u7F13\u5B58","organizer.cacheRebuilding":"\u91CD\u5EFA\u4E2D\u2026","organizer.cacheRetry":"\u91CD\u8BD5\u5931\u8D25 {n} \u6761","organizer.cacheCheck":"\u5237\u65B0\u5217\u8868\u5E76\u91CD\u65B0\u68C0\u6D4B","organizer.cacheError":"\u7F13\u5B58\u68C0\u6D4B\u5931\u8D25\uFF1A{detail}","organizer.dismiss":"\u5B8C\u6210","organizer.feedback":"\u64CD\u4F5C\u53CD\u9988","organizer.allSessions":"\u5168\u90E8\u4F1A\u8BDD","organizer.favoriteFilter":"\u6536\u85CF\u7B5B\u9009","organizer.archiveResult":"\u5F52\u6863\u7ED3\u679C","organizer.restoreResult":"\u6062\u590D\u7ED3\u679C","organizer.deleteResult":"\u5220\u9664\u7ED3\u679C","organizer.undoResult":"\u64A4\u56DE\u7ED3\u679C","organizer.favorite":"\u6536\u85CF","organizer.unfavorite":"\u53D6\u6D88\u6536\u85CF","organizer.favoritesOnly":"\u53EA\u770B\u6536\u85CF","organizer.reloadFavorites":"\u91CD\u65B0\u52A0\u8F7D\u6536\u85CF","organizer.idleDays":"\u95F2\u7F6E\u5929\u6570","organizer.preview":"\u9884\u89C8\u95F2\u7F6E\u5F52\u6863\uFF08{n}\uFF09","organizer.rules":"\u6309\u6700\u540E\u6D3B\u52A8\u65F6\u95F4\u7B5B\u9009\uFF0C\u9075\u5FAA\u5F53\u524D\u5217\u8868\u7B5B\u9009\u6761\u4EF6\uFF1B\u6392\u9664\u6536\u85CF\u3001\u5F53\u524D\u6253\u5F00\u3001\u6B63\u5728\u6267\u884C\u53CA\u7B49\u5F85\u4EA4\u4E92\u7684\u4F1A\u8BDD\u3002","organizer.progress":"\u6279\u91CF\u64CD\u4F5C\u8FDB\u5EA6","organizer.progressCount":"\u5DF2\u5904\u7406 {done} / {total}","organizer.result":"\u6210\u529F {succeeded} \xB7 \u8DF3\u8FC7 {skipped} \xB7 \u5931\u8D25 {failed}","organizer.failureDetails":"\u67E5\u770B\u5931\u8D25\u8BE6\u60C5","organizer.refreshError":"\u64CD\u4F5C\u7ED3\u679C\u5DF2\u4FDD\u7559\uFF0C\u4F46\u5217\u8868\u5237\u65B0\u5931\u8D25\uFF1A{detail}","organizer.retry":"\u91CD\u8BD5\u5269\u4F59 {n} \u6761","organizer.undo":"\u64A4\u56DE\u672C\u6B21\u5F52\u6863\uFF08{n}\uFF09","organizer.undoHint":"\u4EC5\u4FDD\u7559\u672C\u6B21\u6253\u5F00\u7BA1\u7406\u9875\u671F\u95F4\u6700\u8FD1\u4E00\u6279\u5F52\u6863\uFF1B\u5173\u95ED\u9875\u9762\u6216\u5237\u65B0\u540E\u6E05\u9664\u3002\u64A4\u56DE\u4E0D\u4F1A\u6062\u590D\u5DF2\u5220\u9664\u7684\u4F1A\u8BDD\u3002","organizer.idleConfirm":"\u8BF7\u68C0\u67E5\u4EE5\u4E0B\u5019\u9009\uFF0C\u53EF\u53D6\u6D88\u52FE\u9009\uFF1B\u6267\u884C\u524D\u518D\u6B21\u6392\u9664\u6536\u85CF\u53CA\u6D3B\u8DC3\u4F1A\u8BDD\u3002","organizer.manualConfirm":"\u4EC5\u5F52\u6863\u4EE5\u4E0B\u52FE\u9009\u4F1A\u8BDD\uFF1B\u53EF\u9010\u6761\u53D6\u6D88\u3002\u5F52\u6863\u540E\u53EF\u64A4\u56DE\u672C\u6279\u64CD\u4F5C\u3002","organizer.orphanTitle":"\u53D1\u73B0 {n} \u4E2A\u65E0\u4E3B\u5B64\u513F\u5B50\u4EE3\u7406","organizer.orphanDesc":"\u6BCD\u4F1A\u8BDD\u5DF2\u88AB\u5916\u90E8\u5220\u9664\uFF0C\u8FD9\u4E9B\u5B50\u4EE3\u7406\u5728\u65E5\u5E38\u804A\u5929\u5217\u8868\u4E2D\u4E0D\u53EF\u89C1\uFF0C\u5171\u5360\u7528\u7EA6 {size} \u78C1\u76D8\u7A7A\u95F4\u3002\u6E05\u7406\u4E0D\u53EF\u64A4\u9500\u3002","organizer.cleanOrphans":"\u6E05\u7406\u5168\u90E8\u5B64\u513F","organizer.cleaning":"\u6E05\u7406\u4E2D\u2026","organizer.orphanCleanSuccess":"\u5DF2\u6210\u529F\u6E05\u7406 {n} \u4E2A\u65E0\u4E3B\u5B50\u4EE3\u7406\u4F1A\u8BDD\u3002"},Jn={"organizer.cacheMissing":"Skipped {n}: original log not found","organizer.cacheFailure.lookup":"Locate original log","organizer.cacheFailure.read":"Read original log","organizer.cacheFailure.save":"Confirm cache write","organizer.cacheFailure.request":"Request rebuild","organizer.cacheCopyFailures":"Copy failure details","organizer.cacheCopied":"Failure details copied","organizer.cacheTitle":"Found {n} sessions without usable list caches","organizer.cacheDesc":"Checks headers and official caches for workspace, ungrouped, and archived ordinary sessions. On click, reads logs one at a time and rebuilds official caches. Skips active sessions; never opens sessions, calls models or changes archives or schedules. Timeout means persistence is unconfirmed and can be retried.","organizer.cacheRebuild":"Rebuild list caches","organizer.cacheRebuilding":"Rebuilding\u2026","organizer.cacheRetry":"Retry {n} failed","organizer.cacheCheck":"Refresh lists and check again","organizer.cacheError":"Cache check failed: {detail}","organizer.dismiss":"Done","organizer.feedback":"Operation feedback","organizer.allSessions":"All sessions","organizer.favoriteFilter":"Favorites filter","organizer.archiveResult":"Archive results","organizer.restoreResult":"Restore results","organizer.deleteResult":"Delete results","organizer.undoResult":"Undo results","organizer.favorite":"Favorite","organizer.unfavorite":"Unfavorite","organizer.favoritesOnly":"Favorites only","organizer.reloadFavorites":"Reload favorites","organizer.idleDays":"Idle days","organizer.preview":"Preview idle archives ({n})","organizer.rules":"Uses last activity, the current list filters. Excludes favorites, open, running and waiting sessions.","organizer.progress":"Batch progress","organizer.progressCount":"Processed {done} / {total}","organizer.result":"Succeeded {succeeded} \xB7 Skipped {skipped} \xB7 Failed {failed}","organizer.failureDetails":"Failure details","organizer.refreshError":"Results retained, but refresh failed: {detail}","organizer.retry":"Retry remaining {n}","organizer.undo":"Undo this archive batch ({n})","organizer.undoHint":"Only the latest archive batch while this page is open is retained. Closing or refreshing clears undo. Deleted sessions cannot be restored.","organizer.idleConfirm":"Review and deselect candidates. Favorites and active sessions are checked again before archiving.","organizer.manualConfirm":"Only checked sessions below will be archived. You can undo this batch afterward.","organizer.orphanTitle":"Found {n} orphan subagents","organizer.orphanDesc":"Parent sessions were deleted externally. These subagents are hidden from normal chat lists and occupy ~{size} disk space. Removal cannot be undone.","organizer.cleanOrphans":"Clean up all orphans","organizer.cleaning":"Cleaning up\u2026","organizer.orphanCleanSuccess":"Successfully cleaned up {n} orphan subagent sessions."},Qn={"organizer.cacheMissing":"\u041F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E: {n} (\u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u0436\u0443\u0440\u043D\u0430\u043B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D)","organizer.cacheFailure.lookup":"\u041F\u043E\u0438\u0441\u043A \u0438\u0441\u0445\u043E\u0434\u043D\u043E\u0433\u043E \u0436\u0443\u0440\u043D\u0430\u043B\u0430","organizer.cacheFailure.read":"\u0427\u0442\u0435\u043D\u0438\u0435 \u0438\u0441\u0445\u043E\u0434\u043D\u043E\u0433\u043E \u0436\u0443\u0440\u043D\u0430\u043B\u0430","organizer.cacheFailure.save":"\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435 \u0437\u0430\u043F\u0438\u0441\u0438 \u043A\u0435\u0448\u0430","organizer.cacheFailure.request":"\u0417\u0430\u043F\u0440\u043E\u0441 \u043D\u0430 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435","organizer.cacheCopyFailures":"\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u043E\u0431 \u043E\u0448\u0438\u0431\u043A\u0430\u0445","organizer.cacheCopied":"\u0421\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u043E\u0431 \u043E\u0448\u0438\u0431\u043A\u0430\u0445 \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u044B","organizer.cacheTitle":"\u041D\u0430\u0439\u0434\u0435\u043D\u043E {n} \u0441\u0435\u0441\u0441\u0438\u0439 \u0431\u0435\u0437 \u043F\u0440\u0438\u0433\u043E\u0434\u043D\u043E\u0433\u043E \u043A\u0435\u0448\u0430 \u0441\u043F\u0438\u0441\u043A\u0430","organizer.cacheDesc":"\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u044E\u0442\u0441\u044F \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u0438 \u043E\u0444\u0438\u0446\u0438\u0430\u043B\u044C\u043D\u044B\u0439 \u043A\u0435\u0448 \u0441\u0435\u0441\u0441\u0438\u0439 \u0440\u0430\u0431\u043E\u0447\u0438\u0445 \u043E\u0431\u043B\u0430\u0441\u0442\u0435\u0439, \u0431\u0435\u0437 \u0433\u0440\u0443\u043F\u043F\u044B \u0438 \u0430\u0440\u0445\u0438\u0432\u0430. \u041F\u043E \u043D\u0430\u0436\u0430\u0442\u0438\u044E \u0436\u0443\u0440\u043D\u0430\u043B\u044B \u0447\u0438\u0442\u0430\u044E\u0442\u0441\u044F \u043F\u043E \u043E\u0434\u043D\u043E\u043C\u0443 \u0434\u043B\u044F \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u043E\u0444\u0438\u0446\u0438\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u043A\u0435\u0448\u0430. \u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u0441\u0435\u0441\u0441\u0438\u0438 \u043F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u044E\u0442\u0441\u044F; \u0441\u0435\u0441\u0441\u0438\u0438 \u043D\u0435 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u044E\u0442\u0441\u044F, \u043C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u0432\u044B\u0437\u044B\u0432\u0430\u044E\u0442\u0441\u044F, \u0430\u0440\u0445\u0438\u0432\u044B \u0438 \u0440\u0430\u0441\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u043D\u0435 \u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F. \u0422\u0430\u0439\u043C-\u0430\u0443\u0442 \u043E\u0437\u043D\u0430\u0447\u0430\u0435\u0442 \u043D\u0435\u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D\u043D\u043E\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u0435; \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u043F\u043E\u0432\u0442\u043E\u0440.","organizer.cacheRebuild":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u043A\u0435\u0448 \u0441\u043F\u0438\u0441\u043A\u043E\u0432","organizer.cacheRebuilding":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435\u2026","organizer.cacheRetry":"\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C {n} \u043E\u0448\u0438\u0431\u043E\u043A","organizer.cacheCheck":"\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u0441\u043F\u0438\u0441\u043A\u0438 \u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C","organizer.cacheError":"\u041E\u0448\u0438\u0431\u043A\u0430 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0438 \u043A\u0435\u0448\u0430: {detail}","organizer.dismiss":"\u0413\u043E\u0442\u043E\u0432\u043E","organizer.feedback":"\u041E\u0442\u0437\u044B\u0432 \u043E\u0431 \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u0438","organizer.allSessions":"\u0412\u0441\u0435 \u0441\u0435\u0441\u0441\u0438\u0438","organizer.favoriteFilter":"\u0424\u0438\u043B\u044C\u0442\u0440 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E","organizer.archiveResult":"\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u0438","organizer.restoreResult":"\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F","organizer.deleteResult":"\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F","organizer.undoResult":"\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u043E\u0442\u043C\u0435\u043D\u044B","organizer.favorite":"\u0412 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435","organizer.unfavorite":"\u0423\u0431\u0440\u0430\u0442\u044C \u0438\u0437 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E","organizer.favoritesOnly":"\u0422\u043E\u043B\u044C\u043A\u043E \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435","organizer.reloadFavorites":"\u041F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435","organizer.idleDays":"\u0414\u043D\u0438 \u043F\u0440\u043E\u0441\u0442\u043E\u044F","organizer.preview":"\u041F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440 \u0430\u0440\u0445\u0438\u0432\u0430 \u043F\u0440\u043E\u0441\u0442\u043E\u044F ({n})","organizer.rules":"\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u044E\u044E \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C \u0438 \u0442\u0435\u043A\u0443\u0449\u0438\u0435 \u0444\u0438\u043B\u044C\u0442\u0440\u044B \u0441\u043F\u0438\u0441\u043A\u0430. \u0418\u0441\u043A\u043B\u044E\u0447\u0430\u0435\u0442 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435, \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0435, \u0437\u0430\u043F\u0443\u0449\u0435\u043D\u043D\u044B\u0435 \u0438 \u043E\u0436\u0438\u0434\u0430\u044E\u0449\u0438\u0435 \u0441\u0435\u0441\u0441\u0438\u0438.","organizer.progress":"\u0425\u043E\u0434 \u043F\u0430\u043A\u0435\u0442\u043D\u043E\u0439 \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u0438","organizer.progressCount":"\u041E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u043E {done} / {total}","organizer.result":"\u0423\u0441\u043F\u0435\u0448\u043D\u043E {succeeded} \xB7 \u041F\u0440\u043E\u043F\u0443\u0449\u0435\u043D\u043E {skipped} \xB7 \u041E\u0448\u0438\u0431\u043E\u043A {failed}","organizer.failureDetails":"\u041F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0438 \u043E\u0448\u0438\u0431\u043E\u043A","organizer.refreshError":"\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u044B, \u043D\u043E \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0441\u043F\u0438\u0441\u043A\u0430 \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C: {detail}","organizer.retry":"\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C \u043E\u0441\u0442\u0430\u0432\u0448\u0438\u0435\u0441\u044F {n}","organizer.undo":"\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u044D\u0442\u0443 \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u044E ({n})","organizer.undoHint":"\u0421\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u043F\u0430\u043A\u0435\u0442\u043D\u0430\u044F \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u044F, \u043F\u043E\u043A\u0430 \u043E\u0442\u043A\u0440\u044B\u0442\u0430 \u044D\u0442\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430. \u0417\u0430\u043A\u0440\u044B\u0442\u0438\u0435 \u0438\u043B\u0438 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0441\u0431\u0440\u0430\u0441\u044B\u0432\u0430\u0435\u0442 \u043E\u0442\u043C\u0435\u043D\u0443. \u0423\u0434\u0430\u043B\u0451\u043D\u043D\u044B\u0435 \u0441\u0435\u0441\u0441\u0438\u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u043D\u0435\u043B\u044C\u0437\u044F.","organizer.idleConfirm":"\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043A\u0430\u043D\u0434\u0438\u0434\u0430\u0442\u043E\u0432, \u043C\u043E\u0436\u043D\u043E \u0441\u043D\u044F\u0442\u044C \u043E\u0442\u043C\u0435\u0442\u043A\u0443. \u041F\u0435\u0440\u0435\u0434 \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u0435\u0439 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0435 \u0438 \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0435 \u0441\u0435\u0441\u0441\u0438\u0438 \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u044E\u0442\u0441\u044F \u043F\u043E\u0432\u0442\u043E\u0440\u043D\u043E.","organizer.manualConfirm":"\u0411\u0443\u0434\u0443\u0442 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u044B \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0442\u043C\u0435\u0447\u0435\u043D\u043D\u044B\u0435 \u043D\u0438\u0436\u0435 \u0441\u0435\u0441\u0441\u0438\u0438. \u042D\u0442\u0443 \u043F\u0430\u043A\u0435\u0442\u043D\u0443\u044E \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u044E \u043C\u043E\u0436\u043D\u043E \u043E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u043E\u0437\u0436\u0435.","organizer.orphanTitle":"\u041D\u0430\u0439\u0434\u0435\u043D\u043E {n} \u043E\u0441\u0438\u0440\u043E\u0442\u0435\u0432\u0448\u0438\u0445 \u043F\u043E\u0434\u0430\u0433\u0435\u043D\u0442\u043E\u0432","organizer.orphanDesc":"\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0435 \u0441\u0435\u0441\u0441\u0438\u0438 \u0431\u044B\u043B\u0438 \u0443\u0434\u0430\u043B\u0435\u043D\u044B \u0438\u0437\u0432\u043D\u0435. \u041F\u043E\u0434\u0430\u0433\u0435\u043D\u0442\u044B \u0441\u043A\u0440\u044B\u0442\u044B \u0438\u0437 \u043E\u0431\u044B\u0447\u043D\u044B\u0445 \u0441\u043F\u0438\u0441\u043A\u043E\u0432 \u0447\u0430\u0442\u043E\u0432 \u0438 \u0437\u0430\u043D\u0438\u043C\u0430\u044E\u0442 ~{size} \u0434\u0438\u0441\u043A\u043E\u0432\u043E\u0433\u043E \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u0430. \u0423\u0434\u0430\u043B\u0435\u043D\u0438\u0435 \u043D\u0435\u043E\u0431\u0440\u0430\u0442\u0438\u043C\u043E.","organizer.cleanOrphans":"\u041E\u0447\u0438\u0441\u0442\u0438\u0442\u044C \u0432\u0441\u0435\u0445 \u0441\u0438\u0440\u043E\u0442","organizer.cleaning":"\u041E\u0447\u0438\u0441\u0442\u043A\u0430\u2026","organizer.orphanCleanSuccess":"\u0423\u0441\u043F\u0435\u0448\u043D\u043E \u043E\u0447\u0438\u0449\u0435\u043D\u043E {n} \u043E\u0441\u0438\u0440\u043E\u0442\u0435\u0432\u0448\u0438\u0445 \u043F\u043E\u0434\u0430\u0433\u0435\u043D\u0442\u043E\u0432."},Xn={"organizer.cacheMissing":"{n} \u4EF6\u3092\u30B9\u30AD\u30C3\u30D7\uFF1A\u5143\u306E\u30ED\u30B0\u304C\u5B58\u5728\u3057\u307E\u305B\u3093","organizer.cacheFailure.lookup":"\u5143\u306E\u30ED\u30B0\u3092\u691C\u7D22","organizer.cacheFailure.read":"\u5143\u306E\u30ED\u30B0\u3092\u8AAD\u307F\u53D6\u308A","organizer.cacheFailure.save":"\u30AD\u30E3\u30C3\u30B7\u30E5\u306E\u66F8\u304D\u8FBC\u307F\u3092\u78BA\u8A8D","organizer.cacheFailure.request":"\u518D\u69CB\u7BC9\u3092\u8981\u6C42","organizer.cacheCopyFailures":"\u5931\u6557\u306E\u8A73\u7D30\u3092\u30B3\u30D4\u30FC","organizer.cacheCopied":"\u5931\u6557\u306E\u8A73\u7D30\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F","organizer.cacheTitle":"{n} \u4EF6\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306B\u5229\u7528\u53EF\u80FD\u306A\u4E00\u89A7\u30AD\u30E3\u30C3\u30B7\u30E5\u304C\u3042\u308A\u307E\u305B\u3093","organizer.cacheDesc":"\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u3001\u672A\u5206\u985E\u3001\u30A2\u30FC\u30AB\u30A4\u30D6\u5185\u306E\u901A\u5E38\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u30D8\u30C3\u30C0\u30FC\u3068\u516C\u5F0F\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u691C\u67FB\u3057\u307E\u3059\u3002\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u30ED\u30B0\u3092\u9806\u6B21\u8AAD\u307F\u53D6\u308A\u3001\u516C\u5F0F\u4E00\u89A7\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u518D\u69CB\u7BC9\u3057\u307E\u3059\u3002\u5B9F\u884C\u4E2D\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u30B9\u30AD\u30C3\u30D7\u3055\u308C\u3001\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u958B\u3044\u305F\u308A\u3001\u30E2\u30C7\u30EB\u3092\u547C\u3073\u51FA\u3057\u305F\u308A\u3001\u30A2\u30FC\u30AB\u30A4\u30D6\u3084\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u5909\u66F4\u3059\u308B\u3053\u3068\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u30BF\u30A4\u30E0\u30A2\u30A6\u30C8\u3057\u305F\u5834\u5408\u306F\u672A\u78BA\u8A8D\u72B6\u614B\u306E\u305F\u3081\u518D\u8A66\u884C\u3067\u304D\u307E\u3059\u3002","organizer.cacheRebuild":"\u4E00\u89A7\u30AD\u30E3\u30C3\u30B7\u30E5\u3092\u518D\u69CB\u7BC9","organizer.cacheRebuilding":"\u518D\u69CB\u7BC9\u4E2D\u2026","organizer.cacheRetry":"\u5931\u6557\u3057\u305F {n} \u4EF6\u3092\u518D\u8A66\u884C","organizer.cacheCheck":"\u4E00\u89A7\u3092\u66F4\u65B0\u3057\u3066\u518D\u691C\u67FB","organizer.cacheError":"\u30AD\u30E3\u30C3\u30B7\u30E5\u691C\u67FB\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","organizer.dismiss":"\u5B8C\u4E86","organizer.feedback":"\u64CD\u4F5C\u7D50\u679C","organizer.allSessions":"\u3059\u3079\u3066\u306E\u30BB\u30C3\u30B7\u30E7\u30F3","organizer.favoriteFilter":"\u304A\u6C17\u306B\u5165\u308A\u30D5\u30A3\u30EB\u30BF\u30FC","organizer.archiveResult":"\u30A2\u30FC\u30AB\u30A4\u30D6\u7D50\u679C","organizer.restoreResult":"\u5FA9\u5143\u7D50\u679C","organizer.deleteResult":"\u524A\u9664\u7D50\u679C","organizer.undoResult":"\u53D6\u308A\u6D88\u3057\u7D50\u679C","organizer.favorite":"\u304A\u6C17\u306B\u5165\u308A","organizer.unfavorite":"\u304A\u6C17\u306B\u5165\u308A\u3092\u89E3\u9664","organizer.favoritesOnly":"\u304A\u6C17\u306B\u5165\u308A\u306E\u307F","organizer.reloadFavorites":"\u304A\u6C17\u306B\u5165\u308A\u3092\u518D\u8AAD\u307F\u8FBC\u307F","organizer.idleDays":"\u30A2\u30A4\u30C9\u30EB\u65E5\u6570","organizer.preview":"\u30A2\u30A4\u30C9\u30EB\u72B6\u614B\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u3092\u30D7\u30EC\u30D3\u30E5\u30FC\uFF08{n}\uFF09","organizer.rules":"\u6700\u7D42\u30A2\u30AF\u30C6\u30A3\u30D3\u30C6\u30A3\u6642\u9593\u306B\u57FA\u3065\u304D\u3001\u73FE\u5728\u306E\u4E00\u89A7\u30D5\u30A3\u30EB\u30BF\u30FC\u3092\u9069\u7528\u3057\u307E\u3059\u3002\u304A\u6C17\u306B\u5165\u308A\u3001\u73FE\u5728\u958B\u3044\u3066\u3044\u308B\u30BB\u30C3\u30B7\u30E7\u30F3\u3001\u5B9F\u884C\u4E2D\u304A\u3088\u3073\u5F85\u6A5F\u4E2D\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u9664\u5916\u3055\u308C\u307E\u3059\u3002","organizer.progress":"\u4E00\u62EC\u64CD\u4F5C\u306E\u9032\u6357","organizer.progressCount":"\u51E6\u7406\u6E08\u307F {done} / {total}","organizer.result":"\u6210\u529F {succeeded} \xB7 \u30B9\u30AD\u30C3\u30D7 {skipped} \xB7 \u5931\u6557 {failed}","organizer.failureDetails":"\u5931\u6557\u306E\u8A73\u7D30\u3092\u8868\u793A","organizer.refreshError":"\u64CD\u4F5C\u7D50\u679C\u306F\u4FDD\u6301\u3055\u308C\u307E\u3057\u305F\u304C\u3001\u4E00\u89A7\u306E\u66F4\u65B0\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","organizer.retry":"\u6B8B\u308A\u306E {n} \u4EF6\u3092\u518D\u8A66\u884C","organizer.undo":"\u4ECA\u56DE\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u3092\u53D6\u308A\u6D88\u3059\uFF08{n}\uFF09","organizer.undoHint":"\u3053\u306E\u7BA1\u7406\u30DA\u30FC\u30B8\u3092\u958B\u3044\u3066\u3044\u308B\u9593\u306E\u76F4\u524D\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u4E00\u62EC\u64CD\u4F5C\u306E\u307F\u4FDD\u6301\u3055\u308C\u307E\u3059\u3002\u30DA\u30FC\u30B8\u3092\u9589\u3058\u308B\u304B\u518D\u8AAD\u307F\u8FBC\u307F\u3059\u308B\u3068\u30AF\u30EA\u30A2\u3055\u308C\u307E\u3059\u3002\u524A\u9664\u3055\u308C\u305F\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u5FA9\u5143\u3067\u304D\u307E\u305B\u3093\u3002","organizer.idleConfirm":"\u4EE5\u4E0B\u306E\u5019\u88DC\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\uFF08\u9078\u629E\u89E3\u9664\u53EF\u80FD\uFF09\u3002\u5B9F\u884C\u524D\u306B\u304A\u6C17\u306B\u5165\u308A\u3068\u30A2\u30AF\u30C6\u30A3\u30D6\u306A\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u518D\u78BA\u8A8D\u3055\u308C\u307E\u3059\u3002","organizer.manualConfirm":"\u4EE5\u4E0B\u306E\u9078\u629E\u3055\u308C\u305F\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u307F\u30A2\u30FC\u30AB\u30A4\u30D6\u3055\u308C\u307E\u3059\uFF08\u500B\u5225\u306B\u89E3\u9664\u53EF\u80FD\uFF09\u3002\u5B9F\u884C\u5F8C\u306B\u3053\u306E\u30D0\u30C3\u30C1\u64CD\u4F5C\u3092\u53D6\u308A\u6D88\u305B\u307E\u3059\u3002","organizer.orphanTitle":"{n} \u4EF6\u306E\u89AA\u306E\u306A\u3044\u5B64\u7ACB\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u304C\u898B\u3064\u304B\u308A\u307E\u3057\u305F","organizer.orphanDesc":"\u89AA\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u5916\u90E8\u3067\u524A\u9664\u3055\u308C\u305F\u305F\u3081\u3001\u3053\u308C\u3089\u306E\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u306F\u901A\u5E38\u306E\u30C1\u30E3\u30C3\u30C8\u4E00\u89A7\u306B\u8868\u793A\u3055\u308C\u305A\u3001\u7D04 {size} \u306E\u30C7\u30A3\u30B9\u30AF\u5BB9\u91CF\u3092\u6D88\u8CBB\u3057\u3066\u3044\u307E\u3059\u3002\u524A\u9664\u5F8C\u306F\u5143\u306B\u623B\u305B\u307E\u305B\u3093\u3002","organizer.cleanOrphans":"\u3059\u3079\u3066\u306E\u5B64\u7ACB\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u3092\u30AF\u30EA\u30FC\u30F3\u30A2\u30C3\u30D7","organizer.cleaning":"\u30AF\u30EA\u30FC\u30F3\u30A2\u30C3\u30D7\u4E2D\u2026","organizer.orphanCleanSuccess":"{n} \u4EF6\u306E\u5B64\u7ACB\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u6B63\u5E38\u306B\u30AF\u30EA\u30FC\u30F3\u30A2\u30C3\u30D7\u3057\u307E\u3057\u305F\u3002"},ea={"organizer.cacheMissing":"Omitidas: {n} (no se encontr\xF3 el registro original)","organizer.cacheFailure.lookup":"Localizar el registro original","organizer.cacheFailure.read":"Leer el registro original","organizer.cacheFailure.save":"Confirmar la escritura de la cach\xE9","organizer.cacheFailure.request":"Solicitar la reconstrucci\xF3n","organizer.cacheCopyFailures":"Copiar detalles de los errores","organizer.cacheCopied":"Detalles de los errores copiados","organizer.cacheTitle":"Se encontraron {n} sesiones sin cach\xE9 de lista utilizable","organizer.cacheDesc":"Comprueba los encabezados y cach\xE9s oficiales para sesiones normales en espacios de trabajo, no agrupadas y archivadas. Al hacer clic, lee los registros uno a uno y reconstruye la cach\xE9 oficial de lista. Omite sesiones activas; nunca abre sesiones, no llama a modelos ni altera archivos o tareas programadas. Si se agota el tiempo de espera, la persistencia no est\xE1 confirmada y puede reintentarse.","organizer.cacheRebuild":"Reconstruir cach\xE9 de lista","organizer.cacheRebuilding":"Reconstruyendo\u2026","organizer.cacheRetry":"Reintentar {n} fallidas","organizer.cacheCheck":"Actualizar listas y comprobar de nuevo","organizer.cacheError":"Error al comprobar la cach\xE9: {detail}","organizer.dismiss":"Listo","organizer.feedback":"Resultado de la operaci\xF3n","organizer.allSessions":"Todas las sesiones","organizer.favoriteFilter":"Filtro de favoritos","organizer.archiveResult":"Resultados de archivo","organizer.restoreResult":"Resultados de restauraci\xF3n","organizer.deleteResult":"Resultados de eliminaci\xF3n","organizer.undoResult":"Resultados de deshacer","organizer.favorite":"Favorito","organizer.unfavorite":"Quitar de favoritos","organizer.favoritesOnly":"Solo favoritos","organizer.reloadFavorites":"Recargar favoritos","organizer.idleDays":"D\xEDas de inactividad","organizer.preview":"Vista previa de archivos inactivos ({n})","organizer.rules":"Filtra por \xFAltima actividad y respeta los filtros de lista actuales. Excluye favoritos, sesiones abiertas, en ejecuci\xF3n o en espera.","organizer.progress":"Progreso del lote","organizer.progressCount":"Procesadas {done} / {total}","organizer.result":"Completadas {succeeded} \xB7 Omitidas {skipped} \xB7 Fallidas {failed}","organizer.failureDetails":"Detalles de errores","organizer.refreshError":"Resultados guardados, pero fall\xF3 la actualizaci\xF3n de la lista: {detail}","organizer.retry":"Reintentar {n} restantes","organizer.undo":"Deshacer este lote de archivo ({n})","organizer.undoHint":"Solo se conserva el \xFAltimo lote de archivo mientras esta p\xE1gina est\xE9 abierta. Cerrar o recargar la p\xE1gina borra la opci\xF3n de deshacer. Las sesiones eliminadas no se pueden restaurar.","organizer.idleConfirm":"Revise y desmarque candidatos. Se vuelven a comprobar favoritos y sesiones activas antes de archivar.","organizer.manualConfirm":"Solo se archivar\xE1n las sesiones marcadas a continuaci\xF3n. Puede deshacer este lote despu\xE9s.","organizer.orphanTitle":"Se encontraron {n} subagentes hu\xE9rfanos","organizer.orphanDesc":"Las sesiones principales fueron eliminadas externamente. Estos subagentes est\xE1n ocultos de las listas normales de chat y ocupan ~{size} de espacio en disco. La eliminaci\xF3n no se puede deshacer.","organizer.cleanOrphans":"Limpiar todos los hu\xE9rfanos","organizer.cleaning":"Limpiando\u2026","organizer.orphanCleanSuccess":"Se limpiaron exitosamente {n} sesiones de subagentes hu\xE9rfanos."},ra={"organizer.cacheMissing":"\xC9l\xE9ments ignor\xE9s : {n} (journal d\u2019origine introuvable)","organizer.cacheFailure.lookup":"Rechercher le journal d\u2019origine","organizer.cacheFailure.read":"Lire le journal d\u2019origine","organizer.cacheFailure.save":"Confirmer l\u2019\xE9criture du cache","organizer.cacheFailure.request":"Demander la reconstruction","organizer.cacheCopyFailures":"Copier le d\xE9tail des erreurs","organizer.cacheCopied":"D\xE9tail des erreurs copi\xE9","organizer.cacheTitle":"{n} sessions trouv\xE9es sans cache de liste utilisable","organizer.cacheDesc":"V\xE9rifie les en-t\xEAtes et les caches officiels des sessions standard d'espace de travail, non group\xE9es et archiv\xE9es. Au clic, lit les journaux un par un et reconstruit les caches officiels. Ignore les sessions actives ; n'ouvre aucune session, n'appelle aucun mod\xE8le et ne modifie ni archives ni planifications. Un d\xE9lai d\xE9pass\xE9 indique une persistance non confirm\xE9e et peut \xEAtre r\xE9essay\xE9.","organizer.cacheRebuild":"Reconstruire le cache de liste","organizer.cacheRebuilding":"Reconstruction en cours\u2026","organizer.cacheRetry":"R\xE9essayer {n} \xE9checs","organizer.cacheCheck":"Actualiser les listes et rev\xE9rifier","organizer.cacheError":"\xC9chec de la v\xE9rification du cache : {detail}","organizer.dismiss":"Termin\xE9","organizer.feedback":"Retour d'op\xE9ration","organizer.allSessions":"Toutes les sessions","organizer.favoriteFilter":"Filtre des favoris","organizer.archiveResult":"R\xE9sultats d'archivage","organizer.restoreResult":"R\xE9sultats de restauration","organizer.deleteResult":"R\xE9sultats de suppression","organizer.undoResult":"R\xE9sultats d'annulation","organizer.favorite":"Favori","organizer.unfavorite":"Retirer des favoris","organizer.favoritesOnly":"Favoris uniquement","organizer.reloadFavorites":"Recharger les favoris","organizer.idleDays":"Jours d'inactivit\xE9","organizer.preview":"Aper\xE7u des archives inactives ({n})","organizer.rules":"Filtre selon la derni\xE8re activit\xE9 et les filtres actuels. Exclut les favoris, les sessions ouvertes, en cours d'ex\xE9cution ou en attente.","organizer.progress":"Progression du lot","organizer.progressCount":"Trait\xE9es {done} / {total}","organizer.result":"R\xE9ussies {succeeded} \xB7 Ignor\xE9es {skipped} \xB7 \xC9chou\xE9es {failed}","organizer.failureDetails":"D\xE9tails des \xE9checs","organizer.refreshError":"R\xE9sultats conserv\xE9s, mais l'actualisation a \xE9chou\xE9 : {detail}","organizer.retry":"R\xE9essayer les {n} restantes","organizer.undo":"Annuler ce lot d'archivage ({n})","organizer.undoHint":"Seul le dernier lot d'archivage est conserv\xE9 tant que cette page est ouverte. Fermer ou actualiser efface l'annulation. Les sessions supprim\xE9es ne peuvent pas \xEAtre restaur\xE9es.","organizer.idleConfirm":"V\xE9rifiez et d\xE9s\xE9lectionnez les candidats. Les favoris et sessions actives sont rev\xE9rifi\xE9s avant l'archivage.","organizer.manualConfirm":"Seules les sessions coch\xE9es ci-dessous seront archiv\xE9es. Vous pourrez annuler ce lot par la suite.","organizer.orphanTitle":"{n} sous-agents orphelins trouv\xE9s","organizer.orphanDesc":"Les sessions parentes ont \xE9t\xE9 supprim\xE9es de l'ext\xE9rieur. Ces sous-agents sont masqu\xE9s des listes de discussion standard et occupent environ {size} d'espace disque. Cette suppression est irr\xE9versible.","organizer.cleanOrphans":"Nettoyer tous les orphelins","organizer.cleaning":"Nettoyage en cours\u2026","organizer.orphanCleanSuccess":"{n} sessions de sous-agents orphelins ont \xE9t\xE9 nettoy\xE9es avec succ\xE8s."},ta={"organizer.cacheMissing":"\xDCbersprungen: {n} (urspr\xFCngliches Protokoll nicht gefunden)","organizer.cacheFailure.lookup":"Urspr\xFCngliches Protokoll suchen","organizer.cacheFailure.read":"Urspr\xFCngliches Protokoll lesen","organizer.cacheFailure.save":"Cache-Schreibvorgang best\xE4tigen","organizer.cacheFailure.request":"Neuaufbau anfordern","organizer.cacheCopyFailures":"Fehlerdetails kopieren","organizer.cacheCopied":"Fehlerdetails kopiert","organizer.cacheTitle":"{n} Sitzungen ohne brauchbaren Listencache gefunden","organizer.cacheDesc":"Pr\xFCft Header und offizielle Caches f\xFCr normale Arbeitsbereichs-, ungruppierte und archivierte Sitzungen. Liest bei Klick Protokolle nacheinander und baut offizielle Caches neu auf. \xDCberspringt aktive Sitzungen; \xF6ffnet niemals Sitzungen, ruft keine Modelle auf und \xE4ndert weder Archive noch Zeitpl\xE4ne. Bei Zeit\xFCberschreitung ist die Speicherung unbest\xE4tigt und kann wiederholt werden.","organizer.cacheRebuild":"Listencache neu aufbauen","organizer.cacheRebuilding":"Wird neu aufgebaut\u2026","organizer.cacheRetry":"{n} fehlgeschlagene wiederholen","organizer.cacheCheck":"Listen aktualisieren und erneut pr\xFCfen","organizer.cacheError":"Cache-Pr\xFCfung fehlgeschlagen: {detail}","organizer.dismiss":"Fertig","organizer.feedback":"Vorgangsr\xFCckmeldung","organizer.allSessions":"Alle Sitzungen","organizer.favoriteFilter":"Favoritenfilter","organizer.archiveResult":"Archivierungsergebnisse","organizer.restoreResult":"Wiederherstellungsergebnisse","organizer.deleteResult":"L\xF6schergebnisse","organizer.undoResult":"R\xFCckg\xE4ngig-Ergebnisse","organizer.favorite":"Favorit","organizer.unfavorite":"Aus Favoriten entfernen","organizer.favoritesOnly":"Nur Favoriten","organizer.reloadFavorites":"Favoriten neu laden","organizer.idleDays":"Inaktive Tage","organizer.preview":"Inaktive Archive in der Vorschau anzeigen ({n})","organizer.rules":"Filtert nach letzter Aktivit\xE4t und aktuellen Listenfiltern. Schlie\xDFt Favoriten, ge\xF6ffnete, laufende und wartende Sitzungen aus.","organizer.progress":"Stapelverarbeitungsfortschritt","organizer.progressCount":"Verarbeitet {done} / {total}","organizer.result":"Erfolgreich {succeeded} \xB7 \xDCbersprungen {skipped} \xB7 Fehlgeschlagen {failed}","organizer.failureDetails":"Fehlerdetails","organizer.refreshError":"Ergebnisse beibehalten, aber Aktualisierung fehlgeschlagen: {detail}","organizer.retry":"Verbleibende {n} wiederholen","organizer.undo":"Diesen Archivierungsstapel r\xFCckg\xE4ngig machen ({n})","organizer.undoHint":"Nur der letzte Archivierungsstapel bleibt erhalten, solange diese Seite ge\xF6ffnet ist. Schlie\xDFen oder Aktualisieren setzt die R\xFCckg\xE4ngig-Option zur\xFCck. Gel\xF6schte Sitzungen k\xF6nnen nicht wiederhergestellt werden.","organizer.idleConfirm":"Kandidaten pr\xFCfen und ggf. abw\xE4hlen. Favoriten und aktive Sitzungen werden vor der Archivierung erneut gepr\xFCft.","organizer.manualConfirm":"Nur die unten markierten Sitzungen werden archiviert. Sie k\xF6nnen diesen Stapel anschlie\xDFend r\xFCckg\xE4ngig machen.","organizer.orphanTitle":"{n} verwaiste Subagenten gefunden","organizer.orphanDesc":"\xDCbergeordnete Sitzungen wurden extern gel\xF6scht. Diese Subagenten sind in normalen Chatlisten ausgeblendet und belegen ca. {size} Speicherplatz. Das L\xF6schen kann nicht r\xFCckg\xE4ngig gemacht werden.","organizer.cleanOrphans":"Alle verwaisten bereinigen","organizer.cleaning":"Wird bereinigt\u2026","organizer.orphanCleanSuccess":"{n} verwaiste Subagenten-Sitzungen erfolgreich bereinigt."},sa={"organizer.cacheMissing":"Ignorados: {n} (registro original n\xE3o encontrado)","organizer.cacheFailure.lookup":"Localizar o registro original","organizer.cacheFailure.read":"Ler o registro original","organizer.cacheFailure.save":"Confirmar a grava\xE7\xE3o do cache","organizer.cacheFailure.request":"Solicitar a reconstru\xE7\xE3o","organizer.cacheCopyFailures":"Copiar detalhes dos erros","organizer.cacheCopied":"Detalhes dos erros copiados","organizer.cacheTitle":"{n} sess\xF5es encontradas sem cache de lista utiliz\xE1vel","organizer.cacheDesc":"Verifica cabe\xE7alhos e caches oficiais para sess\xF5es normais de espa\xE7o de trabalho, n\xE3o agrupadas e arquivadas. Ao clicar, l\xEA registros sequencialmente e reconstr\xF3i caches oficiais. Pula sess\xF5es ativas; nunca abre sess\xF5es, n\xE3o chama modelos nem altera arquivos ou agendamentos. Tempo limite esgotado indica persist\xEAncia n\xE3o confirmada e pode ser repetido.","organizer.cacheRebuild":"Reconstruir cache de lista","organizer.cacheRebuilding":"Reconstruindo\u2026","organizer.cacheRetry":"Repetir {n} com falha","organizer.cacheCheck":"Atualizar listas e verificar novamente","organizer.cacheError":"Falha na verifica\xE7\xE3o do cache: {detail}","organizer.dismiss":"Conclu\xEDdo","organizer.feedback":"Feedback da opera\xE7\xE3o","organizer.allSessions":"Todas as sess\xF5es","organizer.favoriteFilter":"Filtro de favoritos","organizer.archiveResult":"Resultados do arquivamento","organizer.restoreResult":"Resultados da restaura\xE7\xE3o","organizer.deleteResult":"Resultados da exclus\xE3o","organizer.undoResult":"Resultados de desfeitas","organizer.favorite":"Favorito","organizer.unfavorite":"Remover dos favoritos","organizer.favoritesOnly":"Apenas favoritos","organizer.reloadFavorites":"Recarregar favoritos","organizer.idleDays":"Dias ociosos","organizer.preview":"Pr\xE9via de arquivos ociosos ({n})","organizer.rules":"Filtra por \xFAltima atividade e filtros de lista atuais. Exclui favoritos, sess\xF5es abertas, em execu\xE7\xE3o ou em espera.","organizer.progress":"Progresso do lote","organizer.progressCount":"Processadas {done} / {total}","organizer.result":"Sucesso {succeeded} \xB7 Ignoradas {skipped} \xB7 Falhas {failed}","organizer.failureDetails":"Detalhes das falhas","organizer.refreshError":"Resultados mantidos, mas a atualiza\xE7\xE3o da lista falhou: {detail}","organizer.retry":"Repetir {n} restantes","organizer.undo":"Desfazer este lote de arquivamento ({n})","organizer.undoHint":"Apenas o \xFAltimo lote de arquivamento \xE9 mantido enquanto esta p\xE1gina estiver aberta. Fechar ou atualizar limpa a op\xE7\xE3o de desfazer. Sess\xF5es exclu\xEDdas n\xE3o podem ser restauradas.","organizer.idleConfirm":"Revise e desmarque candidatos. Favoritos e sess\xF5es ativas s\xE3o verificados novamente antes do arquivamento.","organizer.manualConfirm":"Apenas as sess\xF5es marcadas abaixo ser\xE3o arquivadas. Voc\xEA pode desfazer este lote depois.","organizer.orphanTitle":"{n} subagentes \xF3rf\xE3os encontrados","organizer.orphanDesc":"Sess\xF5es principais foram exclu\xEDdas externamente. Estes subagentes est\xE3o ocultos das listas de bate-papo normais e ocupam ~{size} de espa\xE7o em disco. A exclus\xE3o n\xE3o pode ser desfeita.","organizer.cleanOrphans":"Limpar todos os \xF3rf\xE3os","organizer.cleaning":"Limpando\u2026","organizer.orphanCleanSuccess":"{n} sess\xF5es de subagentes \xF3rf\xE3os limpas com sucesso."};var bt=Function("return globalThis.__dshArchiveReactDOM")(),na=Function("return globalThis.__dshArchiveReactDOMClient")(),aa=bt.createPortal,jo=bt.flushSync,_o=na?.createRoot,Fo=na?.hydrateRoot,Mo=bt.findDOMNode,Do=bt.unmountComponentAtNode,Po=bt.unstable_batchedUpdates,No=bt.version;function fi(t){var a={exports:{}},o=a.exports;Object.defineProperty(o,Symbol.toStringTag,{value:"Module"});let n=t("react/jsx-runtime"),c=t("react"),p=t("@deepseek-ai/dsh-client-ui-primitives");function b(r){try{return typeof r("contextMenus")?.register=="function"}catch{return!1}}e(b,"hasNativeContextMenuService");function z(){let r=p;return!!(r?.MenuSurface&&r?.MenuItemButton)}e(z,"hasMoveMenuPrimitives");function k(r,s){return r.filter(i=>!i.sessionIds?.includes(s))}e(k,"movableWorkspaces");function B({open:r,onClose:s,title:i,description:u,footer:m,children:v,className:x,width:y,portalToBody:j=!1,closeLabel:N,t:_}){let L=c.useRef(null),D=c.useCallback(()=>L.current?.closest(".dsham_settings")??document.body,[]),[h,ee]=c.useState(null);c.useEffect(()=>{if(!r){ee(null);return}ee(j?typeof document<"u"?document.body:null:D())},[r,D,j]),c.useEffect(()=>{if(!r)return;let gr=e(Xe=>{Xe.key==="Escape"&&(Xe.preventDefault(),Xe.stopPropagation(),"stopImmediatePropagation"in Xe&&typeof Xe.stopImmediatePropagation=="function"&&Xe.stopImmediatePropagation(),s())},"onKey");return window.addEventListener("keydown",gr,!0),()=>window.removeEventListener("keydown",gr,!0)},[r,s]);let Ae=N||_("common.close"),de=(0,n.jsxs)("div",{className:"dsham_modalRoot",role:"presentation",children:[(0,n.jsx)("div",{className:"dsham_modalMask",onClick:s}),(0,n.jsxs)("div",{role:"dialog","aria-modal":!0,"aria-label":typeof i=="string"?i:void 0,className:da("dsham_modalDialog",x),style:{width:y??560},children:[(0,n.jsxs)("div",{className:"dsham_modalHeader",children:[(0,n.jsx)("h2",{title:typeof i=="string"?i:void 0,children:i}),(0,n.jsx)("button",{type:"button",className:"dsham_modalClose",onClick:s,"aria-label":Ae,title:Ae,children:(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:14,height:14,fill:"none",stroke:"currentColor",strokeWidth:1.5,strokeLinecap:"round","aria-hidden":"true",children:(0,n.jsx)("path",{d:"M3.5 3.5l9 9M12.5 3.5l-9 9"})})})]}),u!=null&&(0,n.jsx)("p",{children:u}),v!=null&&(0,n.jsx)("div",{className:"dsham_modalBody",children:v}),m!=null&&(0,n.jsx)("div",{className:"dsham_modalFooter",children:m})]})]});return(0,n.jsxs)(n.Fragment,{children:[(0,n.jsx)(H,{refObject:L,getContainer:D}),r&&h?aa(de,h):null]})}e(B,"SettingsModal");function H({refObject:r,getContainer:s}){return(0,n.jsx)("span",{hidden:!0,ref:r,"data-get-container":s})}e(H,"SettingsModalAnchor");function f({variant:r="outline",icon:s,children:i,className:u,disabled:m,title:v,onClick:x,"aria-label":y,"aria-pressed":j,"aria-expanded":N,"aria-haspopup":_}){return(0,n.jsx)(p.Button,{variant:r,size:"sm",className:u,disabled:m,title:v,onClick:x,"aria-label":y,"aria-pressed":j,"aria-expanded":N,"aria-haspopup":_,icon:s,children:i})}e(f,"settingsButton");function S({variant:r="outline",danger:s=!1,disabled:i,onClick:u,children:m}){return(0,n.jsx)(p.Button,{variant:s?"outline":r,className:s?"dsham_btnDanger":void 0,disabled:i,onClick:u,children:m})}e(S,"modalFooterButton");function I(r,s){let i={className:r?"dsham_archiveTabsLocked":void 0,children:s};return r&&(i.inert=""),i}e(I,"tabsShell");let T=Yn(c,p.Button),{HighlightedText:W,useArchiveSearch:O,useArchivePreview:q,DiscoveryFilters:ye,SearchStatus:Ge,PreviewContent:Se}=Rn(c,{Button:p.Button,SegmentedControl:p.SegmentedControl}),je={parse(r){if(typeof r!="string"||r.length===0)throw new TypeError(`sessionId must be a non-empty string, got ${String(r)}`);return r}},Ce={parse(r){let s=ae(r);if(typeof s!="object"||s===null||Array.isArray(s))throw new TypeError("result must be an object");let i=s.archivedSessionIds;if(!Array.isArray(i)||i.some(u=>typeof u!="string"))throw new TypeError("archivedSessionIds must be a string array");return s}},xr={parse(r){let s=ae(r);if(typeof s!="object"||s===null||Array.isArray(s)||s.deleted!==!0)throw new TypeError("deleted must be true");return s}},ze={parse(r){let s=ae(r);if(typeof s!="object"||s===null||Array.isArray(s))throw new TypeError("target must be an object");if(s.scope==="all"||s.scope==="ungrouped"||s.scope==="workspace"&&typeof s.workspaceId=="string"&&s.workspaceId.length>0||s.scope==="sessions"&&Array.isArray(s.sessionIds)&&s.sessionIds.length>0&&s.sessionIds.every(i=>typeof i=="string"&&i.length>0))return s;throw new TypeError("target.scope must be all, ungrouped, workspace with a non-empty workspaceId, or sessions with non-empty sessionIds")}},Y={parse(r){let s=ae(r);if(typeof s!="object"||s===null||Array.isArray(s))throw new TypeError("result must be an object");for(let i of["requestedSessionIds","deletedSessionIds","skippedSessionIds"])if(!Array.isArray(s[i])||s[i].some(u=>typeof u!="string"))throw new TypeError(`${i} must be a string array`);if(!Array.isArray(s.failures)||s.failures.some(i=>typeof i!="object"||i===null||typeof i.sessionId!="string"||typeof i.message!="string"))throw new TypeError("failures must contain sessionId/message objects");return s}},jr={parse(r){let s=ae(r);if(typeof s!="object"||s===null||Array.isArray(s)||!Array.isArray(s.items))throw new TypeError("result.items must be an array");if(s.items.some(i=>typeof i!="object"||i===null||typeof i.sessionId!="string"||typeof i.createdAt!="number"||!Number.isFinite(i.createdAt)))throw new TypeError("items must contain sessionId/createdAt objects");return s}},Lr={parse(r){let s=ae(r);if(!s||typeof s.sessionId!="string"||!s.sessionId||typeof s.targetWorkspaceId!="string"||!s.targetWorkspaceId)throw new TypeError("sessionId and targetWorkspaceId must be non-empty strings");return{sessionId:s.sessionId,targetWorkspaceId:s.targetWorkspaceId}}},Or={parse(r){let s=ae(r);if(!s||s.ok!==!0)throw new TypeError("session move result must be ok: true");return s}};function Ne(r,s){return{mode:"strict",typeSymbol:r,create:e(()=>s,"create"),schema:s}}e(Ne,"strictCodec");let dr={package:"@michengai/dsh-archive-manager",descriptors:[...Kn(),...An(),...Bn(),{id:"@michengai/dsh-archive-manager#workspaceRegistry/unarchiveSession",service:"workspaceRegistry",namespace:"workspaceRegistry",method:"unarchiveSession",invocation:{kind:"direct"},parameters:[{name:"sessionId",wire:"sessionId",source:"json",codec:Ne("@deepseek-ai/dsh-session/types#SessionId",je)}],result:Ne("@michengai/dsh-archive-manager/types#ArchivedSessionIds",Ce),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}},{id:"@michengai/dsh-archive-manager#workspaceRegistry/deleteSession",service:"workspaceRegistry",namespace:"workspaceRegistry",method:"deleteSession",invocation:{kind:"direct"},parameters:[{name:"sessionId",wire:"sessionId",source:"json",codec:Ne("@deepseek-ai/dsh-session/types#SessionId",je)}],result:Ne("@michengai/dsh-archive-manager/types#Deleted",xr),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}},{id:"@michengai/dsh-archive-manager#workspaceRegistry/deleteArchivedSessions",service:"workspaceRegistry",namespace:"workspaceRegistry",method:"deleteArchivedSessions",invocation:{kind:"direct"},parameters:[{name:"target",wire:"target",source:"json",codec:Ne("@michengai/dsh-archive-manager/types#ArchivedBatchTarget",ze)}],result:Ne("@michengai/dsh-archive-manager/types#DeletedBatch",Y),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}},{id:"@michengai/dsh-archive-manager#workspaceRegistry/archivedSessionMetadata",service:"workspaceRegistry",namespace:"workspaceRegistry",method:"archivedSessionMetadata",invocation:{kind:"direct"},parameters:[],result:Ne("@michengai/dsh-archive-manager/types#ArchivedSessionMetadata",jr),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}},{id:"@michengai/dsh-archive-manager#workspaceRegistry/diagnoseOrphanSubagents",service:"workspaceRegistry",namespace:"workspaceRegistry",method:"diagnoseOrphanSubagents",invocation:{kind:"direct"},parameters:[],result:Ne("@michengai/dsh-archive-manager/types#OrphanSubagentDiagnosis",{parse(r){let s=ae(r);if(!s||typeof s.count!="number"||!Array.isArray(s.items)||typeof s.totalSizeBytes!="number")throw new TypeError("invalid orphan subagent diagnosis");return s}}),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}},{id:"@michengai/dsh-archive-manager#workspaceRegistry/cleanOrphanSubagents",service:"workspaceRegistry",namespace:"workspaceRegistry",method:"cleanOrphanSubagents",invocation:{kind:"direct"},parameters:[{name:"target",wire:"target",source:"json",acceptsUndefined:!0,codec:Ne("@michengai/dsh-archive-manager/types#CleanOrphanTarget",{parse(r){if(r==null)return{};let s=ae(r);if(!s)throw new TypeError("target must be an object");if(s.sessionIds!==void 0&&(!Array.isArray(s.sessionIds)||s.sessionIds.some(i=>typeof i!="string")))throw new TypeError("sessionIds must be an array of strings");return s}})}],result:Ne("@michengai/dsh-archive-manager/types#CleanOrphanResult",{parse(r){let s=ae(r);if(!s||!Array.isArray(s.cleanedSessionIds)||!Array.isArray(s.skippedSessionIds)||!Array.isArray(s.failures))throw new TypeError("invalid orphan subagent clean result");return s}}),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}},{id:"@michengai/dsh-archive-manager#workspaceRegistry/moveSessionToWorkspace",service:"workspaceRegistry",namespace:"workspaceRegistry",method:"moveSessionToWorkspace",invocation:{kind:"direct"},parameters:[{name:"input",wire:"input",source:"json",codec:Ne("@michengai/dsh-archive-manager/types#SessionMoveInput",Lr)}],result:Ne("@michengai/dsh-archive-manager/types#SessionMoveResult",Or),sourceLocation:{file:"@michengai/dsh-archive-manager/lib/workspace.js",line:1,column:1}}]};function P(r,s){if(typeof document>"u")return;let i=document.querySelector("style[data-plugin-css="+JSON.stringify(r)+"]");if(i!==null){i.textContent!==s&&(i.textContent=s);return}let u=document.createElement("style");u.dataset.plugin="@michengai/dsh-archive-manager",u.dataset.pluginCss=r,u.textContent=s,document.head.appendChild(u)}e(P,"ensurePluginStyle");function Me(r){if(typeof document>"u")return;document.querySelector("style[data-plugin-css="+JSON.stringify(r)+"]")?.remove()}e(Me,"removePluginStyle"),P("dsh-archive-manager/DangerButton.css",".dsham_btnDanger:not(:disabled){color:var(--dsw-alias-state-error-primary,#ef7272);border-color:var(--dsw-alias-state-error-primary,#ef7272)}"),P("dsh-archive-manager/IconAction.css",".dsham_iconAction{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:22px!important;min-width:22px!important;height:22px!important;padding:0!important;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px)!important;background:transparent;color:var(--dsw-alias-label-secondary)}.dsham_iconAction:not(:disabled):hover{color:var(--dsw-alias-link,#4176e6)!important;border-color:var(--dsw-alias-link,#4176e6)!important}.dsham_iconAction.dsham_iconDanger{color:var(--dsw-alias-state-error-primary,#ef7272)!important;border-color:var(--dsw-alias-state-error-primary,#ef7272)!important}.dsham_iconAction.dsham_iconDanger:not(:disabled):hover{color:var(--dsw-alias-state-error-primary,#ef7272)!important;border-color:var(--dsw-alias-state-error-primary,#ef7272)!important}.dsham_iconAction svg{width:16px!important;height:16px!important;flex:none!important}"),P("dsh-archive-manager/Modal.css",".dsham_modalRoot{position:fixed;inset:0;z-index:1200;display:grid;place-items:center;padding:24px}.dsham_modalMask{position:absolute;inset:0;background:var(--dsw-alias-bg-mask-1,rgb(0 0 0 / 45%));backdrop-filter:var(--dsw-mask-blur,blur(16px));-webkit-backdrop-filter:var(--dsw-mask-blur,blur(16px))}.dsham_modalDialog{position:relative;display:flex;flex-direction:column;gap:12px;box-sizing:border-box;max-width:calc(100vw - 48px);max-height:min(85vh,760px);padding:22px 24px 20px;overflow:hidden;border:1px solid var(--dsw-alias-border-l1,rgba(128,128,128,.2));border-radius:var(--dsw-radius-panel,28px);background-color:var(--dsw-alias-surface-overlay,var(--dsw-alias-bg-base,Canvas));background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-surface-overlay,Canvas));backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent,0 16px 40px rgb(0 0 0 / 24%))}.dsham_modalHeader{display:flex;align-items:center;justify-content:space-between;gap:12px;flex:none}.dsham_modalHeader h2,.dsham_modalDialog h2{margin:0;font-size:16px;line-height:24px;font-weight:600;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}.dsham_modalClose{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:28px;height:28px;padding:0;border:none;border-radius:var(--dsw-radius-sm,6px);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:none;transition:background-color .15s ease,color .15s ease}.dsham_modalClose:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}.dsham_modalClose svg{display:block;width:14px;height:14px}.dsham_modalDialog>p{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px}.dsham_modalBody{display:flex;flex-direction:column;gap:12px;flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain}.dsham_modalFooter{display:flex;flex:none;align-items:center;justify-content:flex-end;gap:8px}.dsham_modalWide{width:min(900px,calc(100vw - 48px))!important;max-height:min(88vh,820px)!important}.dsham_modalWide .dsham_modalBody{overflow:hidden}.dsham_modalWide .dsham_previewMessages{max-height:none;flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain}"),P("dsh-archive-manager/SidebarPopover.css",".dsham_sidebarCardRoot{position:fixed;inset:0;z-index:1200;pointer-events:none}.dsham_sidebarCardBackdrop{position:fixed;inset:0;pointer-events:auto;background:transparent}.dsham_sidebarCard{position:fixed;pointer-events:auto;box-sizing:border-box;width:290px;max-height:calc(100vh - 32px);overflow-y:auto;padding:16px 18px 14px;border-radius:var(--dsw-radius-lg,14px);background:var(--dsw-menu-surface-fill);backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter,blur(40px) saturate(150%));border:none;box-shadow:var(--dsw-elevation-prominent);color:var(--dsw-alias-label-primary);display:flex;flex-direction:column;gap:8px}.dsham_sidebarCardTitle{margin:0;font-size:14px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-primary)}.dsham_sidebarCardDesc{margin:0;font-size:13px;line-height:18px;color:var(--dsw-alias-label-secondary)}.dsham_sidebarCardError{margin-top:2px;font-size:12px;line-height:16px;color:var(--dsw-alias-state-error-primary,#ef7272);white-space:pre-line}.dsham_sidebarCardFooter{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:10px}.dsham_sidebarCardBtn{border:none;background:transparent;padding:5px 12px;border-radius:var(--dsw-radius-sm,6px);font:inherit;font-size:13px;font-weight:500;line-height:18px;cursor:pointer;transition:background-color .15s ease,opacity .15s ease}.dsham_sidebarCardBtnCancel{color:var(--dsw-alias-label-primary)}.dsham_sidebarCardBtnCancel:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.dsham_sidebarCardBtnDanger{color:var(--dsw-alias-state-error-primary,#ef7272)}.dsham_sidebarCardBtnDanger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger,#f25a5a26)}.dsham_sidebarCardBtn:disabled{opacity:.4;cursor:default}"),P("dsh-archive-manager/MoveSubmenu.css",`.dsham_moveSessionWrap{position:relative}
.dsham_moveSubmenu{position:fixed;z-index:1100;min-width:160px;max-width:280px;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;padding:4px;display:flex;flex-direction:column;gap:0;border:none;border-radius:var(--dsw-radius-lg,14px);box-shadow:var(--dsw-elevation-prominent,0 6px 20px rgba(0,0,0,.45));color:var(--dsw-alias-label-primary,#ededed);isolation:isolate}
.dsham_moveSubmenu::before{content:'';position:absolute;top:0;bottom:0;left:-6px;width:8px}
.dsham_moveSubmenu[data-dsham-side="left"]::before{left:auto;right:-6px}
.dsham_moveSubmenu::-webkit-scrollbar{width:0px;height:0px;display:none}
.dsham_moveSubmenu{scrollbar-width:none;-ms-overflow-style:none}
.dsham_moveSubmenuEmpty{padding:8px 10px;font-size:12px;color:var(--dsw-alias-label-tertiary,#888)}`),P("dsh-archive-manager/WorkspaceMenuGroup.css",'div:has([data-dsham-archive-icon]) + div[role="separator"],div:has([data-dsham-archive-icon]) + div[class*="separator"],div:has(svg[data-dsham-archive-icon]) + div[role="separator"],div:has(svg[data-dsham-archive-icon]) + [class*="separator"]{display:none!important}');let A="M8 1.75l1.934 3.918 4.324.628-3.129 3.05.738 4.306L8 11.618l-3.867 2.034.738-4.306-3.129-3.05 4.324-.628L8 1.75z";function le(r){return r?'<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="'+A+'"/></svg>':'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="'+A+'"/></svg>'}e(le,"starSvg");function Ze(r){return!!r?.querySelector("[data-state]")}e(Ze,"resolveRowHasStatus");let Gr="[data-row-key^='session:']{position:relative}.dsham_starSlot{display:none;position:absolute;left:calc(8px + var(--dsh-workspace-indent,0px));inset-inline-start:calc(8px + var(--dsh-workspace-indent,0px));top:50%;transform:translateY(-50%);align-items:center;justify-content:center;box-sizing:border-box;width:16px;height:20px;z-index:1;pointer-events:none}.dsham_starSlot[data-favorited='true']{display:inline-flex;pointer-events:auto}[data-row-key^='session:'][data-dsham-favorited='true']:not([data-dsham-has-status='true'])>span:first-child:not(:has([data-state])){opacity:0}[data-row-key^='session:'][data-dsham-has-status='true']>span:first-child,[data-row-key^='session:']>span:first-child:has([data-state]){opacity:1}[data-row-key^='session:'][data-dsham-has-status='true'] .dsham_starSlot,[data-row-key^='session:']:has(>span:first-child [data-state]) .dsham_starSlot{width:10px;height:10px;top:auto;bottom:3px;left:calc(15px + var(--dsh-workspace-indent,0px));inset-inline-start:calc(15px + var(--dsh-workspace-indent,0px));transform:none}[data-row-key^='session:'][data-dsham-has-status='true'] .dsham_rowStar,[data-row-key^='session:']:has(>span:first-child [data-state]) .dsham_rowStar{width:10px;height:10px}[data-row-key^='session:'][data-dsham-has-status='true'] .dsham_rowStar svg,[data-row-key^='session:']:has(>span:first-child [data-state]) .dsham_rowStar svg{width:10px;height:10px;filter:drop-shadow(0 0 1px rgba(0,0,0,0.85))}.dsham_rowStar{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:16px;height:16px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;flex:none;border-radius:var(--dsw-radius-xs,4px)}.dsham_starSlot[data-favorited='true'] .dsham_rowStar{color:#e8b931}.dsham_rowStar svg{display:block;width:16px;height:16px;flex:none}",Dt="[data-row-key^='session:']:hover .dsham_starSlot{display:inline-flex;pointer-events:auto}[data-row-key^='session:']:hover>span:first-child:not(:has([data-state])){opacity:0}";P("dsh-archive-manager/RowFavorite.css",Gr);let Pt="dsh-archive-manager:workspace-favorites-only",ur="data-dsham-favorites-hidden",it="data-dsham-favorites-only",te="dsham_rowStar",De="dsham_starSlot",hr=["\u4EC5\u663E\u793A\u5DF2\u5F52\u6863","Archived only","\u30A2\u30FC\u30AB\u30A4\u30D6\u306E\u307F","S\xF3lo archivado","Archiv\xE9 uniquement","Nur archiviert","\u0422\u043E\u043B\u044C\u043A\u043E \u0432 \u0430\u0440\u0445\u0438\u0432\u0435","Somente arquivado","\u0422\u043E\u043B\u044C\u043A\u043E \u0430\u0440\u0445\u0438\u0432\u043D\u044B\u0435"],ot=["\u8DDF\u968F\u5168\u5C40","Follow global","\u8DDF\u96A8\u5168\u57DF","\u8DDF\u96A8\u5168\u5C40","\u5168\u4F53\u306B\u5F93\u3046","Global folgen","Suivre le global","Seguir global","\u0421\u043B\u0435\u0434\u043E\u0432\u0430\u0442\u044C \u0433\u043B\u043E\u0431\u0430\u043B\u044C\u043D\u044B\u043C"];P("dsh-archive-manager/FavoritesFilter.css",`[data-dsham-favorites-hidden='true']{display:none!important}button[data-dsham-favorites-only='true'][data-active='true']::after{content:"\\2713";margin-left:auto;padding-left:12px;font-size:12px;line-height:1;color:var(--dsw-alias-state-business-primary,#3b82f6)}`);function ia(){try{return window.localStorage.getItem(Pt)==="1"}catch{return!1}}e(ia,"readWorkspaceFavoritesOnly");function oa(r){try{window.localStorage.setItem(Pt,r?"1":"0")}catch{}}e(oa,"writeWorkspaceFavoritesOnly");function Cs(r,s){let i=e(v=>s.favorites.has(v)||s.sessions?.[v]?.blank===!0,"visibleSession"),u=new Map,m=null;for(let v of r){if(v.startsWith("workspace:")){m=v,u.set(v,!1);continue}v.startsWith("session:")&&m!==null&&i(v.slice(8))&&u.set(m,!0)}return r.map(v=>v.startsWith("session:")?i(v.slice(8)):v.startsWith("workspace:")?u.get(v)===!0||s.groupHasFavorite?.(v.slice(10))===!0:!v.startsWith("overflow:"))}e(Cs,"favoritesOnlyVisibility");function As(r,s){let i=new Map,u=new Set;for(let v of s){let x=!1;for(let y of v.sessionIds)u.add(y),r.has(y)&&(x=!0);i.set(v.workspaceId,x)}let m=!1;for(let v of r)if(!u.has(v)){m=!0;break}return v=>v===""||v==="ungrouped"?m:i.get(v)===!0}e(As,"favoriteGroupPredicate");function Es(r,s,i,u){let m={dispose:e(()=>{},"dispose"),setFavoriteStarEnabled:e(E=>{},"setFavoriteStarEnabled"),isFavoriteStarEnabled:e(()=>!0,"isFavoriteStarEnabled"),setFavoriteStarMode:e(E=>{},"setFavoriteStarMode"),getFavoriteStarMode:e(()=>"all","getFavoriteStarMode")};if(typeof document>"u"||typeof document.addEventListener!="function"||typeof MutationObserver>"u")return m;let v=ia(),x=e(E=>E==="all"||E==="favorites"||E==="none"?E:E===!1?"none":"all","resolveStarMode"),y=typeof u=="function"?x(u()):"all",j=!1,N=!1,_=e(()=>{y==="all"?P("dsh-archive-manager/RowFavorite.css",Gr+Dt):y==="favorites"?P("dsh-archive-manager/RowFavorite.css",Gr):Me("dsh-archive-manager/RowFavorite.css")},"updateStarStyle");_();let L=e(E=>{let Z=E;Z?.detail?.mode==="all"||Z?.detail?.mode==="favorites"||Z?.detail?.mode==="none"?y=Z.detail.mode:typeof Z?.detail?.enabled=="boolean"?y=Z.detail.enabled?"all":"none":typeof u=="function"&&(y=x(u())),_(),sr()},"onStarToggle");typeof window<"u"&&typeof window.addEventListener=="function"&&window.addEventListener("dsham-favorite-star-toggle",L);let D=0,h=200,ee=null,Ae=new Set,de=e(E=>{if(y==="none"){for(let M of E)Array.from(M.children).find(he=>he.classList.contains(De))?.remove(),M.removeAttribute("data-dsham-favorited"),M.removeAttribute("data-dsham-has-status");return}let Z=s.getSnapshot();for(let M of E){let oe=M.getAttribute("data-row-key")??"";if(!oe.startsWith("session:"))continue;let he=oe.slice(8),ve=Array.from(M.children).find(qe=>qe.classList.contains(De))??null,ne=Array.from(M.children).find(qe=>qe.tagName==="SPAN"&&Array.from(qe.classList).some(me=>me==="slot"||me.endsWith("_slot")))??null;if(ne===null){ve?.remove(),M.removeAttribute("data-dsham-favorited"),M.removeAttribute("data-dsham-has-status");continue}if(!Z.ready){ve?.remove(),M.removeAttribute("data-dsham-favorited"),M.removeAttribute("data-dsham-has-status");continue}let pe=Z.ids.has(he);if(y==="favorites"&&!pe){ve?.remove(),M.removeAttribute("data-dsham-favorited"),M.removeAttribute("data-dsham-has-status");continue}ve!==null&&(ve.parentElement!==M||ve.nextElementSibling!==null)&&M.appendChild(ve),ve===null&&(ve=document.createElement("span"),ve.className=De,M.appendChild(ve)),ve.dataset.sessionId=he,Ze(ne)?M.setAttribute("data-dsham-has-status","true"):M.removeAttribute("data-dsham-has-status");let Ke=ve.querySelector("."+te);if(Ke===null&&(Ke=document.createElement("button"),Ke.type="button",Ke.className=te,Ke.addEventListener("click",qe=>{qe.preventDefault(),qe.stopPropagation(),s.toggle(ve?.dataset.sessionId??"")}),ve.appendChild(Ke)),pe?M.setAttribute("data-dsham-favorited","true"):M.removeAttribute("data-dsham-favorited"),ve.dataset.favorited===String(pe))continue;let Br=i()(pe?"organizer.unfavorite":"organizer.favorite");ve.dataset.favorited=String(pe),Ke.setAttribute("aria-pressed",String(pe)),Ke.setAttribute("aria-label",Br),Ke.title=Br,Ke.innerHTML=le(pe)}},"ensureRowStars"),gr=e(E=>{let Z=s.getSnapshot();if(!v||!Z.ready){for(let ne of E)ne.hasAttribute(ur)&&ne.removeAttribute(ur);D=0,ee=null,Ae.clear();return}let M=E.map(ne=>ne.getAttribute("data-row-key")??""),oe=As(Z.ids,r.workspaces.list?.getSnapshot?.()?.items??[]),he=Cs(M,{favorites:Z.ids,sessions:r.sessions.list?.getSnapshot?.()?.byId,groupHasFavorite:oe});ee!==null&&(E.length<=ee.rows&&Ae.add(ee.key),ee=null);let ve=!1;if(D<h)for(let ne=0;ne<E.length;ne+=1){let pe=E[ne],Sr=M[ne];if(!Sr.startsWith("overflow:")||pe.getAttribute("aria-expanded")!=="false")continue;let Ke=Sr.slice(9);if(!(Ae.has(Ke)||!oe(Ke))){try{pe.click(),D+=1,ee={key:Ke,rows:E.length},ve=!0}catch(Br){console.warn("archive-manager: favorites-only expand failed",Br)}break}}for(let ne=0;ne<E.length;ne+=1){let pe=E[ne];he[ne]?pe.hasAttribute(ur)&&pe.removeAttribute(ur):pe.setAttribute(ur,"true")}ve&&sr()},"applyVisibility"),Xe=e(E=>!!(typeof E.matches=="function"&&E.matches("[data-context-menu], [data-contextual]")||E.hasAttribute("data-context-menu")||E.hasAttribute("data-contextual")||E.closest?.("[data-context-menu], [data-contextual]")||E.hasAttribute("data-submenu-layout")||typeof E.style?.getPropertyValue=="function"&&E.style.getPropertyValue("--dsh-submenu-parent")!==""||/(?:^|\s|_)submenu(?:$|\s|_)/i.test(E.className)||E.parentElement?.closest?.('[role="menu"]')||E.querySelector?.("button[data-menu-back]")||Array.from(E.querySelectorAll('button[role="menuitem"]')).some(M=>{let oe=M.textContent??"";return ot.some(he=>oe.includes(he))})),"isContextMenuOrSubmenu"),ct=e(E=>{let Z=E.parentElement;if(Z===null||Z.getAttribute("role")==="menu"||Z.getAttribute("role")==="menubar")return null;let M=Z.cloneNode(!0),oe=M.querySelector('button[role="menuitem"]');if(oe===null)return null;let he=Array.from(oe.querySelectorAll("span")),ve=he[0]??null,ne=he[he.length-1]??null;ve!==null&&(ve.innerHTML=le(!1)),ne!==null&&(ne.textContent=i()("organizer.favoritesOnly"));for(let pe of Array.from(oe.querySelectorAll("svg")))pe.closest("span")===null&&pe.remove();return oe.setAttribute(it,"true"),oe.setAttribute("role","menuitemcheckbox"),oe.dataset.active=String(v),oe.setAttribute("aria-checked",String(v)),oe.setAttribute("aria-label",i()("organizer.favoritesOnly")),oe.onclick=pe=>{pe.preventDefault(),pe.stopPropagation(),Ar(),document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:!0,cancelable:!0}))},M},"buildMenuRow"),Cr=e(()=>{if(!j){for(let E of Array.from(document.querySelectorAll("button["+it+"]")))E.dataset.active=String(v),E.setAttribute("aria-checked",String(v));for(let E of Array.from(document.querySelectorAll('[role="menu"]'))){if(Xe(E))continue;let Z=Array.from(E.querySelectorAll('button[role="menuitem"]')).find(he=>{if(he.closest?.('[role="menu"]')!==E)return!1;let ve=he.textContent??"";return hr.some(ne=>ve.includes(ne))});if(Z===void 0||E.querySelector("["+it+"]")!==null)continue;let M=Z.parentElement;if(M===null||M===E||M.getAttribute("role")==="menu"||M.getAttribute("role")==="menubar"||M.parentElement===null||typeof E.contains=="function"&&!E.contains(M.parentElement))continue;let oe=ct(Z);oe!==null&&M.parentElement?.insertBefore(oe,M.nextSibling)}}},"injectMenuRows"),Je=null,fr=null,sr=e(()=>{if(N||j)return;N=!0;let E=e(()=>{if(N=!1,Je=null,fr=null,j||typeof document>"u")return;let Z=Array.from(document.querySelectorAll("[data-row-key]"));Cr(),de(Z),gr(Z),s.getSnapshot().ready||lt()},"run");typeof requestAnimationFrame=="function"?fr=requestAnimationFrame(E):Je=setTimeout(E,16)},"schedulePass"),Ar=e(()=>{v=!v,et=20,D=0,ee=null,Ae.clear(),oa(v),sr()},"toggle"),er=null,et=20,lt=e(()=>{er!==null||j||et<=0||(et-=1,er=setTimeout(()=>{er=null,s.ensure(),sr()},600))},"scheduleRetry"),vr=new MutationObserver(E=>{qt(E,'[data-row-key], [role="menu"]')&&sr()});vr.observe(document.body,{childList:!0,subtree:!0}),s.ensure().catch(()=>{});let Le=[s.subscribe(()=>sr()),typeof r.sessions.list?.subscribe=="function"?r.sessions.list.subscribe(()=>sr()):null,typeof r.workspaces.list?.subscribe=="function"?r.workspaces.list.subscribe(()=>sr()):null].filter(E=>typeof E=="function");return sr(),{dispose(){j=!0,typeof window<"u"&&typeof window.removeEventListener=="function"&&window.removeEventListener("dsham-favorite-star-toggle",L),vr.disconnect();for(let E of Le)E();for(let E of Array.from(document.querySelectorAll("["+ur+"]")))E.removeAttribute(ur);for(let E of Array.from(document.querySelectorAll("["+it+"]")))E.parentElement?.remove();for(let E of Array.from(document.querySelectorAll("."+De)))E.remove();for(let E of Array.from(document.querySelectorAll("[data-dsham-favorited]")))E.removeAttribute("data-dsham-favorited");for(let E of Array.from(document.querySelectorAll("[data-dsham-has-status]")))E.removeAttribute("data-dsham-has-status");Je!==null&&(clearTimeout(Je),Je=null),fr!==null&&typeof cancelAnimationFrame=="function"&&(cancelAnimationFrame(fr),fr=null),er!==null&&(clearTimeout(er),er=null)},setFavoriteStarEnabled(E){y=E?"all":"none",_(),sr()},isFavoriteStarEnabled:e(()=>y!=="none","isFavoriteStarEnabled"),setFavoriteStarMode(E){y=E,_(),sr()},getFavoriteStarMode:e(()=>y,"getFavoriteStarMode")}}e(Es,"setupWorkspaceFavoritesOnly");function zs(){let r,s={ready:!1,ids:new Set,pending:new Set},i,u=0,m=new Set,v=e(y=>{s=y;for(let j of m)try{j()}catch(N){console.warn("archive-manager: favorite listener failed",N)}},"publish"),x=e((y,j)=>{let N=new Set(y);for(let h of s.pending)h!==j&&(s.ids.has(h)?N.add(h):N.delete(h));let _=new Set(s.pending);j!==void 0?_.delete(j):s.pending.size===0&&_.clear();let L=s.ids.size===N.size&&[...N].every(h=>s.ids.has(h)),D=s.pending.size===_.size&&[..._].every(h=>s.pending.has(h));L&&D&&s.ready||v({ready:!0,ids:N,pending:_})},"adopt");return{bind(y){r=y},subscribe(y){return m.add(y),()=>{m.delete(y)}},getSnapshot:e(()=>s,"getSnapshot"),adopt:e(y=>x(y),"adopt"),ensure(){return r===void 0||s.ready?Promise.resolve():i!==void 0?i:Date.now()<u?Promise.resolve():(i=r.favoriteSessions().then(y=>{x(y.favoriteSessionIds)}).catch(y=>{console.warn("archive-manager: load favorites failed, will retry",y),u=Date.now()+600}).finally(()=>{i=void 0}),i)},async toggle(y){if(r===void 0||!s.ready||s.pending.has(y))return;let j=s.ids.has(y),N=!j,_=new Set(s.ids);N?_.add(y):_.delete(y);let L=new Set(s.pending);L.add(y),v({ready:!0,ids:_,pending:L});try{let D=await r.setSessionFavorite({sessionId:y,favorite:N});if(!Array.isArray(D?.favoriteSessionIds))throw new TypeError("favorite response is missing favoriteSessionIds");x(D.favoriteSessionIds,y)}catch(D){console.warn("archive-manager: sidebar favorite toggle failed",D);let h=new Set(s.ids);j?h.add(y):h.delete(y);let ee=new Set(s.pending);ee.delete(y),v({ready:!0,ids:h,pending:ee})}}}}e(zs,"createFavoriteRowStore");function ca(){return(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:16,height:16,"aria-hidden":!0,focusable:"false",children:(0,n.jsx)("path",{fill:"currentColor",d:"M8 0a8 8 0 0 0-2.53 15.59c.4.074.547-.173.547-.385 0-.19-.007-.693-.01-1.36-2.226.484-2.695-1.073-2.695-1.073-.364-.924-.89-1.17-.89-1.17-.726-.496.055-.486.055-.486.803.056 1.225.824 1.225.824.714 1.223 1.872.87 2.328.665.072-.517.28-.87.508-1.07-1.777-.202-3.645-.888-3.645-3.956 0-.874.31-1.588.823-2.148-.083-.202-.357-1.017.078-2.12 0 0 .672-.215 2.2.82A7.65 7.65 0 0 1 8 4.8c.68.003 1.365.092 2.004.27 1.527-1.035 2.197-.82 2.197-.82.437 1.103.162 1.918.08 2.12.513.56.822 1.274.822 2.148 0 3.076-1.872 3.752-3.654 3.95.288.248.544.735.544 1.482 0 1.07-.01 1.932-.01 2.195 0 .214.144.463.55.384A8.001 8.001 0 0 0 8 0Z"})})}e(ca,"GithubMark16");function la(){let r=p,s=r.IconListPenOutlineMedium||r.IconListPenOutlineRegular||r.IconEditOutlineRegular;return(0,n.jsx)(s,{size:14})}e(la,"FeedbackIcon");function Nt({archiveSessions:r,archiveSession:s,sessionStore:i,workspaceStore:u,unarchiveSession:m,deleteSession:v,unarchiveSessions:x,deleteArchivedSessions:y,archivedSessionMetadata:j,openConversation:N,focusSessionWorkspace:_,viewState:L,close:D,t:h,diagnoseOrphanSubagents:ee,cleanOrphanSubagents:Ae,diagnoseSessionCaches:de,rebuildSessionCaches:gr,refreshCacheLists:Xe,searchSessionContent:ct,searchArchivedContent:Cr,previewArchivedSession:Je,favoriteSessions:fr,setSessionFavorite:sr,favoriteSync:Ar,organizeBatch:er,useSessionPendingInteraction:et,useSessionStatus:lt}){let vr=(0,c.useSyncExternalStore)(i.subscribe,i.getSnapshot),Le=(0,c.useSyncExternalStore)(u.subscribe,u.getSnapshot),[E,Z]=(0,c.useState)("archived"),M=E==="archived",[oe,he]=(0,c.useState)(null),[ve,ne]=(0,c.useState)(null),[pe,Sr]=(0,c.useState)(null),Ke=e((l,w=null)=>{G(null),Pe(null),U(!1),ne(w),he(l)},"requestArchive"),Br=e(()=>{J||(he(null),ne(null),G(null))},"closeArchive"),qe=(0,c.useRef)(!1),[me,Hr]=(0,c.useState)(null),wt=(0,c.useRef)(!1),[J,Qe]=(0,c.useState)(!1),[_r,G]=(0,c.useState)(null),[dt,Pe]=(0,c.useState)(null),ut=e(l=>{G(null),Pe(null),Hr(l)},"requestDelete"),[Fr,xt]=(0,c.useState)(L?.query??""),[pr,rt]=(0,c.useState)(L?.project??"all"),[Mr,kt]=(0,c.useState)(L?.sortBy??"updated"),[Ct,At]=(0,c.useState)({}),[Kr,Et]=(0,c.useState)(()=>new Set),Er=(0,c.useRef)(new Set),[wr,Ue]=(0,c.useState)([]),[qr,nr]=(0,c.useState)([]),[zr,ht]=(0,c.useState)(!1),[tt,Ut]=(0,c.useState)(!1),Dr=(0,c.useRef)(!1),[st,Tr]=(0,c.useState)(!1),[Pr,$r]=c.useState("content"),[vt,Vt]=c.useState(""),[Yr,Gt]=c.useState(""),[d,g]=(0,c.useState)(()=>new Set),[C,Q]=(0,c.useState)("30"),[ge,U]=(0,c.useState)(!1),[ie,Te]=(0,c.useState)(null),[fe,se]=(0,c.useState)(null),[Re,Oe]=(0,c.useState)([]),We=(0,c.useRef)(!1),V=(0,c.useRef)(null),X=ba(et??ga,lt??fa,typeof lt=="function"),F=(0,c.useRef)(X.pending);F.current=X.pending;let K=(0,c.useMemo)(()=>new Set(qr),[qr]),we=e(async()=>{if(fr)try{let l=await fr();nr(l.favoriteSessionIds),ht(!0),Ar?.adopt(l.favoriteSessionIds)}catch(l){ht(!1),G(Ve(l))}},"loadFavorites");(0,c.useEffect)(()=>{let l=!0;return fr&&fr().then(w=>{l&&(nr(w.favoriteSessionIds),ht(!0),Ar?.adopt(w.favoriteSessionIds))}).catch(w=>{l&&G(Ve(w))}),()=>{l=!1}},[fr]),(0,c.useEffect)(()=>{if(Ar)return Ar.subscribe(()=>{let l=Ar.getSnapshot();l.ready&&(nr([...l.ids]),ht(!0))})},[Ar]);let ce=e(async l=>{if(!(Dr.current||J||!zr)){Dr.current=!0,Ut(!0),G(null);try{let w=await sr({sessionId:l,favorite:!K.has(l)});nr(w.favoriteSessionIds),Ar?.adopt(w.favoriteSessionIds)}catch(w){G(Ve(w))}finally{Dr.current=!1,Ut(!1)}}},"toggleFavorite"),Ie=e(async(l,w,{idle:$=!1,retry:xe=!1}={})=>{if(!(We.current||Dr.current||Er.current.size>0||!er)){We.current=!0,Qe(!0),G(null),Pe(null),se(null),l==="archive"&&!xe&&Oe([]);try{let R=await er(l,w,{idleDays:$?Number(C):void 0,getPending:e(()=>F.current,"getPending"),onProgress:e(ke=>{Te(ke),l==="archive"&&ke.total>0&&ke.done>=ke.total&&(he(null),ne(null),U(!1))},"onProgress")});return se({...R,kind:l,tab:E}),V.current=R.remaining.length?{kind:l,ids:R.remaining,idle:$}:null,l==="archive"&&Oe(ke=>[...new Set([...ke,...R.succeeded])]),(l==="undo"||l==="restore"||l==="delete")&&Oe(ke=>ke.filter(lr=>!R.succeeded.includes(lr)&&!R.skipped.includes(lr))),Ue(ke=>ke.filter(lr=>!R.succeeded.includes(lr)&&!R.skipped.includes(lr))),l==="delete"&&nr(ke=>ke.filter(lr=>!R.succeeded.includes(lr))),R}catch(R){G(Ve(R))}finally{We.current=!1,Qe(!1),Te(null)}}},"executeBatch"),[be,Ee]=(0,c.useState)(null),[yr,$e]=(0,c.useState)({diagnosis:{count:0,items:[]},busy:!1,progress:null,result:null,error:null,refreshError:null}),ue=(0,c.useRef)(null);(0,c.useEffect)(()=>{if(!de||!gr||!Xe)return;let l=Hn({diagnose:de,rebuild:gr,refresh:Xe});ue.current=l;let w=l.subscribe(()=>{$e(l.snapshot())});return l.load(),()=>{w(),l.dispose(),ue.current=null}},[de,gr,Xe]),(0,c.useEffect)(()=>{ue.current?.snapshot().busy||ue.current?.load()},[Le.archivedSessionIds]);let re=e(async(l=!1)=>{if(!(J||We.current||!ue.current||ue.current.snapshot().busy)){We.current=!0,Qe(!0);try{await ue.current.run(l)}finally{We.current=!1,Be.current&&Qe(!1)}}},"runCacheRebuild"),[or,Ye]=(0,c.useState)(!1),ar=e(()=>{typeof ee=="function"&&ee().then(Ee).catch(l=>{console.warn("archive-manager: diagnose orphan subagents failed",l)})},"loadOrphans");(0,c.useEffect)(()=>{ar()},[Le.archivedSessionIds]);let _e=e(async()=>{if(!(or||typeof Ae!="function")){Ye(!0),G(null),Pe(null);try{let l=await Ae({});(l.cleanedSessionIds.length>0||l.skippedSessionIds.length>0)&&ar(),l.failures.length>0?(Pe(null),G(Ot(l.failures,h))):l.cleanedSessionIds.length>0&&(G(null),Pe(h("organizer.orphanCleanSuccess",{n:l.cleanedSessionIds.length})))}catch(l){G(Ve(l))}finally{Ye(!1)}}},"cleanOrphans"),Be=(0,c.useRef)(!0),rr=(0,c.useRef)(!1);(0,c.useEffect)(()=>(Be.current=!0,()=>{Be.current=!1}),[]);let Wr=e(async(l,w=!1)=>{if(J||rr.current)return;rr.current=!0,Qe(!0),G(null);let $=!1;try{await Wn({prepare:w?async xe=>{await _?.(xe)}:void 0,restore:e(async xe=>{await m(xe),$=!0},"restore"),open:e(async xe=>{await N(xe),Be.current&&D?.()},"open")},l.id,w,()=>Be.current)}catch(xe){if(!Be.current)return;if($){Z("unarchived");let R=Fe.find(ke=>ke.sessions.some(lr=>lr.id===l.id));R!==void 0&&rt(R.key)}G(qn(xe,h))}finally{rr.current=!1,Be.current&&Qe(!1)}},"viewConversation");(0,c.useEffect)(()=>{L&&Object.assign(L,{query:Fr,project:pr,sortBy:Mr})},[Fr,pr,Mr,L]);let Zr=(0,c.useMemo)(()=>M?Le.archivedSessionIds:Gs(vr.byId,Le.archivedSessionIds),[M,vr.byId,Le.archivedSessionIds]),Fe=(0,c.useMemo)(()=>Ks(vr.byId,Le.items,Zr,h("group.ungrouped")),[vr.byId,Le,Zr,h]),cr=e(l=>{J||Er.current.size>0||(Rr.close(),Z(l),Ue([]),he(null),ne(null),G(null),Pe(null),rt("all"),xt(""),l!=="archived"&&Mr==="archived"&&kt("updated"))},"switchTab"),nt=e(async(l,w=!1)=>{if(!(qe.current||J||!l?.length)){if(er){qe.current=!0;try{let $=await Ie("archive",l,{idle:w}),xe=$?.failures.map(R=>_s(R.sessionId,R.message)).find(R=>R!==void 0);if(xe!==void 0&&typeof s=="function"){let R=vr.byId[xe.sessionId];Sr({sessionId:xe.sessionId,title:R===void 0?xe.sessionId:tr(R,h),kinds:xe.kinds.join(", ")}),he(null),ne(null),G(null);return}$&&(he(null),ne(null),U(!1))}finally{qe.current=!1}return}qe.current=!0,Qe(!0),G(null),Pe(null);try{let $=await r(l);he(null),ne(null),$.archivedSessionIdsAdded.length>0&&Pe(h("archives.archiveSuccess",{n:$.archivedSessionIdsAdded.length})),$.failures&&$.failures.length>0?G(Ot($.failures,h)):(Ue([]),Z("archived"),rt("all"),xt(""))}catch($){let xe=js($);if(xe!==void 0&&typeof s=="function"){let R=vr.byId[xe.sessionId];Sr({sessionId:xe.sessionId,title:R===void 0?xe.sessionId:tr(R,h),kinds:xe.kinds.join(", ")}),he(null),ne(null),G(null)}else{let R=Bt($);G(R===void 0?h("archives.archiveBatchFailed",{detail:$ instanceof Error?$.message:String($)}):h("archives.archiveActive",{kinds:R.join(", ")}))}}finally{qe.current=!1,Qe(!1)}}},"performArchive"),zt=e(()=>nt(oe,ge),"confirmArchive"),Tt=e(async l=>{G(null),Pe(null);try{await yt(l.id),Be.current&&Pe(h("details.copied"))}catch(w){Be.current&&G(typeof mt(w)=="string"&&String(mt(w)).startsWith("copy.")?h(String(mt(w))):Ve(w))}},"copyId"),mr=(0,c.useMemo)(()=>$s(Fe,Mr,Ct,h,M?Le.archivedSessionIds:void 0),[Fe,Mr,Ct,h,M,Le.archivedSessionIds]);(0,c.useEffect)(()=>{if(J)return;let l=!1;return j().then(w=>{l||At(Object.fromEntries(w.items.map($=>[$.sessionId,$.createdAt])))}).catch(()=>{l||At({})}),()=>{l=!0}},[j,Le.archivedSessionIds,J]),(0,c.useEffect)(()=>{pr!=="all"&&!Fe.some(l=>l.key===pr)&&rt("all")},[Fe,pr]);let at=!ps(vt,Yr),pt=mr.filter(l=>pr==="all"||pr===l.key).map(l=>({...l,sessions:l.sessions.filter(w=>(!st||K.has(w.id))&&zn(w.updatedAt,vt,Yr))})).filter(l=>l.sessions.length),Ur=Pr==="content"&&!at,Nr=O(pt.flatMap(l=>l.sessions.map(w=>w.id)),Fr,Ur,ct??Cr),cs=new Map(Nr.items.map(l=>[l.sessionId,l])),Rr=q(Je,M?Le.archivedSessionIds:[]),ln=Fr.trim().toLocaleLowerCase(),Rt=pt.map(l=>({...l,sessions:l.sessions.filter(w=>!ln||tr(w,h).toLocaleLowerCase().includes(ln)||cs.has(w.id))})).filter(l=>l.sessions.length),dn=zr?Rt.flatMap(l=>l.sessions).filter(l=>xs(l,{days:Number(C),favorites:K,currentId:Zt(vr),pending:X.pending})).map(l=>l.id):[],It=(0,c.useMemo)(()=>Ws(Rt),[Rt]),ls=(0,c.useMemo)(()=>new Set(wr),[wr]),Na=(0,c.useMemo)(()=>{let l=new Set(Le.archivedSessionIds);return Re.reduce((w,$)=>w+(l.has($)?1:0),0)},[Re,Le.archivedSessionIds]),ds=It.filter(l=>ls.has(l)).length,La=It.length>0&&ds===It.length;(0,c.useEffect)(()=>{Ue(l=>Us(l,Zr))},[Zr]);let Oa=e((l,w)=>{Ue($=>as($,[l],w))},"toggleSessionSelection"),Ba=e(l=>{Ue(w=>as(w,It,l))},"toggleVisibleSelection"),Ha=e(l=>{J||Er.current.has(l)||(Er.current.add(l),Et(new Set(Er.current)),G(null),Pe(null),m(l).catch(w=>{G(Rs(w,h))}).finally(()=>{Er.current.delete(l),Et(new Set(Er.current))}))},"onUnarchive"),un=e(async l=>{if(!J){if(er){let w=St(Le.archivedSessionIds,Le.items,l),$=await Ie("restore",w);return $&&{unarchivedSessionIds:$.succeeded}}Qe(!0),G(null),Pe(null);try{let w=await x(l);return w.unarchivedSessionIds.length>0&&Pe(h("archives.restoreSuccess",{n:w.unarchivedSessionIds.length})),w.failures&&w.failures.length>0&&G(Ot(w.failures,h,Rs)),w}catch(w){G(h("archives.restoreBatchFailed",{detail:w instanceof Error?w.message:String(w)}))}finally{Qe(!1)}}},"onBatchUnarchive"),qa=e(async()=>{if(wr.length===0)return;let l=await un({scope:"sessions",sessionIds:wr});if(l!==void 0){let w=new Set(l.unarchivedSessionIds);Ue($=>$.filter(xe=>!w.has(xe)))}},"onSelectedUnarchive"),hn=e(()=>{J||Hr(null)},"closeDelete");(0,c.useEffect)(()=>{if(me===null)return;let l=e(w=>{w.key==="Escape"&&(w.preventDefault(),w.stopPropagation(),"stopImmediatePropagation"in w&&typeof w.stopImmediatePropagation=="function"&&w.stopImmediatePropagation(),J||Hr(null))},"onKeyDown");return window.addEventListener("keydown",l,!0),()=>window.removeEventListener("keydown",l,!0)},[me,J]);let Wa=e(async()=>{if(J||wt.current||me===null)return;if(me.kind!=="batch"){wt.current=!0,Qe(!0),G(null),Pe(null);try{await v(me.session.id),Hr(null)}catch(w){G(es(w,h))}finally{wt.current=!1,Qe(!1)}return}if(We.current||Dr.current||Er.current.size>0)return;let{target:l}=me;if(l.scope==="sessions"&&St(Le.archivedSessionIds,Le.items,l).length===0){Hr(null);return}We.current=!0,Qe(!0),G(null),Pe(null),se(null),Te(null);try{let w=await y(l),$=Vs(w,h);$.kind==="error"?G($.message):Pe($.message);let xe=new Set([...w.deletedSessionIds,...w.skippedSessionIds]);Oe(ke=>ke.filter(lr=>!xe.has(lr))),Ue(ke=>ke.filter(lr=>!xe.has(lr))),nr(ke=>ke.filter(lr=>!xe.has(lr)));let R=w.failures.map(ke=>ke.sessionId);V.current=R.length>0?{kind:"delete",ids:R,idle:!1}:null,se({requested:w.requestedSessionIds,succeeded:w.deletedSessionIds,skipped:w.skippedSessionIds,failures:w.failures,remaining:R,refreshError:"refreshError"in w&&typeof w.refreshError=="string"?w.refreshError:null,kind:"delete",tab:E}),Hr(null)}catch(w){G(es(w,h))}finally{We.current=!1,Qe(!1)}},"confirmDelete"),Vr=me?.kind==="batch"?me.target.scope:null,Ua=Vr==="ungrouped"?h("archives.deleteUngroupedTitle"):Vr==="workspace"?h("archives.deleteProjectTitle",{name:me?.kind==="batch"?me.title:""}):h(Vr==="sessions"?"archives.deleteSelectedTitle":"deleteSession.title"),vn=me===null?void 0:Vr==="ungrouped"?h("archives.deleteUngroupedDesc",{n:me.kind==="batch"?me.count:0}):Vr==="workspace"?h("archives.deleteProjectDesc",{name:me?.kind==="batch"?me.title:"",n:me.kind==="batch"?me.count:0}):Vr==="sessions"?h("archives.deleteSelectedDesc",{n:me.kind==="batch"?me.count:0}):h("deleteSession.desc",{name:tr(me.kind==="session"?me.session:{},h)}),Va=h(Vr==="ungrouped"?"archives.deleteUngroupedConfirm":Vr==="workspace"?"archives.deleteProjectConfirm":Vr==="sessions"?"archives.deleteSelectedConfirm":"deleteSession.title");return(0,n.jsxs)("section",{className:"dsham_settings","aria-label":h("archives.title"),children:[(0,n.jsx)("style",{children:wa+Ca+Aa+Ea+za}),(0,n.jsxs)("div",{className:"dsham_settingsHeader",children:[(0,n.jsxs)("div",{className:"dsham_settingsHeaderCard",children:[(0,n.jsxs)("div",{className:"dsham_settingsTitleRow",children:[(0,n.jsx)("h2",{children:h("archives.title")}),(0,n.jsxs)("div",{className:"dsham_settingsLinks",children:[(0,n.jsx)(p.Button,{variant:"outline",size:"sm","aria-label":h("archives.viewProject"),icon:(0,n.jsx)(ca,{}),onClick:e(()=>window.open("https://github.com/MichengAI/dsh-archive-manager","_blank","noreferrer"),"onClick"),children:h("archives.viewProject")}),(0,n.jsx)(p.Button,{variant:"outline",size:"sm","aria-label":h("archives.feedback"),icon:(0,n.jsx)(la,{}),onClick:e(()=>window.open("https://github.com/MichengAI/dsh-archive-manager/issues","_blank","noreferrer"),"onClick"),children:h("archives.feedback")})]})]}),(0,n.jsx)("p",{className:"dsham_settingsIntro",children:h("archives.description")})]}),c.createElement("div",I(J||Kr.size>0,(0,n.jsx)(p.SegmentedTabs,{className:"dsham_archiveTabs",label:h("archives.title"),value:E==="unarchived"?"unarchived":"archived",onChange:e(l=>cr(l==="unarchived"?"unarchived":"archived"),"onChange"),items:[{value:"archived",label:(0,n.jsxs)("span",{className:"dsham_tabLabel",children:[(0,n.jsx)(p.IconArchiveOutlineMedium,{size:14}),(0,n.jsx)("span",{children:h("archives.tab.archived")})]}),id:"dsham-tab-archived",panelId:"dsham-archive-panel"},{value:"unarchived",label:(0,n.jsxs)("span",{className:"dsham_tabLabel",children:[(0,n.jsx)(p.IconFolderCloseMedium,{size:14}),(0,n.jsx)("span",{children:h("archives.tab.unarchived")})]}),id:"dsham-tab-unarchived",panelId:"dsham-archive-panel"}]})))]}),(0,n.jsxs)("div",{id:"dsham-archive-panel",role:"region","aria-label":h(E==="unarchived"?"archives.tab.unarchived":"archives.tab.archived"),children:[(0,n.jsx)("div",{className:"dsham_settingsToolbar",children:(0,n.jsxs)("div",{className:"dsham_settingsSearch",children:[(0,n.jsx)(ns,{id:"dsham-favorite-filter",className:"dsham_srOnly",tabIndex:-1,"aria-hidden":!0,value:st?"favorites":"all",options:[{value:"all",label:h("organizer.allSessions")},{value:"favorites",label:h("organizer.favoritesOnly")}],onChange:e(l=>typeof Tr=="function"&&Tr(l==="favorites"),"onChange"),"aria-label":h("organizer.favoriteFilter")}),(0,n.jsx)(ns,{id:"dsham-search-scope",className:"dsham_srOnly",tabIndex:-1,"aria-hidden":!0,value:Pr,options:[{value:"title",label:h("discovery.titleOnly")},{value:"content",label:h("discovery.titleAndContent")}],onChange:e(l=>typeof $r=="function"&&$r(l),"onChange"),"aria-label":h("discovery.scope")}),(0,n.jsx)(p.Input,{id:"dsham-search-input",className:"dsham_searchField",type:"search",icon:(0,n.jsx)(p.IconSearchOutlineMedium,{size:16,"aria-hidden":!0}),autoComplete:"off",spellCheck:!1,maxLength:200,value:Fr,onChange:e(l=>xt(l.target.value),"onChange"),placeholder:h(Ur?"discovery.searchPlaceholder":M?"archives.searchPlaceholder":"archives.searchUnarchived"),"aria-label":h(Ur?"discovery.searchPlaceholder":M?"archives.searchPlaceholder":"archives.searchUnarchived")}),(0,n.jsx)(Ta,{id:"dsham-sort-filter",t:h,disabled:J,favoritesOnly:st,setFavoritesOnly:Tr,favoriteBusy:J||tt||!zr,sortBy:!M&&Mr==="archived"?"updated":Mr,setSortBy:kt,options:[...M?[{value:"archived",label:h("archives.sortArchived")}]:[],{value:"updated",label:h("archives.sortUpdated")},{value:"created",label:h("archives.sortCreated")},{value:"alphabetical",label:h("archives.sortAlphabetical")}]}),(0,n.jsx)(ns,{id:"dsham-project-filter",className:"dsham_projectFilter",value:pr,title:pr==="all"?h("archives.allProjects"):mr.find(l=>l.key===pr)?.title??pr,options:[{value:"all",label:h("archives.allProjects")||"\u6240\u6709\u9879\u76EE",title:h("archives.allProjects")},...mr.map(l=>({value:l.key,label:l.title,title:l.title}))],onChange:rt,"aria-label":h("archives.projectFilter")}),c.createElement(ye,{t:h,from:vt,to:Yr,onFrom:Vt,onTo:Gt,invalid:at,onClear:e(()=>{Vt(""),Gt("")},"onClear")})]})}),c.createElement("style",null,In),c.createElement(Ge,{state:Nr,t:h}),er&&(0,n.jsx)(T,{t:h,archived:M,busy:J||tt||Kr.size>0,ready:zr,days:C,onDays:Q,count:dn.length,onPreview:e(()=>{Ke(dn),U(!0)},"onPreview"),progress:ie,result:fe?.tab===E?fe:null,onRetry:e(()=>{let l=V.current;l&&(l.kind==="delete"?ut({kind:"batch",target:{scope:"sessions",sessionIds:l.ids},count:l.ids.length}):Ie(l.kind,l.ids,{idle:l.idle,retry:!0}))},"onRetry"),undoCount:Na,onUndo:e(()=>Ie("undo",Re,{retry:!0}),"onUndo"),onReload:we,orphanCount:be?.count??0,cacheCount:yr.diagnosis.count,cacheRepair:yr,onRebuildCaches:e(()=>re(),"onRebuildCaches"),onRetryCaches:e(()=>re(!0),"onRetryCaches"),onReloadCaches:e(async()=>{try{await Xe?.(),await ue.current?.load(),(ue.current?.snapshot().diagnosis.count??0)===0&&ue.current?.dismiss()}catch(l){Be.current&&G(Ve(l))}},"onReloadCaches"),onDismissCaches:e(()=>ue.current?.dismiss(),"onDismissCaches"),orphanSizeBytes:be?.totalSizeBytes??0,orphanCleaning:or,onCleanOrphans:_e}),Fe.length>0&&(0,n.jsx)(Bs,{selectedCount:wr.length,hiddenCount:wr.length-ds,allVisibleSelected:La,selectedVisibleCount:ds,visibleCount:It.length,busy:J,t:h,onToggle:Ba,onClear:e(()=>Ue([]),"onClear"),onArchive:M?void 0:()=>Ke([...wr]),onRestore:qa,onDelete:e(()=>ut({kind:"batch",target:{scope:"sessions",sessionIds:wr},count:wr.length}),"onDelete")}),Fe.length===0?(0,n.jsx)("div",{className:"dsham_settingsEmpty",children:h(M?"archives.empty":"archives.emptyUnarchived")}):Rt.length===0?(0,n.jsx)("div",{className:"dsham_settingsEmpty",children:Nr.status==="loading"||Nr.status==="error"||Nr.failures.length?null:h("archives.emptyFiltered")}):Rt.map(l=>{let w=ja(l.key),$=Fe.find(R=>R.key===l.key)?.sessions.map(R=>R.id)??[],xe=M?St(Le.archivedSessionIds,Le.items,w).length:$.length;return(0,n.jsxs)("section",{className:"dsham_settingsGroup",children:[(0,n.jsxs)("div",{className:"dsham_settingsGroupHeading",children:[(0,n.jsx)("h3",{className:"dsham_settingsGroupTitle",children:(0,n.jsxs)("button",{type:"button",className:"dsham_groupToggle","aria-expanded":!d.has(l.key),"aria-controls":"dsham-group-"+encodeURIComponent(l.key),onClick:e(()=>g(R=>{let ke=new Set(R);return ke.has(l.key)?ke.delete(l.key):ke.add(l.key),ke}),"onClick"),children:[(0,n.jsx)(d.has(l.key)?p.IconChevronRightOutlineMedium:p.IconChevronDownOutlineMedium,{}),(0,n.jsx)(d.has(l.key)?p.IconFolderCloseMedium:p.IconFolderOpenOutlineMedium,{}),(0,n.jsx)("span",{children:l.title})]})}),(0,n.jsxs)("div",{className:"dsham_settingsGroupMeta",children:[(0,n.jsx)("span",{className:"dsham_settingsCount",children:h("archives.sessionCount",{n:l.sessions.length})}),(0,n.jsx)(Ia,{group:l,busy:J,onArchive:M?void 0:()=>Ke($,l),onRestore:e(()=>un(w),"onRestore"),onDelete:e(()=>ut({kind:"batch",target:w,title:l.title,count:xe}),"onDelete"),t:h})]})]}),(0,n.jsx)("div",{className:"dsham_settingsList",id:"dsham-group-"+encodeURIComponent(l.key),hidden:d.has(l.key)||void 0,children:!d.has(l.key)&&l.sessions.map(R=>(0,n.jsxs)("div",{className:"dsham_settingsRow","data-selected":ls.has(R.id),children:[(0,n.jsx)(Hs,{checked:ls.has(R.id),disabled:J,label:h("archives.selectSession",{name:tr(R,h)}),onChange:e(ke=>Oa(R.id,ke.target.checked),"onChange")}),(0,n.jsxs)("div",{className:"dsham_settingsContent",children:[(0,n.jsx)("button",{type:"button",className:"dsham_settingsTitleLink",title:tr(R,h),"aria-label":h("archives.openSession")+h("common.separator")+tr(R,h),disabled:J||Kr.has(R.id),onClick:e(()=>Wr(R),"onClick"),children:tr(R,h)}),(0,n.jsx)("div",{className:"dsham_settingsMeta",children:[Sa(R.updatedAt,h)]}),cs.has(R.id)&&c.createElement("button",{type:"button",className:"dsham_settingsSnippet",disabled:J,title:h(M?"discovery.preview":"archives.openSession"),onClick:e(()=>M?Rr.open(R,Fr):Wr(R),"onClick")},c.createElement(W,{text:cs.get(R.id)?.snippet??"",query:Fr}))]}),(0,n.jsxs)("div",{className:"dsham_settingsActions",children:[typeof sr=="function"&&f({variant:"outline",className:"dsham_iconAction"+(K.has(R.id)?" dsham_favoriteOn":""),title:h(K.has(R.id)?"organizer.unfavorite":"organizer.favorite"),"aria-pressed":K.has(R.id),"aria-label":h(K.has(R.id)?"organizer.unfavorite":"organizer.favorite")+h("common.separator")+tr(R,h),disabled:J||tt||!zr,onClick:e(()=>ce(R.id),"onClick"),children:(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:16,height:16,fill:K.has(R.id)?"currentColor":"none",stroke:"currentColor",strokeWidth:1.4,strokeLinejoin:"round","aria-hidden":!0,style:{display:"block"},children:(0,n.jsx)("path",{d:A})})}),f({variant:"outline",className:"dsham_iconAction",title:h(M?"archives.restore":"archives.archiveSelected"),"aria-label":h(M?"archives.restore":"archives.archiveSelected"),disabled:J||Kr.has(R.id),onClick:e(()=>M?Ha(R.id):nt([R.id]),"onClick"),icon:(0,n.jsx)(M?p.IconRefreshOutlineMedium:p.IconArchiveOutlineMedium,{size:16})}),M&&(0,n.jsx)(Ra,{busy:J||Kr.has(R.id),t:h,title:tr(R,h),onCopyId:e(()=>Tt(R),"onCopyId"),onPreview:typeof Je=="function"?()=>Rr.open(R,Fr):void 0,onRestoreOpen:e(()=>Wr(R,!0),"onRestoreOpen"),onDelete:e(()=>ut({kind:"session",session:R}),"onDelete")})]})]},R.id))})]},l.key)}),c.createElement(B,{width:900,className:"dsham_modalWide",portalToBody:!0,t:h,open:Rr.target!==null,onClose:Rr.close,title:Rr.target?tr(Rr.target.session,h):h("discovery.preview"),footer:S({variant:"primary",disabled:J,onClick:e(()=>{if(Rr.target){let l=Rr.target.session;return Rr.close(),Wr(l)}},"onClick"),children:h("discovery.openFull")}),children:c.createElement(Se,{preview:Rr,t:h,MarkdownText:p.MarkdownText})}),oe===null&&_r!==null&&(0,n.jsx)("div",{className:"dsham_settingsError",role:"alert",children:_r}),dt!==null&&(0,n.jsx)("div",{className:"dsham_settingsStatus",role:"status",children:dt}),(0,n.jsx)(B,{t:h,open:oe!==null,onClose:Br,title:h("archives.archiveTitle",{n:oe?.length??0}),description:ve===null?h("archives.archiveSelectedDesc"):h(ve.key===Wt?"archives.archiveUngroupedDesc":"archives.archiveProjectDesc",{name:ve.title,n:oe?.length??0}),footer:(0,n.jsxs)(n.Fragment,{children:[S({disabled:J,onClick:Br,children:h("cancel")}),S({variant:"primary",disabled:J||!oe?.length,onClick:zt,children:h("archives.archiveSelected")})]}),children:(0,n.jsxs)(n.Fragment,{children:[er&&(0,n.jsx)("p",{children:h(ge?"organizer.idleConfirm":"organizer.manualConfirm")}),er&&(0,n.jsx)("div",{className:"dsham_archivePreview",children:(oe??[]).map(l=>(0,n.jsxs)("label",{children:[(0,n.jsx)(us,{checked:!0,disabled:J,label:tr(vr.byId[l]??{id:l},h),onChange:e(()=>he(w=>(w??[]).filter($=>$!==l)),"onChange")}),tr(vr.byId[l]??{id:l},h)]},l))}),ie&&(0,n.jsxs)("div",{role:"status",children:[(0,n.jsx)("progress",{value:ie.done,max:Math.max(1,ie.total)}),h("organizer.progressCount",{done:ie.done,total:ie.total})]}),_r!==null&&(0,n.jsx)("div",{className:"dsham_settingsError",role:"alert",children:_r})]})}),(0,n.jsx)(B,{t:h,open:pe!==null,onClose:e(()=>{J||(Sr(null),G(null))},"onClose"),title:h("archiveActive.title"),...pe===null?{}:{description:h("archiveActive.desc",{name:pe.title,kinds:pe.kinds})},footer:(0,n.jsxs)(n.Fragment,{children:[S({disabled:J,onClick:e(()=>{J||(Sr(null),G(null))},"onClick"),children:h("cancel")}),S({danger:!0,disabled:J,onClick:e(async()=>{if(!(qe.current||J||pe===null||typeof s!="function")){qe.current=!0,Qe(!0),G(null);try{await s(pe.sessionId,{stopActivity:!0}),Ue(l=>l.filter(w=>pe===null||w!==pe.sessionId)),Z("archived"),Pe(h("archives.archiveSuccess",{n:1})),Sr(null)}catch(l){G(l instanceof Error?l.message:String(l))}finally{qe.current=!1,Qe(!1)}}},"onClick"),children:h("archiveActive.confirm")})]}),children:_r!==null&&(0,n.jsx)("div",{className:"dsham_settingsError",role:"alert",children:_r})}),(0,n.jsx)(B,{t:h,open:me!==null,onClose:hn,title:Ua,...vn===void 0?{}:{description:vn},footer:(0,n.jsxs)(n.Fragment,{children:[S({disabled:J,onClick:hn,children:h("cancel")}),S({danger:!0,disabled:J,onClick:Wa,children:Va})]}),children:(0,n.jsxs)(n.Fragment,{children:[J&&(0,n.jsxs)("div",{role:"status",children:[me?.kind==="batch"?h("archives.deleteBatchPending"):h("deleteSession.pending"),ie&&(0,n.jsx)("progress",{value:ie.done,max:Math.max(1,ie.total),"aria-label":h("organizer.progress")}),ie&&h("organizer.progressCount",{done:ie.done,total:ie.total})]}),_r!==null&&(0,n.jsx)("div",{className:"dsham_settingsError",role:"alert",children:_r})]})})]})]})}e(Nt,"ArchivedSessionsSection");function Ts(r){var s,i,u="";if(typeof r=="string"||typeof r=="number")u+=r;else if(typeof r=="object")if(Array.isArray(r)){var m=r.length;for(s=0;s<m;s++)r[s]&&(i=Ts(r[s]))&&(u&&(u+=" "),u+=i)}else for(i in r)r[i]&&(u&&(u+=" "),u+=i);return u}e(Ts,"r");function da(...r){for(var s,i,u=0,m="",v=arguments.length;u<v;u++)(s=arguments[u])&&(i=Ts(s))&&(m&&(m+=" "),m+=i);return m}e(da,"clsx");function Lt(r){let s=r instanceof Error?r.message:String(r);return s.includes("UNKNOWN_SESSION")||s.includes("no such session")}e(Lt,"isUnknownSessionError");function es(r,s){if(Lt(r))return s("deleteSession.unknown");let i=r instanceof Error?r.message:String(r);return s("deleteSession.failed",{detail:i})}e(es,"formatDeleteError");function Rs(r,s){if(Lt(r))return s("archives.unarchiveUnknown");let i=r instanceof Error?r.message:String(r);return s("archives.unarchiveFailed",{detail:i})}e(Rs,"formatUnarchiveError");function Ot(r,s,i=Is){return r.map(u=>u.sessionId+s("common.separator")+i(new Error(u.message),s)).join(`
`)}e(Ot,"formatBatchFailures");function Is(r,s){if(Lt(r))return s("archives.archiveUnknown");let i=r instanceof Error?r.message:String(r);return s("archives.archiveFailed",{detail:i})}e(Is,"formatArchiveError");function Bt(r){if(r===null||typeof r!="object")return;let s=ae(r),i=s.rpcError!==null&&typeof s.rpcError=="object"?ae(s.rpcError):void 0,u=s.name==="WorkspaceActiveSessionError"?s.activity:void 0,m=i?.details,v=s.name==="WorkspaceArchiveError"&&i?.code==="workspace/session-active"&&m!==null&&typeof m=="object"?ae(m).activity:void 0,x=Array.isArray(u)?u:Array.isArray(v)?v:void 0;if(x===void 0)return;let y=x.flatMap(j=>{if(j===null||typeof j!="object")return[];let N=ae(j).kind;return typeof N=="string"&&N.length>0?[N]:[]});return y.length>0?y:void 0}e(Bt,"activeSessionActivity");function js(r){let s=Bt(r);if(s===void 0||r===null||typeof r!="object")return;let i=ae(r),u=i.rpcError!==null&&typeof i.rpcError=="object"?ae(i.rpcError).details:void 0,m=u!==null&&typeof u=="object"?ae(u).sessionId:void 0,v=typeof i.sessionId=="string"?i.sessionId:typeof m=="string"?m:void 0;return v===void 0?void 0:{sessionId:v,kinds:s}}e(js,"activeSessionRefusal");function _s(r,s){let i=/^cannot archive session '(?:[^'\\]|\\')*': the session is active \((.*)\)$/.exec(s);if(i===null)return;let u=i[1].split(", ").filter(m=>m.length>0);return u.length>0?{sessionId:r,kinds:u}:void 0}e(_s,"activeArchiveFromMessage");function ua(r,s){let i=r instanceof Error?r.message:String(r);return s("archives.forkFailed",{detail:i})}e(ua,"formatForkError");function Ht(r,s,i){if(!r||i.has(r))return!1;let u=s?.[r];return!(u===void 0||u.origin==="subagent"||u.blank)}e(Ht,"isWorkspaceTaskCandidate");function Fs(r){let s=r?.closest("[data-row-key]")??null;if(s===null)return null;let i=s.getAttribute("data-row-key")??"";if(!i.startsWith("workspace:"))return null;let u=i.slice(10);if(!u)return null;let m=s.querySelector(".title")??s.querySelector("[class*='title']");return{workspaceId:u,title:m?.textContent?.trim()||u}}e(Fs,"workspaceMenuTriggerFrom");function rs(r){let s=r.querySelector('[class*="rowActions"]');if(!s)return null;let i=Array.from(s.querySelectorAll("button"));if(i.length===0)return null;let u=e(v=>!!((v.getAttribute("class")??"").includes("dsham_rowStar")||typeof v.closest=="function"&&v.closest(".dsham_starSlot")),"isStarButton");return i.find(v=>{if(u(v))return!1;if(v.getAttribute("aria-haspopup")==="menu")return!0;let x=(v.getAttribute("aria-label")??v.getAttribute("title")??"").toLowerCase();return/new|create|新建|add|\+|созда|crear|créer|erstellen|novo|新規/.test(x)?!1:/action|操作|действи|more|更多|选项|options|menu|acción|acciones|más|mais|plus|weitere|ações|その他/.test(x)})??null}e(rs,"findRowMenuButton");function Ms(r,s){if(rs(s)===r)return!0;let u=(r.getAttribute("aria-label")??r.getAttribute("title")??"").toLowerCase();return/action|操作|действи|more|更多|选项|options|menu|acción|más|mais|plus|weitere|ações|その他/.test(u)}e(Ms,"isRowMenuButton");function Ds(){if(typeof document>"u"||typeof document.addEventListener!="function")return()=>{};let r=e(s=>{let i=s.target;if(!i||i.closest("input, textarea, [contenteditable='true']"))return;let u=i.closest('[data-row-key^="workspace:"], [data-row-key^="session:"]');if(!u)return;let m=i.closest("button");if(m&&!Ms(m,u))return;let v=rs(u);v&&(s.preventDefault(),s.stopPropagation(),v.click())},"onContextMenu");return document.addEventListener("contextmenu",r,!0),()=>{document.removeEventListener("contextmenu",r,!0)}}e(Ds,"setupSidebarRowContextMenu");let ha=["\u5220\u9664\u5DE5\u4F5C\u533A","delete workspace","\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u3092\u524A\u9664","eliminar espacio de trabajo","supprimer l'espace de travail","arbeitsbereich l\xF6schen","\u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0440\u0430\u0431\u043E\u0447\u0443\u044E \u043E\u0431\u043B\u0430\u0441\u0442\u044C","\u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0440\u0430\u0431\u043E\u0447\u0435\u0435","excluir espa\xE7o de trabalho"];function ts(r,s=!0){let i=(r.textContent??"").toLowerCase();return ha.some(u=>i.includes(u.toLowerCase()))?!0:s&&/(?:^|[_\s-])danger(?:$|[_\s-])/i.test(r.className)}e(ts,"isWorkspaceDeleteMenuItem");let va=new Map,pa=new Set,ma=new Map;function ga(r){return r(va)}e(ga,"useEmptySessionPendingInteraction");function fa(r){return r(ma)}e(fa,"useEmptySessionStatus");function ya(r){let s=new Map,i=new Set;if(r instanceof Map)for(let[u,m]of r)m?.pendingInteraction!==void 0&&s.set(u,m.pendingInteraction),m?.completionUnread===!0&&i.add(u);return{pending:s,completed:i}}e(ya,"factsFromSessionStatus");function ba(r,s,i){let u=r(v=>v),m=s(v=>v);return i?ya(m):{pending:u,completed:pa}}e(ba,"useSessionUiFacts");let Ps={listeners:new Set,request(r){for(let s of this.listeners)s(r)},subscribe(r){return this.listeners.add(r),()=>{this.listeners.delete(r)}}};function tr(r,s){return r.blank?s("session.new"):r.title??r.displayTitle??""}e(tr,"displayTitle");function Sa(r,s){let i=new Date(r),u=`${String(i.getHours()).padStart(2,"0")}:${String(i.getMinutes()).padStart(2,"0")}`;return s("archives.timestamp",{date:s("date.ymd",{y:i.getFullYear(),m:i.getMonth()+1,d:i.getDate()}),time:u})}e(Sa,"archiveTimeLabel");let wa=[".dsham_archiveTabsLocked{opacity:.5}",".dsham_archiveTabs{display:grid!important;box-sizing:border-box!important;height:32px!important;min-height:32px!important;max-height:32px!important;padding:2px!important;border:0!important;border-radius:var(--dsw-radius-sm,8px)!important;box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l2)!important;background:var(--dsw-alias-bg-layer-1)!important}",'.dsham_archiveTabs>span[aria-hidden="true"],.dsham_archiveTabs>[class*="indicator"]{inset:2px auto 2px 2px!important;width:calc((100% - 4px)/2)!important;border-radius:6px!important;border:0.5px solid var(--dsw-alias-border-l3,rgba(255,255,255,.12))!important;background:var(--dsw-alias-bg-layer-3,rgba(255,255,255,.08))!important;box-shadow:none!important}',".dsham_archiveTabs [role=tab]{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;height:28px!important;padding:0 12px!important;border-radius:6px!important;font-size:13px!important;line-height:20px!important;color:var(--dsw-alias-label-secondary)!important;text-align:center!important;box-sizing:border-box!important;transition:color 150ms ease!important}",".dsham_archiveTabs [role=tab]:hover{color:var(--dsw-alias-label-primary)!important}",'.dsham_archiveTabs [role=tab][aria-selected="true"]{color:var(--dsw-alias-label-primary)!important;font-weight:600!important}',".dsham_tabLabel{display:inline-flex;align-items:center;justify-content:center;gap:6px}",".dsham_tabLabel svg{flex:none;display:block}"].join(""),kr="data-dsham-nav-icon",xa='[role="dialog"] nav button',ss=[`[${kr}] > svg { display: none !important; }`,`[${kr}]::before {`,"  content: '';","  flex: none;","  width: 16px;","  height: 16px;","  background-color: currentColor;",'  -webkit-mask: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.3%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M13.5%202.5H2.5C1.94772%202.5%201.5%202.94772%201.5%203.5V4.5C1.5%205.05228%201.94772%205.5%202.5%205.5H13.5C14.0523%205.5%2014.5%205.05228%2014.5%204.5V3.5C14.5%202.94772%2014.0523%202.5%2013.5%202.5Z%22%2F%3E%3Cpath%20d%3D%22M2.5%205.5V13.5C2.5%2013.7652%202.60536%2014.0196%202.79289%2014.2071C2.98043%2014.3946%203.23478%2014.5%203.5%2014.5H12.5C12.7652%2014.5%2013.0196%2014.3946%2013.2071%2014.2071C13.3946%2014.0196%2013.5%2013.7652%2013.5%2013.5V5.5%22%2F%3E%3Cpath%20d%3D%22M6.5%209.5H9.5%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E") center / contain no-repeat;','  mask: url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2016%2016%22%3E%3Cg%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%221.3%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M13.5%202.5H2.5C1.94772%202.5%201.5%202.94772%201.5%203.5V4.5C1.5%205.05228%201.94772%205.5%202.5%205.5H13.5C14.0523%205.5%2014.5%205.05228%2014.5%204.5V3.5C14.5%202.94772%2014.0523%202.5%2013.5%202.5Z%22%2F%3E%3Cpath%20d%3D%22M2.5%205.5V13.5C2.5%2013.7652%202.60536%2014.0196%202.79289%2014.2071C2.98043%2014.3946%203.23478%2014.5%203.5%2014.5H12.5C12.7652%2014.5%2013.0196%2014.3946%2013.2071%2014.2071C13.3946%2014.0196%2013.5%2013.7652%2013.5%2013.5V5.5%22%2F%3E%3Cpath%20d%3D%22M6.5%209.5H9.5%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E") center / contain no-repeat;',"  -webkit-mask-repeat: no-repeat;","  mask-repeat: no-repeat;","  -webkit-mask-position: center;","  mask-position: center;","  -webkit-mask-size: 16px 16px;","  mask-size: 16px 16px;","}"].join(`
`);function ka(r,s){let i=String(s??"").trim();return i.length>0&&String(r??"").trim()===i}e(ka,"isOwnSettingsNavRow");function qt(r,s){for(let i of r){if(i.type==="characterData"){let m=i.target.parentElement;if(m!==null&&m.closest(s)!==null)return!0;continue}let u=i.target;if(u&&u.nodeType===1&&(typeof u.matches=="function"&&u.matches(s)||typeof u.closest=="function"&&u.closest(s)!==null))return!0;if(i.addedNodes)for(let m of i.addedNodes){if(m.nodeType!==1)continue;let v=m;if(typeof v.matches=="function"&&v.matches(s)||typeof v.querySelector=="function"&&v.querySelector(s)!==null||typeof v.closest=="function"&&v.closest(s)!==null)return!0}if(i.removedNodes)for(let m of i.removedNodes){if(m.nodeType!==1)continue;let v=m;if(typeof v.matches=="function"&&v.matches(s)||typeof v.querySelector=="function"&&v.querySelector(s)!==null||typeof v.closest=="function"&&v.closest(s)!==null)return!0}}return!1}e(qt,"mutationTouches");function Ns(r,s){return ka(r.textContent,s)?Array.from(r.children).some(m=>m.tagName==="SPAN"&&(m.className.includes("navIcon")||m.getAttribute("aria-hidden")==="true"))||!!r.querySelector?.('[class*="navIcon"]')?r.hasAttribute(kr)?(r.removeAttribute(kr),!0):!1:r.getAttribute(kr)===""?!1:(r.setAttribute(kr,""),!0):r.hasAttribute(kr)?(r.removeAttribute(kr),!0):!1}e(Ns,"applySettingsNavIcon");function Ls(r){return r.hasAttribute(kr)?(r.removeAttribute(kr),!0):!1}e(Ls,"restoreSettingsNavIcon");function Os(r){typeof document>"u"||typeof MutationObserver>"u"||r.effect(()=>{let s="dsham-nav-icon-style",i=document.getElementById(s);i===null?(i=document.createElement("style"),i.id=s,i.textContent=ss,(document.head??document.documentElement).append(i)):i.textContent!==ss&&(i.textContent=ss);let u=!1,m=!1,v=e(()=>{if(m=!1,u)return;let j=r.locale.bind(He)("archived.badge");for(let N of document.querySelectorAll(xa))Ns(N,j)},"sync"),x=e(()=>{m||u||(m=!0,typeof requestAnimationFrame=="function"?requestAnimationFrame(v):setTimeout(v,16))},"schedule");v();let y=new MutationObserver(j=>{qt(j,'[role="dialog"] nav')&&x()});return y.observe(document.body,{childList:!0,subtree:!0,characterData:!0}),()=>{u=!0,y.disconnect();for(let j of document.querySelectorAll(`[${kr}]`))Ls(j);i?.remove()}},"archive-manager: settings nav icon")}e(Os,"installSettingsNavIcon");let Ca=[".dsham_settings{container-type:inline-size;min-width:0;box-sizing:border-box;width:100%;padding:0 0 32px;color:var(--dsw-alias-label-primary)}",".dsham_settingsHeader{display:flex;flex-direction:column;align-items:stretch;gap:16px;margin-bottom:16px}",".dsham_settings h2{margin:0;font-size:24px;line-height:32px;font-weight:600;letter-spacing:-.4px;white-space:nowrap}",".dsham_settingsIntro{margin:12px 0 0;max-width:42em;color:var(--dsw-alias-label-tertiary);font-size:14px;line-height:22px}",".dsham_settingsToolbar{display:flex;align-items:center;gap:8px;margin-bottom:16px;width:100%;min-width:0}",".dsham_settingsSearch{display:flex;align-items:center;gap:8px;min-width:0;width:100%;flex-wrap:nowrap}","@container(max-width:520px){.dsham_settingsSearch{flex-wrap:wrap}}",".dsham_settingsSearch .dsham_searchField{flex:1 1 0;min-width:120px;width:auto;box-sizing:border-box}",".dsham_viewSortContainer{flex:0 0 auto;position:relative;box-sizing:border-box}",".dsham_viewSortBtn{height:32px!important;padding:0 8px!important;font-size:13px!important;box-sizing:border-box}",".dsham_viewSortBtn.has-filter{border-color:var(--dsw-alias-state-business-primary)!important;color:var(--dsw-alias-state-business-primary)!important}",".dsham_settingsFilter{display:inline-flex;position:relative}",".dsham_settingsSearch .dsham_projectFilter{flex:0 0 auto;max-width:120px;min-width:0;box-sizing:border-box}",".dsham_settingsSearch .dsham_projectFilter > span{display:inline-block;max-width:100%;box-sizing:border-box}",".dsham_settingsSearch .dsham_projectFilter .dsham_menuSelectBtn{display:inline-flex!important;width:100%;max-width:120px;padding:0 8px;box-sizing:border-box;overflow:hidden}",".dsham_settingsSearch .dsham_projectFilter .dsham_selectLabel{flex:1 1 auto;min-width:0;max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}",".dsham_settingsSearch .dsham_dateFilter{flex:0 0 125px;width:125px;min-width:125px;position:relative;box-sizing:border-box}",".dsham_dateRange{width:100%;box-sizing:border-box}",".dsham_dateTrigger{height:32px!important;padding:0 8px!important;gap:5px!important;border:0.5px solid var(--dsw-alias-border-l2)!important;border-radius:var(--dsw-radius-sm,8px)!important;background:var(--dsw-alias-bg-layer-1)!important;box-sizing:border-box}",".dsham_dateTrigger .dsham_dateText{font-size:12px!important;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",".dsham_srOnly{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;opacity:0;pointer-events:none}",".dsham_menuSelectBtn{display:inline-flex!important;align-items:center;justify-content:space-between;gap:6px;width:auto!important;max-width:100%;min-width:0!important;height:32px!important;padding:0 10px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-sizing:border-box;font:inherit;font-size:13px;cursor:pointer}",".dsham_selectLabel{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:normal;text-align:left}",".dsham_settingsGroup{margin:0 0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-button-elevated-fill));overflow:hidden;transition:border-color 150ms ease}",".dsham_settingsGroupHeading{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:38px;padding:0 10px;margin:0;user-select:none}",".dsham_settingsGroupTitle{display:flex;align-items:center;gap:8px;min-width:0;margin:0;color:var(--dsw-alias-label-primary);font-size:13px;font-weight:600}",".dsham_settingsGroupTitle svg{flex:none;color:var(--dsw-alias-label-secondary)}",".dsham_settingsCount{flex:none;color:var(--dsw-alias-label-tertiary);font-size:12px}",".dsham_settingsList{display:grid;overflow:hidden;border:0;border-top:1px solid var(--dsw-alias-border-l2);border-radius:0;background:transparent}",".dsham_settingsList[hidden]{display:none!important;border:0!important}",".dsham_settingsRow{display:grid;grid-template-columns:16px minmax(0,1fr) auto;align-items:center;gap:8px;min-height:40px;padding:4px 10px;border-bottom:1px solid var(--dsw-alias-border-l2)}",".dsham_settingsRow:last-child{border-bottom:0}",".dsham_settingsContent{min-width:0;flex:1}",".dsham_settingsMeta{margin-top:1px;color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:13px}",".dsham_settingsActions{display:flex;align-items:center;gap:4px;flex:none}",".dsham_settingsEmpty{padding:28px 8px;color:var(--dsw-alias-label-secondary);text-align:center}",".dsham_settingsError{margin-top:10px;color:var(--dsw-alias-state-error-primary);font-size:12px;white-space:pre-line}","@container(max-width:520px){.dsham_settingsHeader{margin-bottom:16px}.dsham_settingsGroup{margin-bottom:10px}.dsham_settingsRow{padding:4px 8px}.dsham_settingsActions{gap:2px}}"].join(""),Aa=".dsham_settingsTitleLink{display:block;max-width:100%;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:600;line-height:16px;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}.dsham_settingsTitleLink:hover:not(:disabled){text-decoration:underline;text-underline-offset:3px}.dsham_settingsTitleLink:disabled{cursor:default;opacity:.6}.dsham_groupToggle{display:flex;align-items:center;gap:8px;min-width:0;max-width:100%;padding:4px 0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}.dsham_groupToggle span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dsham_settingsRow:hover{background:var(--dsw-alias-interactive-bg-hover)}.dsham_settingsRow[data-selected=true]{background:var(--dsw-alias-interactive-bg-hover)}.dsham_settingsTitleLink:focus-visible,.dsham_groupToggle:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#3b82f6);outline-offset:2px}@container(max-width:400px){.dsham_settingsRow{gap:6px;padding:4px 6px}.dsham_settingsActions{gap:0}.dsham_settingsMeta{font-size:10px}}.dsham_settingsGroupMeta{display:flex;align-items:center;gap:8px;flex:none;flex-wrap:wrap}.dsham_settingsStatus{margin-top:10px;color:var(--dsw-alias-label-secondary);font-size:12px}.dsham_checkbox{flex:none;box-sizing:border-box;width:16px;height:16px;margin:0;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}.dsham_checkbox:focus-visible{outline:var(--dsw-focus-ring-width,1px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}.dsham_checkbox:disabled{opacity:.5;cursor:default}button.dsham_favoriteOn{color:#e8b931}button.dsham_favoriteOn:not(:disabled):hover{color:#e8b931!important;border-color:#e8b931!important}",Ea=".dsham_settingsHeaderCard{box-sizing:border-box;display:flex;flex-direction:column;gap:12px;padding:18px 20px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,16px);margin-bottom:16px}.dsham_settingsTitleRow{display:flex;align-items:center;gap:8px 12px;min-width:0;flex-wrap:wrap}.dsham_settingsLinks{display:flex;align-items:center;gap:8px;flex-wrap:wrap}@media(max-width:720px){.dsham_settingsTitleRow{flex-wrap:wrap}}",za=".dsham_settingsSelection{margin:-8px 0 16px;padding:4px 0 12px;border-bottom:1px solid var(--dsw-alias-border-l2)}.dsham_settingsSelectionMain{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;min-height:36px}.dsham_settingsSelectionSummary{display:flex;flex-wrap:wrap;align-items:center;gap:12px;min-width:0;max-width:100%}.dsham_settingsSelectionToggle{display:inline-flex;flex:none;white-space:nowrap;align-items:center;gap:12px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;cursor:pointer}.dsham_settingsSelectionActions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;max-width:100%;margin-left:auto}.dsham_settingsSelectionScope{margin:8px 0 0;color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:20px;overflow-wrap:anywhere}";function ns({id:r,className:s,value:i,options:u,onChange:m,disabled:v=!1,"aria-label":x,title:y,tabIndex:j,"aria-hidden":N}){let[_,L]=c.useState(!1),D=c.useMemo(()=>u.map(Ae=>({id:Ae.value,label:Ae.label})),[u]),h=u.find(Ae=>Ae.value===i),ee=h?.label??x;return(0,n.jsx)("div",{id:r,tabIndex:j,"aria-hidden":N,className:s===void 0?"dsham_settingsFilter":`dsham_settingsFilter ${s}`,children:(0,n.jsx)(p.Menu,{open:_,onClose:e(()=>L(!1),"onClose"),onSelect:e(Ae=>{v||m(Ae),L(!1)},"onSelect"),selectedId:i,align:"start",portal:!0,dense:!0,listClassName:"dsham_selectDropdown",anchor:(0,n.jsxs)(p.Button,{variant:"outline",size:"sm",role:"combobox","aria-label":x,"aria-expanded":_,disabled:v,tabIndex:j,"aria-hidden":N,title:y??h?.title??h?.label??x,className:"dsham_menuSelectBtn"+(_?" is-open":""),onClick:e(()=>{v||L(Ae=>!Ae)},"onClick"),children:[(0,n.jsx)("span",{className:"dsham_selectLabel",children:ee}),(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:12,height:12,fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round",style:{marginLeft:4,transition:"transform 150ms ease",transform:_?"rotate(180deg)":"none",flex:"none"},children:(0,n.jsx)("path",{d:"m4 6 4 4 4-4"})})]}),items:D})})}e(ns,"ArchiveProjectSelect");function Ta({id:r,t:s,disabled:i=!1,favoritesOnly:u,setFavoritesOnly:m,favoriteBusy:v=!1,sortBy:x,setSortBy:y,options:j}){let[N,_]=c.useState(!1),L=c.useMemo(()=>{let de=[];typeof m=="function"&&(de.push({type:"label",id:"lbl_view_filter",text:s("organizer.favoriteFilter")||"\u7B5B\u9009\u4F1A\u8BDD"}),de.push({id:"filter:all",label:s("organizer.allSessions")||"\u5168\u90E8\u4F1A\u8BDD"}),de.push({id:"filter:favorites",label:s("organizer.favoritesOnly")||"\u53EA\u770B\u6536\u85CF"}),de.push({type:"separator",id:"sep_view_filter"})),de.push({type:"label",id:"lbl_view_sort",text:s("archives.sortLabel")||"\u6392\u5E8F\u65B9\u5F0F"});for(let gr of j)de.push({id:`sort:${gr.value}`,label:gr.label});return de},[s,m,j]),D=e(de=>{de.startsWith("filter:")?typeof m=="function"&&!v&&m(de==="filter:favorites"):de.startsWith("sort:")&&y(de.slice(5)),_(!1)},"onSelect"),h=j.find(de=>de.value===x),ee=u?s("organizer.favoritesOnly")||"\u53EA\u770B\u6536\u85CF":s("organizer.allChats")||"\u5168\u90E8\u804A\u5929",Ae=`${ee} \xB7 ${h?.label??x}`;return(0,n.jsxs)("div",{id:r,className:"dsham_viewSortContainer",children:[(0,n.jsx)(p.Menu,{open:N,onClose:e(()=>_(!1),"onClose"),onSelect:D,selectedIds:[u?"filter:favorites":"filter:all",`sort:${x}`],align:"end",portal:!0,dense:!0,listClassName:"dsham_viewSortDropdown",anchor:(0,n.jsxs)(p.Button,{variant:"outline",size:"sm",role:"combobox","aria-label":s("archives.viewOptions")||"\u89C6\u56FE\u9009\u9879","aria-expanded":N,disabled:i,title:Ae,className:"dsham_menuSelectBtn dsham_viewSortBtn"+(N?" is-open":"")+(u?" has-filter":""),onClick:e(()=>{i||_(de=>!de)},"onClick"),children:[(0,n.jsxs)("svg",{viewBox:"0 0 16 16",width:13,height:13,fill:"none",stroke:"currentColor",strokeWidth:1.3,strokeLinecap:"round",strokeLinejoin:"round",style:{flex:"none",marginRight:4},children:[(0,n.jsx)("line",{x1:2.5,y1:4.5,x2:13.5,y2:4.5}),(0,n.jsx)("circle",{cx:5,cy:4.5,r:1.5,fill:"var(--dsw-alias-bg-layer-1)"}),(0,n.jsx)("line",{x1:2.5,y1:11.5,x2:13.5,y2:11.5}),(0,n.jsx)("circle",{cx:11,cy:11.5,r:1.5,fill:"var(--dsw-alias-bg-layer-1)"})]}),(0,n.jsx)("span",{className:"dsham_selectLabel",children:ee}),(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:11,height:11,fill:"none",stroke:"currentColor",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round",style:{marginLeft:3,transition:"transform 150ms ease",transform:N?"rotate(180deg)":"none",flex:"none"},children:(0,n.jsx)("path",{d:"m4 6 4 4 4-4"})})]}),items:L})]})}e(Ta,"ArchiveViewSortMenu");function Bs({selectedCount:r,hiddenCount:s,allVisibleSelected:i,selectedVisibleCount:u,visibleCount:m,busy:v,t:x,onToggle:y,onClear:j,onRestore:N,onDelete:_,onArchive:L}){let D=r>0;return(0,n.jsxs)("div",{className:"dsham_settingsSelection",children:[(0,n.jsxs)("div",{className:"dsham_settingsSelectionMain",children:[(0,n.jsxs)("div",{className:"dsham_settingsSelectionSummary",children:[(0,n.jsxs)("label",{className:"dsham_settingsSelectionToggle",title:x("archives.selectAllFiltered"),children:[(0,n.jsx)(Hs,{checked:i,indeterminate:u>0&&!i,disabled:v||m===0,label:x("archives.selectAllFiltered"),onChange:e(h=>y(h.target.checked),"onChange")}),(0,n.jsx)("span",{"aria-live":"polite",children:D?x("archives.selectedCount",{n:r}):x("archives.selectAllFiltered")})]}),D&&f({disabled:v,"aria-label":x("archives.clearSelection"),onClick:j,children:x("archives.clearSelectionShort")})]}),D&&(0,n.jsxs)("div",{className:"dsham_settingsSelectionActions",children:L?[f({disabled:v,onClick:L,children:x("archives.archiveSelected")})]:[f({disabled:v,"aria-label":x("archives.restoreSelected"),onClick:N,children:x("archives.restore")}),f({disabled:v,className:"dsham_btnDanger","aria-label":x("archives.deleteSelected"),onClick:_,children:x("archives.deleteSelectionShort")})]})]}),s>0&&(0,n.jsx)("p",{className:"dsham_settingsSelectionScope",role:"status",children:x("archives.selectionHiddenHint",{hidden:s})})]})}e(Bs,"ArchiveSelectionToolbar");function Hs({checked:r,indeterminate:s=!1,disabled:i=!1,label:u,onChange:m}){return(0,n.jsx)(us,{checked:r,indeterminate:s,disabled:i,label:u,onChange:m})}e(Hs,"ArchiveSelectionCheckbox");function qs(){return(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:16,height:16,"aria-hidden":!0,focusable:"false",children:[3.5,8,12.5].map(r=>(0,n.jsx)("circle",{cx:r,cy:8,r:1.15,fill:"none",stroke:"currentColor",strokeWidth:1.5},r))})}e(qs,"moreIcon");function Ra({busy:r,title:s,t:i,onPreview:u,onRestoreOpen:m,onDelete:v,onCopyId:x}){let[y,j]=(0,c.useState)(!1),N=e(L=>{if(!r){if(j(!1),L==="copyId")return x?.();if(L==="preview")return u?.();if(L==="restoreOpen")return m?.();L==="delete"&&v?.()}},"choose"),_=[...u?[{id:"preview",label:i("discovery.preview"),icon:(0,n.jsx)(p.IconBrowseOutlineMedium,{size:16}),danger:!1}]:[],...m?[{id:"restoreOpen",label:i("archives.restoreOpen"),icon:(0,n.jsx)(p.IconUnarchiveOutlineMedium,{size:16}),danger:!1}]:[],...x?[{id:"copyId",label:i("details.copyId"),icon:(0,n.jsx)(p.IconCopyOutlineMedium,{size:16}),danger:!1}]:[],...v?[{id:"delete",label:i("menu.deleteSession"),icon:(0,n.jsx)(p.IconTrashOutlineMedium,{size:16}),danger:!0}]:[]];return(0,n.jsx)(p.Menu,{open:!r&&y,align:"end",portal:!0,dense:!0,items:_,onSelect:N,onClose:e(()=>j(!1),"onClose"),anchor:f({variant:"outline",className:"dsham_iconAction",disabled:r,title:i("archives.moreActions"),"aria-label":i("archives.moreActions")+i("common.separator")+s,"aria-haspopup":"menu","aria-expanded":y&&!r,icon:qs(),onClick:e(()=>{r||j(L=>!L)},"onClick")})})}e(Ra,"ArchivedSessionMenu");function Ia({group:r,busy:s,onArchive:i,onRestore:u,onDelete:m,t:v}){let x=r.key===Wt,y=i?[{id:"archive",label:v(x?"archives.archiveUngrouped":"archives.archiveProject"),icon:(0,n.jsx)(p.IconArchiveOutlineMedium,{size:16}),danger:!0}]:[{id:"restore",label:v(x?"archives.restoreUngrouped":"archives.restoreProject"),icon:(0,n.jsx)(p.IconUnarchiveOutlineMedium,{size:16}),danger:!1},{id:"delete",label:v(x?"archives.deleteUngrouped":"archives.deleteProject"),icon:(0,n.jsx)(p.IconTrashOutlineMedium,{size:16}),danger:!0}],[j,N]=(0,c.useState)(!1),_=v(x?"archives.ungroupedActions":"archives.projectActions",{name:r.title}),L=e(D=>{s||(D==="archive"?i?.():D==="restore"?u?.():D==="delete"&&m?.())},"choose");return(0,n.jsx)(p.Menu,{open:!s&&j,align:"end",portal:!0,dense:!0,items:y,onSelect:e(D=>{N(!1),L(D)},"onSelect"),onClose:e(()=>N(!1),"onClose"),anchor:f({variant:"outline",className:"dsham_iconAction",disabled:s,"aria-label":_,"aria-haspopup":"menu","aria-expanded":j&&!s,icon:qs(),onClick:e(()=>{s||N(D=>!D)},"onClick")})})}e(Ia,"ArchivedGroupActions");let Wt="__ungrouped__";function ja(r){return r===Wt?{scope:"ungrouped"}:{scope:"workspace",workspaceId:r}}e(ja,"archivedBatchTargetForGroup");function St(r,s,i){let u=[...new Set(r??[])];if(i.scope==="all")return u;if(i.scope==="sessions"){let v=new Set(i.sessionIds??[]);return u.filter(x=>v.has(x))}if(i.scope==="workspace"){let v=new Set(s.find(x=>x.workspaceId===i.workspaceId)?.sessionIds??[]);return u.filter(x=>v.has(x))}let m=new Set(s.flatMap(v=>v.sessionIds));return u.filter(v=>!m.has(v))}e(St,"deriveArchivedBatchIds");function Ws(r){return[...new Set(r.flatMap(s=>s.sessions.map(i=>i.id)))]}e(Ws,"archivedSessionIdsInGroups");function Us(r,s){let i=new Set(s);return[...new Set(r)].filter(u=>i.has(u))}e(Us,"pruneArchivedSelection");function as(r,s,i){let u=new Set(r);for(let m of s)i?u.add(m):u.delete(m);return[...u]}e(as,"toggleArchivedSelection");function Vs(r,s){let i=r.deletedSessionIds.length,u=r.skippedSessionIds.length;return r.failures.length>0?{kind:"error",message:s("archives.deletePartial",{deleted:i,skipped:u,failed:r.failures.length,detail:r.failures[0].message})}:u>0&&i>0?{kind:"notice",message:s("archives.deleteSuccessWithSkipped",{deleted:i,skipped:u})}:u>0?{kind:"notice",message:s("archives.deleteSkipped",{n:u})}:{kind:"notice",message:s("archives.deleteSuccess",{n:i})}}e(Vs,"archivedDeleteFeedback");function Gs(r,s){let i=new Set(s);return Object.values(r).filter(u=>u.origin!=="subagent"&&!u.blank&&!i.has(u.id)).map(u=>u.id)}e(Gs,"unarchivedSessionIds");function Ks(r,s,i,u){let m=s.map(y=>({key:y.workspaceId,title:y.title,ids:new Set(y.sessionIds),sessions:[]})),v=[];for(let y of i){let j=r[y];if(j===void 0||j.origin==="subagent")continue;let N=m.find(_=>_.ids?.has(y));(N===void 0?v:N.sessions).push(j)}let x=m.filter(y=>y.sessions.length>0);return v.length>0&&x.push({key:Wt,title:u,sessions:v}),x}e(Ks,"deriveArchivedGroups");function $s(r,s,i,u,m=[]){let v=e((_,L)=>String(_).localeCompare(String(L),void 0,{numeric:!0,sensitivity:"base"}),"compareText"),x=new Map;if(Array.isArray(m))for(let _=0;_<m.length;_++)x.set(m[_],_);let y=e(_=>{let L=s==="created"?i[_.id]:_.updatedAt;return typeof L=="number"&&Number.isFinite(L)?L:Number.NEGATIVE_INFINITY},"timestampOf"),j=e((_,L)=>{if(s==="archived"){let D=x.get(_.id)??-1,ee=(x.get(L.id)??-1)-D;if(ee!==0)return ee}if(s!=="alphabetical"){let D=y(L)-y(_);if(Number.isFinite(D)&&D!==0)return D}return v(tr(_,u),tr(L,u))||v(_.id,L.id)},"compareSessions");return r.map(_=>({..._,sessions:[..._.sessions].sort(j)})).sort((_,L)=>{if(s==="archived"){let D=_.sessions[0]?.id,h=L.sessions[0]?.id,ee=D!==void 0?x.get(D)??-1:-1,de=(h!==void 0?x.get(h)??-1:-1)-ee;if(de!==0)return de}if(s!=="alphabetical"){let D=y(L.sessions[0])-y(_.sessions[0]);if(Number.isFinite(D)&&D!==0)return D}return v(_.title,L.title)||v(_.key,L.key)})}e($s,"sortArchivedGroups");let Ys={...Zn,...jn,"locale.language":"zh","service.unavailable":"\u670D\u52A1\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u91CD\u8BD5","common.close":"\u5173\u95ED","entry.location.title":"\u5165\u53E3\u5C55\u793A\u4F4D\u7F6E","entry.location.desc":"\u9009\u62E9\u5F52\u6863\u7BA1\u7406\u5165\u53E3\u7684\u5C55\u793A\u4F4D\u7F6E\uFF08\u81F3\u5C11\u4FDD\u7559\u4E00\u5904\uFF0C\u9632\u6B62\u65E0\u6CD5\u6253\u5F00\u9762\u677F\uFF09\u3002","entry.location.both":"\u4E24\u8FB9\u663E\u793A","entry.location.sidebar":"\u4EC5\u4FA7\u8FB9\u680F","entry.location.settings":"\u4EC5\u8BBE\u7F6E","entry.location.saveFailed":"\u4FDD\u5B58\u5165\u53E3\u8BBE\u7F6E\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u91CD\u542F\u5BBF\u4E3B\u8FDB\u7A0B","sidebar.favoriteStar.title":"\u4FA7\u680F\u6536\u85CF\u661F\u6807","sidebar.favoriteStar.desc":"\u9009\u62E9\u4FA7\u680F\u4F1A\u8BDD\u6536\u85CF\u661F\u6807\u7684\u5C55\u793A\u6A21\u5F0F\u3002\u9690\u85CF\u540E\u4ECD\u53EF\u901A\u8FC7\u53F3\u952E\u83DC\u5355\u6536\u85CF\u548C\u7B5B\u9009\u3002","sidebar.favoriteStar.all":"\u5168\u90E8\u663E\u793A","sidebar.favoriteStar.favorites":"\u4EC5\u5DF2\u6536\u85CF","sidebar.favoriteStar.none":"\u5B8C\u5168\u9690\u85CF","archives.archiveProject":"\u5F52\u6863\u8BE5\u9879\u76EE\u7684\u5168\u90E8\u804A\u5929","archives.archiveUngrouped":"\u5F52\u6863\u5168\u90E8\u672A\u5206\u7EC4\u804A\u5929","archives.archiveProjectDesc":"\u5C06\u201C{name}\u201D\u4E2D\u5168\u90E8 {n} \u6761\u672A\u5F52\u6863\u4F1A\u8BDD\u5F52\u6863\uFF0C\u4E0D\u53D7\u5F53\u524D\u641C\u7D22\u7B5B\u9009\u5F71\u54CD\u3002\u4E4B\u540E\u53EF\u5728\u201C\u5DF2\u5F52\u6863\u201D\u4E2D\u6062\u590D\u3002","archives.archiveUngroupedDesc":"\u5C06\u5168\u90E8 {n} \u6761\u672A\u5206\u7EC4\u7684\u672A\u5F52\u6863\u4F1A\u8BDD\u5F52\u6863\uFF0C\u4E0D\u53D7\u5F53\u524D\u641C\u7D22\u7B5B\u9009\u5F71\u54CD\u3002\u4E4B\u540E\u53EF\u5728\u201C\u5DF2\u5F52\u6863\u201D\u4E2D\u6062\u590D\u3002","archives.tab.archived":"\u5DF2\u5F52\u6863","archives.tab.unarchived":"\u672A\u5F52\u6863","archives.searchUnarchived":"\u641C\u7D22\u672A\u5F52\u6863\u804A\u5929","archives.emptyUnarchived":"\u6682\u65E0\u672A\u5F52\u6863\u4F1A\u8BDD\u3002","archives.archiveSelected":"\u5F52\u6863","archives.openSession":"\u6253\u5F00","archives.moreActions":"\u66F4\u591A\u64CD\u4F5C","archives.archiveSelectedDesc":"\u5C06\u9009\u4E2D\u7684\u4F1A\u8BDD\u5F52\u6863\uFF0C\u5305\u542B\u5F53\u524D\u7B5B\u9009\u9690\u85CF\u7684\u5DF2\u9009\u9879\u3002\u4E4B\u540E\u53EF\u5728\u201C\u5DF2\u5F52\u6863\u201D\u4E2D\u67E5\u770B\u548C\u6062\u590D\u3002","archives.archiveSuccess":"\u5DF2\u5F52\u6863 {n} \u6761\u4F1A\u8BDD\u3002","archives.archiveBatchFailed":"\u6279\u91CF\u5F52\u6863\u5931\u8D25\uFF1A{detail}","archives.navigationUnavailable":"\u5F53\u524D\u5BBF\u4E3B\u65E0\u6CD5\u4FDD\u6301\u5F52\u6863\u5BF9\u8BDD\uFF0C\u8BF7\u4F7F\u7528\u201C\u6062\u590D\u5E76\u6253\u5F00\u201D\u3002","archives.sessionNotRetained":"\u5BBF\u4E3B\u672A\u4FDD\u7559\u76EE\u6807\u4F1A\u8BDD\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00\u6216\u6062\u590D\u540E\u518D\u8BD5\u3002","archives.restoreOpen":"\u6062\u590D\u6253\u5F00","archives.selectedCount":"\u5DF2\u9009 {n} \u6761","archives.selectionHiddenHint":"\u542B\u5F53\u524D\u672A\u663E\u793A\u7684 {hidden} \u6761\uFF0C\u4E5F\u5C06\u53C2\u4E0E\u64CD\u4F5C","archives.clearSelectionShort":"\u6E05\u7A7A","archives.restore":"\u6062\u590D","archives.archiveTitle":"\u5F52\u6863 {n} \u4E2A\u804A\u5929\uFF1F","archives.deleteSelectionShort":"\u5220\u9664","archives.clearSelection":"\u6E05\u7A7A\u9009\u62E9","group.ungrouped":"\u672A\u5206\u7EC4","session.new":"\u65B0\u4F1A\u8BDD","menu.deleteSession":"\u5220\u9664\u4F1A\u8BDD","archived.badge":"\u5F52\u6863\u4F1A\u8BDD","archives.title":"\u5F52\u6863\u4F1A\u8BDD","archives.description":"\u7BA1\u7406\u5DF2\u5F52\u6863\u4F1A\u8BDD\uFF0C\u6216\u9009\u62E9\u672A\u5F52\u6863\u4F1A\u8BDD\u8FDB\u884C\u6279\u91CF\u5F52\u6863\u3002","archives.viewProject":"GitHub","archives.feedback":"\u95EE\u9898\u53CD\u9988","archives.empty":"\u6682\u65E0\u5DF2\u5F52\u6863\u4F1A\u8BDD","archives.emptyFiltered":"\u6CA1\u6709\u7B26\u5408\u7B5B\u9009\u6761\u4EF6\u7684\u804A\u5929","archives.searchPlaceholder":"\u641C\u7D22\u5DF2\u5F52\u6863\u804A\u5929","archives.sortLabel":"\u6392\u5E8F\u65B9\u5F0F","archives.viewOptions":"\u89C6\u56FE\u9009\u9879","archives.sortArchived":"\u6700\u8FD1\u5F52\u6863","archives.sortUpdated":"\u66F4\u65B0\u65F6\u95F4","archives.sortCreated":"\u521B\u5EFA\u65F6\u95F4","archives.sortAlphabetical":"\u6309\u5B57\u6BCD\u987A\u5E8F","archives.projectFilter":"\u6309\u9879\u76EE\u7B5B\u9009","archives.allProjects":"\u6240\u6709\u9879\u76EE","discovery.timeRange":"\u65F6\u95F4\u8303\u56F4","organizer.allChats":"\u5168\u90E8\u804A\u5929","archives.sessionCount":"{n} \u4E2A\u804A\u5929","archives.selectAllFiltered":"\u5168\u9009\u5F53\u524D\u7B5B\u9009\u7ED3\u679C","archives.selectSession":"\u9009\u62E9\u4F1A\u8BDD\u201C{name}\u201D","archives.restoreSelected":"\u6062\u590D\u6240\u9009","archives.deleteSelected":"\u5220\u9664\u6240\u9009","archives.timestamp":"{date}\uFF0C{time}","archives.restoreProject":"\u6062\u590D\u9879\u76EE\u5168\u90E8\u804A\u5929","archives.restoreUngrouped":"\u5168\u90E8\u6062\u590D","archives.deleteProject":"\u5220\u9664\u9879\u76EE\u5168\u90E8\u804A\u5929","archives.deleteUngrouped":"\u5168\u90E8\u5220\u9664","archives.projectActions":"\u9879\u76EE\u201C{name}\u201D\u7684\u5F52\u6863\u64CD\u4F5C","archives.ungroupedActions":"\u672A\u5206\u7EC4\u804A\u5929\u7684\u5F52\u6863\u64CD\u4F5C","archives.restoreSuccess":"\u5DF2\u6062\u590D {n} \u4E2A\u5DF2\u5F52\u6863\u804A\u5929\u3002","archives.restoreBatchFailed":"\u6279\u91CF\u6062\u590D\u5931\u8D25\uFF1A{detail}","archives.deleteSelectedTitle":"\u5220\u9664\u6240\u9009\u5DF2\u5F52\u6863\u804A\u5929","archives.deleteSelectedDesc":"\u5C06\u6C38\u4E45\u5220\u9664\u6240\u9009\u7684 {n} \u4E2A\u5DF2\u5F52\u6863\u804A\u5929\u53CA\u5176\u5B50\u4EE3\u7406\uFF08\u542B\u6B63\u5728\u8FD0\u884C\u7684\uFF09\u548C\u8BB0\u5F55\u3002\u5176\u4ED6\u804A\u5929\u4E0D\u4F1A\u53D7\u5F71\u54CD\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002","archives.deleteSelectedConfirm":"\u5220\u9664\u6240\u9009\u804A\u5929","archives.deleteProjectTitle":"\u5220\u9664\u201C{name}\u201D\u4E2D\u7684\u5DF2\u5F52\u6863\u804A\u5929","archives.deleteProjectDesc":"\u5C06\u6C38\u4E45\u5220\u9664\u201C{name}\u201D\u4E2D\u7684 {n} \u4E2A\u5DF2\u5F52\u6863\u804A\u5929\u53CA\u5176\u5B50\u4EE3\u7406\u548C\u8BB0\u5F55\u3002\u9879\u76EE\u76EE\u5F55\u548C\u672A\u5F52\u6863\u804A\u5929\u4E0D\u4F1A\u53D7\u5F71\u54CD\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002","archives.deleteProjectConfirm":"\u5220\u9664\u9879\u76EE\u5168\u90E8\u804A\u5929","archives.deleteUngroupedTitle":"\u5220\u9664\u672A\u5206\u7EC4\u7684\u5DF2\u5F52\u6863\u804A\u5929","archives.deleteUngroupedDesc":"\u5C06\u6C38\u4E45\u5220\u9664\u672A\u5206\u7EC4\u4E2D\u7684 {n} \u4E2A\u5DF2\u5F52\u6863\u804A\u5929\u53CA\u5176\u5B50\u4EE3\u7406\u548C\u8BB0\u5F55\u3002\u5176\u4ED6\u9879\u76EE\u548C\u672A\u5F52\u6863\u804A\u5929\u4E0D\u4F1A\u53D7\u5F71\u54CD\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002","archives.deleteUngroupedConfirm":"\u5220\u9664\u672A\u5206\u7EC4\u7684\u5168\u90E8\u804A\u5929","archives.deleteBatchPending":"\u6B63\u5728\u5220\u9664\u5DF2\u5F52\u6863\u804A\u5929\u2026","archives.deleteSuccess":"\u5DF2\u5220\u9664 {n} \u4E2A\u5DF2\u5F52\u6863\u804A\u5929\u3002","archives.deleteSuccessWithSkipped":"\u5DF2\u5220\u9664 {deleted} \u4E2A\u5DF2\u5F52\u6863\u804A\u5929\uFF1B\u53E6\u6E05\u7406 {skipped} \u4E2A\u5DF2\u4E0D\u5B58\u5728\u4F1A\u8BDD\u7684\u5F52\u6863\u8BB0\u5F55\u3002","archives.deleteSkipped":"\u5DF2\u6E05\u7406 {n} \u4E2A\u5DF2\u4E0D\u5B58\u5728\u4F1A\u8BDD\u7684\u5F52\u6863\u8BB0\u5F55\u3002","archives.deletePartial":"\u5DF2\u5220\u9664 {deleted} \u4E2A\u804A\u5929\uFF0C\u6E05\u7406 {skipped} \u4E2A\u5DF2\u4E0D\u5B58\u5728\u4F1A\u8BDD\u7684\u5F52\u6863\u8BB0\u5F55\uFF1B{failed} \u4E2A\u5220\u9664\u5931\u8D25\uFF1A{detail}","archives.unarchiveUnknown":"\u4F1A\u8BDD\u5DF2\u4E0D\u5B58\u5728\uFF0C\u65E0\u6CD5\u53D6\u6D88\u5F52\u6863\u3002","archives.unarchiveFailed":"\u53D6\u6D88\u5F52\u6863\u5931\u8D25\uFF1A{detail}","archives.archiveUnknown":"\u4F1A\u8BDD\u5DF2\u4E0D\u5B58\u5728\uFF0C\u65E0\u6CD5\u5F52\u6863\u3002","archives.archiveFailed":"\u5F52\u6863\u5931\u8D25\uFF1A{detail}","archives.archiveActive":"\u4F1A\u8BDD\u4ECD\u5728\u8FD0\u884C\uFF08{kinds}\uFF09\u3002","archiveActive.title":"\u505C\u6B62\u5E76\u5F52\u6863","archiveActive.desc":"\u201C{name}\u201D\u4ECD\u6709\u6B63\u5728\u8FDB\u884C\u7684\u5DE5\u4F5C\uFF1A{kinds}\u3002\u5F52\u6863\u524D\u4F1A\u505C\u6B62\u8FD9\u4E9B\u5DE5\u4F5C\u3002","archiveActive.confirm":"\u505C\u6B62\u5E76\u5F52\u6863","archives.forkFailed":"\u5206\u53C9\u4F1A\u8BDD\u5931\u8D25\uFF1A{detail}","deleteSession.title":"\u5220\u9664\u4F1A\u8BDD","deleteSession.confirmTitle":"\u5220\u9664\u4F1A\u8BDD\uFF1F","deleteSession.desc":"\u5C06\u6C38\u4E45\u5220\u9664\u4F1A\u8BDD\u201C{name}\u201D\u53CA\u5176\u5B50\u4EE3\u7406\uFF08\u542B\u6B63\u5728\u8FD0\u884C\u7684\uFF09\u548C\u5168\u90E8\u8BB0\u5F55\uFF08\u5BF9\u8BDD\u5185\u5BB9\u3001\u7EDF\u8BA1\u3001\u7F13\u5B58\uFF09\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002","deleteSession.pending":"\u6B63\u5728\u5220\u9664\u4F1A\u8BDD\u2026","deleteSession.unknown":"\u4F1A\u8BDD\u5DF2\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u5220\u9664\u3002","deleteSession.failed":"\u5220\u9664\u4F1A\u8BDD\u5931\u8D25\uFF1A{detail}","menu.archiveWorkspace":"\u5F52\u6863\u5DE5\u4F5C\u533A","menu.copyWorkspacePath":"\u590D\u5236\u76EE\u5F55","menu.openInExplorer":"\u6253\u5F00\u76EE\u5F55","menu.moveSession":"\u79FB\u52A8\u5230\u5DE5\u4F5C\u533A","moveSession.noOtherWorkspaces":"\u6682\u65E0\u53EF\u79FB\u52A8\u7684\u5176\u4ED6\u5DE5\u4F5C\u533A","moveSession.success":"\u4F1A\u8BDD\u5DF2\u6210\u529F\u79FB\u52A8\u5230\u201C{name}\u201D","archiveWorkspace.title":"\u5F52\u6863 {n} \u4E2A\u4F1A\u8BDD\uFF1F","archiveWorkspace.desc":"\u8FD9\u4F1A\u5C06\u201C{name}\u201D\u4E2D\u7684\u4F1A\u8BDD\u5F52\u6863\u3002\u4E4B\u540E\u53EF\u4EE5\u5728\u201C\u8BBE\u7F6E \u2192 \u5F52\u6863\u4F1A\u8BDD\u201D\u4E2D\u627E\u5230\u5B83\u4EEC\u3002","archiveWorkspace.confirm":"\u5168\u90E8\u5F52\u6863","archiveWorkspace.pending":"\u6B63\u5728\u5F52\u6863\u4F1A\u8BDD\u2026","date.ymd":"{y}\u5E74{m}\u6708{d}\u65E5"},Zs={...Jn,..._n,"locale.language":"en","service.unavailable":"The service is not ready. Please retry.","common.close":"Close","entry.location.title":"Entry placement","entry.location.desc":"Choose where to show the entry (at least one is retained to avoid losing access).","entry.location.both":"Both","entry.location.sidebar":"Sidebar only","entry.location.settings":"Settings only","entry.location.saveFailed":"Failed to save entry location. Please check your network or restart the host.","sidebar.favoriteStar.title":"Sidebar favorite star","sidebar.favoriteStar.desc":"Choose how favorite stars are displayed on sidebar session rows. When hidden, stars can still be toggled via context menu.","sidebar.favoriteStar.all":"Show all","sidebar.favoriteStar.favorites":"Favorites only","sidebar.favoriteStar.none":"Hide all","archives.moreActions":"More actions","archives.archiveProject":"Archive all chats in this project","archives.archiveUngrouped":"Archive all ungrouped chats","archives.archiveProjectDesc":"Archive all {n} unarchived sessions in \u201C{name}\u201D, regardless of the current search filter. You can restore them in Archived.","archives.archiveUngroupedDesc":"Archive all {n} ungrouped, unarchived sessions, regardless of the current search filter. You can restore them in Archived.","archives.tab.archived":"Archived","archives.tab.unarchived":"Unarchived","archives.searchUnarchived":"Search unarchived chats","archives.emptyUnarchived":"No unarchived sessions.","archives.archiveSelected":"Archive","archives.openSession":"Open session","archives.archiveSelectedDesc":"Archive the selected sessions, including selections hidden by the current filter. You can view and restore them in Archived.","archives.archiveSuccess":"Archived {n} sessions.","archives.archiveBatchFailed":"Batch archive failed: {detail}","archives.navigationUnavailable":"This host cannot keep the conversation archived while opening it. Use \u201CRestore and open\u201D instead.","archives.sessionNotRetained":"The host did not keep the requested conversation open. Try again, or restore it before opening.","archives.restoreOpen":"Restore and open","archives.selectedCount":"{n} selected","archives.selectionHiddenHint":"Includes {hidden} hidden by the current filter; actions apply to them too.","archives.clearSelectionShort":"Clear","archives.restore":"Restore","archives.archiveTitle":"Archive {n} chats?","archives.deleteSelectionShort":"Delete","archives.clearSelection":"Clear selection","group.ungrouped":"Ungrouped","session.new":"New Session","menu.deleteSession":"Delete session","archived.badge":"Archived sessions","archives.title":"Archived sessions","archives.description":"Manage archived sessions or select unarchived sessions to archive in bulk.","archives.viewProject":"GitHub","archives.feedback":"Issues","archives.empty":"No archived sessions.","archives.emptyFiltered":"No chats match your filters.","archives.searchPlaceholder":"Search archived chats","archives.sortLabel":"Sort order","archives.viewOptions":"View options","archives.sortArchived":"Recently archived","archives.sortUpdated":"Last updated","archives.sortCreated":"Created","archives.sortAlphabetical":"Alphabetical","archives.projectFilter":"Filter by project","archives.allProjects":"All projects","discovery.timeRange":"Date range","organizer.allChats":"All chats","archives.sessionCount":"{n} chats","archives.selectAllFiltered":"Select all results","archives.selectSession":"Select chat {name}","archives.restoreSelected":"Restore selected","archives.deleteSelected":"Delete selected","archives.timestamp":"{date}, {time}","archives.restoreProject":"Restore all chats in this project","archives.restoreUngrouped":"Restore all","archives.deleteProject":"Delete all chats in this project","archives.deleteUngrouped":"Delete all","archives.projectActions":"Archive actions for project {name}","archives.ungroupedActions":"Archive actions for ungrouped chats","archives.restoreSuccess":"Restored {n} archived chats.","archives.restoreBatchFailed":"Could not restore the archived chats: {detail}","archives.deleteSelectedTitle":"Delete selected archived chats","archives.deleteSelectedDesc":"This permanently deletes the selected {n} archived chats, their child agents (including any that are still running), and their records. Other chats are not affected. This cannot be undone.","archives.deleteSelectedConfirm":"Delete selected chats","archives.deleteProjectTitle":"Delete archived chats in {name}","archives.deleteProjectDesc":"This permanently deletes the {n} archived chats in {name}, their child agents, and their records. The project directory and unarchived chats are not affected. This cannot be undone.","archives.deleteProjectConfirm":"Delete all project chats","archives.deleteUngroupedTitle":"Delete ungrouped archived chats","archives.deleteUngroupedDesc":"This permanently deletes the {n} ungrouped archived chats, their child agents, and their records. Other projects and unarchived chats are not affected. This cannot be undone.","archives.deleteUngroupedConfirm":"Delete all ungrouped chats","archives.deleteBatchPending":"Deleting archived chats\u2026","archives.deleteSuccess":"Deleted {n} archived chats.","archives.deleteSuccessWithSkipped":"Deleted {deleted} archived chats and cleared {skipped} stale archive entries for sessions that no longer exist.","archives.deleteSkipped":"Cleared {n} stale archive entries for sessions that no longer exist.","archives.deletePartial":"Deleted {deleted} chats and cleared {skipped} stale archive entries; {failed} could not be deleted: {detail}","archives.unarchiveUnknown":"This session no longer exists, so it cannot be unarchived.","archives.unarchiveFailed":"Could not unarchive the session: {detail}","archives.archiveUnknown":"This session no longer exists, so it cannot be archived.","archives.archiveFailed":"Could not archive the session: {detail}","archives.archiveActive":"This conversation is still running ({kinds}).","archiveActive.title":"Stop and archive","archiveActive.desc":"\u201C{name}\u201D still has work in progress: {kinds}. Archiving stops that work first.","archiveActive.confirm":"Stop and archive","archives.forkFailed":"Could not fork the session: {detail}","deleteSession.title":"Delete session","deleteSession.confirmTitle":"Delete session?","deleteSession.desc":"This permanently deletes session \u201C{name}\u201D, its child agents (including any that are still running), and all of its records (conversation, stats, cache). This cannot be undone.","deleteSession.pending":"Deleting session\u2026","deleteSession.unknown":"This session no longer exists or was already deleted.","deleteSession.failed":"Could not delete the session: {detail}","menu.archiveWorkspace":"Archive workspace","menu.copyWorkspacePath":"Copy folder path","menu.openInExplorer":"Open folder","menu.moveSession":"Move to workspace","moveSession.noOtherWorkspaces":"No other workspaces available","moveSession.success":"Session successfully moved to \u201C{name}\u201D","archiveWorkspace.title":"Archive {n} conversations?","archiveWorkspace.desc":"This archives all conversations in \u201C{name}\u201D. You can find them later in Archived sessions.","archiveWorkspace.confirm":"Archive all","archiveWorkspace.pending":"Archiving conversations\u2026","date.ymd":"{y}-{m}-{d}"},Js={...Qn,...Fn,"locale.language":"ru","service.unavailable":"\u0421\u0435\u0440\u0432\u0438\u0441 \u0435\u0449\u0451 \u043D\u0435 \u0433\u043E\u0442\u043E\u0432. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.","common.close":"\u0417\u0430\u043A\u0440\u044B\u0442\u044C","entry.location.title":"\u0420\u0430\u0441\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043F\u0443\u043D\u043A\u0442\u0430","entry.location.desc":"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435, \u0433\u0434\u0435 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0442\u044C \u043F\u0443\u043D\u043A\u0442 \u0432\u0445\u043E\u0434\u0430 (\u0445\u043E\u0442\u044F \u0431\u044B \u043E\u0434\u0438\u043D \u043E\u0441\u0442\u0430\u0435\u0442\u0441\u044F \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u043C).","entry.location.both":"\u041E\u0431\u0430 \u043C\u0435\u0441\u0442\u0430","entry.location.sidebar":"\u0422\u043E\u043B\u044C\u043A\u043E \u0431\u043E\u043A\u043E\u0432\u0430\u044F \u043F\u0430\u043D\u0435\u043B\u044C","entry.location.settings":"\u0422\u043E\u043B\u044C\u043A\u043E \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438","entry.location.saveFailed":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u0440\u0430\u0441\u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043F\u0443\u043D\u043A\u0442\u0430. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0441\u0435\u0442\u044C \u0438\u043B\u0438 \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u0445\u043E\u0441\u0442.","sidebar.favoriteStar.title":"\u0417\u0432\u0435\u0437\u0434\u0430 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u0432 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438","sidebar.favoriteStar.desc":"\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0440\u0435\u0436\u0438\u043C \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0437\u0432\u0435\u0437\u0434 \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u0432 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438. \u041F\u0440\u0438 \u0441\u043A\u0440\u044B\u0442\u0438\u0438 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u0432 \u043C\u0435\u043D\u044E \u043E\u0441\u0442\u0430\u044E\u0442\u0441\u044F \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u043C\u0438.","sidebar.favoriteStar.all":"\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0432\u0441\u0435","sidebar.favoriteStar.favorites":"\u0422\u043E\u043B\u044C\u043A\u043E \u0438\u0437\u0431\u0440\u0430\u043D\u043D\u044B\u0435","sidebar.favoriteStar.none":"\u0421\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435","archives.moreActions":"\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E","archives.archiveProject":"\u0417\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u0441\u0435 \u0447\u0430\u0442\u044B \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430","archives.archiveUngrouped":"\u0417\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u0441\u0435 \u043D\u0435\u0441\u0433\u0440\u0443\u043F\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B","archives.archiveProjectDesc":"\u0417\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u0441\u0435 {n} \u043D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0441\u0435\u0441\u0441\u0438\u0439 \u0432 \xAB{name}\xBB, \u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E \u043E\u0442 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0444\u0438\u043B\u044C\u0442\u0440\u0430 \u043F\u043E\u0438\u0441\u043A\u0430. \u0418\u0445 \u043C\u043E\u0436\u043D\u043E \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u0410\u0440\u0445\u0438\u0432\xBB.","archives.archiveUngroupedDesc":"\u0417\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u0441\u0435 {n} \u043D\u0435\u0441\u0433\u0440\u0443\u043F\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u043D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0441\u0435\u0441\u0441\u0438\u0439, \u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C\u043E \u043E\u0442 \u0442\u0435\u043A\u0443\u0449\u0435\u0433\u043E \u0444\u0438\u043B\u044C\u0442\u0440\u0430 \u043F\u043E\u0438\u0441\u043A\u0430. \u0418\u0445 \u043C\u043E\u0436\u043D\u043E \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u0410\u0440\u0445\u0438\u0432\xBB.","archives.tab.archived":"\u0410\u0440\u0445\u0438\u0432","archives.tab.unarchived":"\u041D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435","archives.searchUnarchived":"\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u043D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u043C \u0447\u0430\u0442\u0430\u043C","archives.emptyUnarchived":"\u041D\u0435\u0442 \u043D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0441\u0435\u0441\u0441\u0438\u0439.","archives.archiveSelected":"\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C","archives.openSession":"\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E","archives.archiveSelectedDesc":"\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0441\u0435\u0441\u0441\u0438\u0438, \u0432\u043A\u043B\u044E\u0447\u0430\u044F \u0441\u043A\u0440\u044B\u0442\u044B\u0435 \u0442\u0435\u043A\u0443\u0449\u0438\u043C \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u043C. \u0418\u0445 \u043C\u043E\u0436\u043D\u043E \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u0410\u0440\u0445\u0438\u0432\xBB.","archives.archiveSuccess":"\u0417\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043E \u0441\u0435\u0441\u0441\u0438\u0439: {n}.","archives.archiveBatchFailed":"\u041F\u0430\u043A\u0435\u0442\u043D\u0430\u044F \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u044F \u043D\u0435 \u0443\u0434\u0430\u043B\u0430\u0441\u044C: {detail}","archives.navigationUnavailable":"\u042D\u0442\u043E\u0442 \u0445\u043E\u0441\u0442 \u043D\u0435 \u043C\u043E\u0436\u0435\u0442 \u0434\u0435\u0440\u0436\u0430\u0442\u044C \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440 \u0432 \u0430\u0440\u0445\u0438\u0432\u0435 \u043F\u0440\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u0438\u0438. \u0412\u043C\u0435\u0441\u0442\u043E \u044D\u0442\u043E\u0433\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \xAB\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u044C\xBB.","archives.sessionNotRetained":"\u0425\u043E\u0441\u0442 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B \u0437\u0430\u043F\u0440\u043E\u0448\u0435\u043D\u043D\u044B\u0439 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440 \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u043C. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u0438\u043B\u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0435 \u0435\u0433\u043E \u043F\u0435\u0440\u0435\u0434 \u043E\u0442\u043A\u0440\u044B\u0442\u0438\u0435\u043C.","archives.restoreOpen":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u044C","archives.selectedCount":"\u0412\u044B\u0431\u0440\u0430\u043D\u043E: {n}","archives.selectionHiddenHint":"\u0412\u043A\u043B\u044E\u0447\u0430\u0435\u0442 {hidden}, \u0441\u043A\u0440\u044B\u0442\u044B\u0445 \u0442\u0435\u043A\u0443\u0449\u0438\u043C \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u043C; \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u043F\u0440\u0438\u043C\u0435\u043D\u044F\u044E\u0442\u0441\u044F \u0438 \u043A \u043D\u0438\u043C.","archives.clearSelectionShort":"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C","archives.restore":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C","archives.archiveTitle":"\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C {n} \u0447\u0430\u0442\u043E\u0432?","archives.deleteSelectionShort":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C","archives.clearSelection":"\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0432\u044B\u0431\u043E\u0440","group.ungrouped":"\u0411\u0435\u0437 \u0433\u0440\u0443\u043F\u043F\u044B","session.new":"\u041D\u043E\u0432\u0430\u044F \u0441\u0435\u0441\u0441\u0438\u044F","menu.deleteSession":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E","archived.badge":"\u0410\u0440\u0445\u0438\u0432 \u0441\u0435\u0441\u0441\u0438\u0439","archives.title":"\u0410\u0440\u0445\u0438\u0432 \u0441\u0435\u0441\u0441\u0438\u0439","archives.description":"\u0423\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u043C\u0438 \u0441\u0435\u0441\u0441\u0438\u044F\u043C\u0438 \u0438\u043B\u0438 \u0432\u044B\u0431\u043E\u0440 \u043D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0434\u043B\u044F \u043F\u0430\u043A\u0435\u0442\u043D\u043E\u0439 \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u0438.","archives.viewProject":"GitHub","archives.feedback":"\u041F\u0440\u043E\u0431\u043B\u0435\u043C\u044B","archives.empty":"\u041D\u0435\u0442 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0441\u0435\u0441\u0441\u0438\u0439.","archives.emptyFiltered":"\u041D\u0438 \u043E\u0434\u0438\u043D \u0447\u0430\u0442 \u043D\u0435 \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0443\u0435\u0442 \u0432\u0430\u0448\u0438\u043C \u0444\u0438\u043B\u044C\u0442\u0440\u0430\u043C.","archives.searchPlaceholder":"\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u043C \u0447\u0430\u0442\u0430\u043C","archives.sortLabel":"\u0421\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u043A\u0430","archives.viewOptions":"\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B \u0432\u0438\u0434\u0430","archives.sortArchived":"\u041D\u0435\u0434\u0430\u0432\u043D\u043E \u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435","archives.sortUpdated":"\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0435\u0435 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435","archives.sortCreated":"\u0414\u0430\u0442\u0430 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F","archives.sortAlphabetical":"\u041F\u043E \u0430\u043B\u0444\u0430\u0432\u0438\u0442\u0443","archives.projectFilter":"\u0424\u0438\u043B\u044C\u0442\u0440 \u043F\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0443","archives.allProjects":"\u0412\u0441\u0435 \u043F\u0440\u043E\u0435\u043A\u0442\u044B","discovery.timeRange":"\u041F\u0435\u0440\u0438\u043E\u0434","organizer.allChats":"\u0412\u0441\u0435 \u0447\u0430\u0442\u044B","archives.sessionCount":"{n} \u0447\u0430\u0442\u043E\u0432","archives.selectAllFiltered":"\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0432\u0441\u0435 \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B","archives.selectSession":"\u0412\u044B\u0431\u0440\u0430\u0442\u044C \u0447\u0430\u0442 {name}","archives.restoreSelected":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435","archives.deleteSelected":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435","archives.timestamp":"{date}, {time}","archives.restoreProject":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0432\u0441\u0435 \u0447\u0430\u0442\u044B \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430","archives.restoreUngrouped":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0432\u0441\u0435","archives.deleteProject":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u0441\u0435 \u0447\u0430\u0442\u044B \u044D\u0442\u043E\u0433\u043E \u043F\u0440\u043E\u0435\u043A\u0442\u0430","archives.deleteUngrouped":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u0441\u0435","archives.projectActions":"\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u0438 \u0434\u043B\u044F \u043F\u0440\u043E\u0435\u043A\u0442\u0430 {name}","archives.ungroupedActions":"\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u0430\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u0438 \u0434\u043B\u044F \u043D\u0435\u0441\u0433\u0440\u0443\u043F\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432","archives.restoreSuccess":"\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432: {n}.","archives.restoreBatchFailed":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B: {detail}","archives.deleteSelectedTitle":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B","archives.deleteSelectedDesc":"\u042D\u0442\u043E \u043E\u043A\u043E\u043D\u0447\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u0443\u0434\u0430\u043B\u0438\u0442 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 {n} \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432, \u0438\u0445 \u0434\u043E\u0447\u0435\u0440\u043D\u0438\u0435 \u0430\u0433\u0435\u043D\u0442\u044B (\u0432\u043A\u043B\u044E\u0447\u0430\u044F \u0435\u0449\u0451 \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0449\u0438\u0435) \u0438 \u0438\u0445 \u0437\u0430\u043F\u0438\u0441\u0438. \u0414\u0440\u0443\u0433\u0438\u0435 \u0447\u0430\u0442\u044B \u043D\u0435 \u0437\u0430\u0442\u0440\u0430\u0433\u0438\u0432\u0430\u044E\u0442\u0441\u044F. \u042D\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043D\u0435\u043E\u0431\u0440\u0430\u0442\u0438\u043C\u043E.","archives.deleteSelectedConfirm":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B","archives.deleteProjectTitle":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B \u0432 {name}","archives.deleteProjectDesc":"\u042D\u0442\u043E \u043E\u043A\u043E\u043D\u0447\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u0443\u0434\u0430\u043B\u0438\u0442 {n} \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432 \u0432 {name}, \u0438\u0445 \u0434\u043E\u0447\u0435\u0440\u043D\u0438\u0435 \u0430\u0433\u0435\u043D\u0442\u044B \u0438 \u0437\u0430\u043F\u0438\u0441\u0438. \u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u043F\u0440\u043E\u0435\u043A\u0442\u0430 \u0438 \u043D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B \u043D\u0435 \u0437\u0430\u0442\u0440\u0430\u0433\u0438\u0432\u0430\u044E\u0442\u0441\u044F. \u042D\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043D\u0435\u043E\u0431\u0440\u0430\u0442\u0438\u043C\u043E.","archives.deleteProjectConfirm":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u0441\u0435 \u0447\u0430\u0442\u044B \u043F\u0440\u043E\u0435\u043A\u0442\u0430","archives.deleteUngroupedTitle":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u043D\u0435\u0441\u0433\u0440\u0443\u043F\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B","archives.deleteUngroupedDesc":"\u042D\u0442\u043E \u043E\u043A\u043E\u043D\u0447\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u0443\u0434\u0430\u043B\u0438\u0442 {n} \u043D\u0435\u0441\u0433\u0440\u0443\u043F\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432, \u0438\u0445 \u0434\u043E\u0447\u0435\u0440\u043D\u0438\u0435 \u0430\u0433\u0435\u043D\u0442\u044B \u0438 \u0437\u0430\u043F\u0438\u0441\u0438. \u0414\u0440\u0443\u0433\u0438\u0435 \u043F\u0440\u043E\u0435\u043A\u0442\u044B \u0438 \u043D\u0435\u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B \u043D\u0435 \u0437\u0430\u0442\u0440\u0430\u0433\u0438\u0432\u0430\u044E\u0442\u0441\u044F. \u042D\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043D\u0435\u043E\u0431\u0440\u0430\u0442\u0438\u043C\u043E.","archives.deleteUngroupedConfirm":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u0441\u0435 \u043D\u0435\u0441\u0433\u0440\u0443\u043F\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0447\u0430\u0442\u044B","archives.deleteBatchPending":"\u0423\u0434\u0430\u043B\u0435\u043D\u0438\u0435 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432\u2026","archives.deleteSuccess":"\u0423\u0434\u0430\u043B\u0435\u043D\u043E \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432: {n}.","archives.deleteSuccessWithSkipped":"\u0423\u0434\u0430\u043B\u0435\u043D\u043E {deleted} \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0447\u0430\u0442\u043E\u0432 \u0438 \u043E\u0447\u0438\u0449\u0435\u043D\u043E {skipped} \u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u0445 \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0430\u0440\u0445\u0438\u0432\u0430 \u0434\u043B\u044F \u043D\u0435\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0445 \u0441\u0435\u0441\u0441\u0438\u0439.","archives.deleteSkipped":"\u041E\u0447\u0438\u0449\u0435\u043D\u043E {n} \u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u0445 \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0430\u0440\u0445\u0438\u0432\u0430 \u0434\u043B\u044F \u043D\u0435\u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0445 \u0441\u0435\u0441\u0441\u0438\u0439.","archives.deletePartial":"\u0423\u0434\u0430\u043B\u0435\u043D\u043E {deleted} \u0447\u0430\u0442\u043E\u0432 \u0438 \u043E\u0447\u0438\u0449\u0435\u043D\u043E {skipped} \u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0448\u0438\u0445 \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u0430\u0440\u0445\u0438\u0432\u0430; {failed} \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0443\u0434\u0430\u043B\u0438\u0442\u044C: {detail}","archives.unarchiveUnknown":"\u042D\u0442\u0430 \u0441\u0435\u0441\u0441\u0438\u044F \u0431\u043E\u043B\u044C\u0448\u0435 \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0435\u0451 \u043D\u0435\u043B\u044C\u0437\u044F \u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430.","archives.unarchiveFailed":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E \u0438\u0437 \u0430\u0440\u0445\u0438\u0432\u0430: {detail}","archives.archiveUnknown":"\u042D\u0442\u0430 \u0441\u0435\u0441\u0441\u0438\u044F \u0431\u043E\u043B\u044C\u0448\u0435 \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442, \u043F\u043E\u044D\u0442\u043E\u043C\u0443 \u0435\u0451 \u043D\u0435\u043B\u044C\u0437\u044F \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C.","archives.archiveFailed":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E: {detail}","archives.archiveActive":"\u042D\u0442\u043E\u0442 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440 \u0432\u0441\u0451 \u0435\u0449\u0451 \u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F ({kinds}).","archiveActive.title":"\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C","archiveActive.desc":"\u0412 \xAB{name}\xBB \u0435\u0449\u0451 \u0438\u0434\u0451\u0442 \u0440\u0430\u0431\u043E\u0442\u0430: {kinds}. \u0410\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u044F \u0441\u043D\u0430\u0447\u0430\u043B\u0430 \u043E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442 \u0435\u0451.","archiveActive.confirm":"\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438 \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C","archives.forkFailed":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0437\u0434\u0430\u0442\u044C \u0432\u0435\u0442\u043A\u0443 \u0441\u0435\u0441\u0441\u0438\u0438: {detail}","deleteSession.title":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E","deleteSession.confirmTitle":"\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E?","deleteSession.desc":"\u042D\u0442\u043E \u043E\u043A\u043E\u043D\u0447\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u0443\u0434\u0430\u043B\u0438\u0442 \u0441\u0435\u0441\u0441\u0438\u044E \xAB{name}\xBB, \u0435\u0451 \u0434\u043E\u0447\u0435\u0440\u043D\u0438\u0435 \u0430\u0433\u0435\u043D\u0442\u044B (\u0432\u043A\u043B\u044E\u0447\u0430\u044F \u0435\u0449\u0451 \u0440\u0430\u0431\u043E\u0442\u0430\u044E\u0449\u0438\u0435) \u0438 \u0432\u0441\u0435 \u0435\u0451 \u0437\u0430\u043F\u0438\u0441\u0438 (\u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440, \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0443, \u043A\u044D\u0448). \u042D\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043D\u0435\u043E\u0431\u0440\u0430\u0442\u0438\u043C\u043E.","deleteSession.pending":"\u0423\u0434\u0430\u043B\u0435\u043D\u0438\u0435 \u0441\u0435\u0441\u0441\u0438\u0438\u2026","deleteSession.unknown":"\u042D\u0442\u0430 \u0441\u0435\u0441\u0441\u0438\u044F \u0431\u043E\u043B\u044C\u0448\u0435 \u043D\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u0435\u0442 \u0438\u043B\u0438 \u0443\u0436\u0435 \u0443\u0434\u0430\u043B\u0435\u043D\u0430.","deleteSession.failed":"\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0443\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E: {detail}","menu.archiveWorkspace":"\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0440\u0430\u0431\u043E\u0447\u0443\u044E \u043E\u0431\u043B\u0430\u0441\u0442\u044C","menu.copyWorkspacePath":"\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u0443\u0442\u044C \u043A \u043F\u0430\u043F\u043A\u0435","menu.openInExplorer":"\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043F\u0430\u043F\u043A\u0443","menu.moveSession":"\u041F\u0435\u0440\u0435\u043C\u0435\u0441\u0442\u0438\u0442\u044C \u0432 \u043F\u0440\u043E\u0435\u043A\u0442","moveSession.noOtherWorkspaces":"\u041D\u0435\u0442 \u0434\u0440\u0443\u0433\u0438\u0445 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0445 \u043F\u0440\u043E\u0435\u043A\u0442\u043E\u0432","moveSession.success":"\u0421\u0435\u0441\u0441\u0438\u044F \u0443\u0441\u043F\u0435\u0448\u043D\u043E \u043F\u0435\u0440\u0435\u043C\u0435\u0449\u0435\u043D\u0430 \u0432 \xAB{name}\xBB","archiveWorkspace.title":"\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C {n} \u0441\u0435\u0441\u0441\u0438\u0439?","archiveWorkspace.desc":"\u042D\u0442\u043E \u0437\u0430\u0430\u0440\u0445\u0438\u0432\u0438\u0440\u0443\u0435\u0442 \u0441\u0435\u0441\u0441\u0438\u0438 \u0432 \xAB{name}\xBB. \u0418\u0445 \u043C\u043E\u0436\u043D\u043E \u043D\u0430\u0439\u0442\u0438 \u043F\u043E\u0437\u0436\u0435 \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u0410\u0440\u0445\u0438\u0432\xBB.","archiveWorkspace.confirm":"\u0410\u0440\u0445\u0438\u0432\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432\u0441\u0435","archiveWorkspace.pending":"\u0410\u0440\u0445\u0438\u0432\u0430\u0446\u0438\u044F \u0441\u0435\u0441\u0441\u0438\u0439\u2026","date.ymd":"{y}-{m}-{d}"},Qs={...Xn,...Mn,"locale.language":"ja","service.unavailable":"\u30B5\u30FC\u30D3\u30B9\u306F\u307E\u3060\u6E96\u5099\u304C\u3067\u304D\u3066\u3044\u307E\u305B\u3093\u3002\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002","common.close":"\u9589\u3058\u308B","entry.location.title":"\u5165\u53E3\u306E\u8868\u793A\u4F4D\u7F6E","entry.location.desc":"\u30A2\u30FC\u30AB\u30A4\u30D6\u7BA1\u7406\u3078\u306E\u5165\u308A\u53E3\u306E\u8868\u793A\u4F4D\u7F6E\u3092\u9078\u629E\u3057\u307E\u3059\uFF08\u30D1\u30CD\u30EB\u3092\u958B\u3051\u306A\u304F\u306A\u308B\u306E\u3092\u9632\u3050\u305F\u3081\u3001\u6700\u4F4E1\u3064\u306F\u4FDD\u6301\u3055\u308C\u307E\u3059\uFF09\u3002","entry.location.both":"\u4E21\u65B9\u8868\u793A","entry.location.sidebar":"\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u307F","entry.location.settings":"\u8A2D\u5B9A\u306E\u307F","entry.location.saveFailed":"\u5165\u53E3\u8A2D\u5B9A\u306E\u4FDD\u5B58\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u3092\u78BA\u8A8D\u3059\u308B\u304B\u3001\u30DB\u30B9\u30C8\u30D7\u30ED\u30BB\u30B9\u3092\u518D\u8D77\u52D5\u3057\u3066\u304F\u3060\u3055\u3044","sidebar.favoriteStar.title":"\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u304A\u6C17\u306B\u5165\u308A\u661F\u6A19","sidebar.favoriteStar.desc":"\u30B5\u30A4\u30C9\u30D0\u30FC\u30BB\u30C3\u30B7\u30E7\u30F3\u884C\u3067\u306E\u304A\u6C17\u306B\u5165\u308A\u661F\u6A19\u306E\u8868\u793A\u30E2\u30FC\u30C9\u3092\u9078\u629E\u3057\u307E\u3059\u3002\u975E\u8868\u793A\u6642\u3082\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u64CD\u4F5C\u3067\u304D\u307E\u3059\u3002","sidebar.favoriteStar.all":"\u3059\u3079\u3066\u8868\u793A","sidebar.favoriteStar.favorites":"\u304A\u6C17\u306B\u5165\u308A\u306E\u307F","sidebar.favoriteStar.none":"\u5B8C\u5168\u306B\u975E\u8868\u793A","archives.archiveProject":"\u3053\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u5168\u30C1\u30E3\u30C3\u30C8\u3092\u30A2\u30FC\u30AB\u30A4\u30D6","archives.archiveUngrouped":"\u672A\u5206\u985E\u30C1\u30E3\u30C3\u30C8\u3092\u3059\u3079\u3066\u30A2\u30FC\u30AB\u30A4\u30D6","archives.archiveProjectDesc":"\u73FE\u5728\u306E\u691C\u7D22\u30D5\u30A3\u30EB\u30BF\u30FC\u306B\u95A2\u4FC2\u306A\u304F\u3001\u300C{name}\u300D\u5185\u306E\u672A\u30A2\u30FC\u30AB\u30A4\u30D6\u30BB\u30C3\u30B7\u30E7\u30F3\u5168 {n} \u4EF6\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\u3002\u5F8C\u304B\u3089\u300C\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u300D\u3067\u5FA9\u5143\u3067\u304D\u307E\u3059\u3002","archives.archiveUngroupedDesc":"\u73FE\u5728\u306E\u691C\u7D22\u30D5\u30A3\u30EB\u30BF\u30FC\u306B\u95A2\u4FC2\u306A\u304F\u3001\u672A\u5206\u985E\u306E\u672A\u30A2\u30FC\u30AB\u30A4\u30D6\u30BB\u30C3\u30B7\u30E7\u30F3\u5168 {n} \u4EF6\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\u3002\u5F8C\u304B\u3089\u300C\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u300D\u3067\u5FA9\u5143\u3067\u304D\u307E\u3059\u3002","archives.tab.archived":"\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F","archives.tab.unarchived":"\u672A\u30A2\u30FC\u30AB\u30A4\u30D6","archives.searchUnarchived":"\u672A\u30A2\u30FC\u30AB\u30A4\u30D6\u30C1\u30E3\u30C3\u30C8\u3092\u691C\u7D22","archives.emptyUnarchived":"\u672A\u30A2\u30FC\u30AB\u30A4\u30D6\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u3042\u308A\u307E\u305B\u3093\u3002","archives.archiveSelected":"\u30A2\u30FC\u30AB\u30A4\u30D6","archives.openSession":"\u958B\u304F","archives.moreActions":"\u305D\u306E\u4ED6\u306E\u64CD\u4F5C","archives.archiveSelectedDesc":"\u9078\u629E\u3057\u305F\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\uFF08\u73FE\u5728\u306E\u30D5\u30A3\u30EB\u30BF\u30FC\u3067\u975E\u8868\u793A\u306E\u9078\u629E\u9805\u76EE\u3092\u542B\u307F\u307E\u3059\uFF09\u3002\u5F8C\u304B\u3089\u300C\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u300D\u3067\u78BA\u8A8D\u304A\u3088\u3073\u5FA9\u5143\u3067\u304D\u307E\u3059\u3002","archives.archiveSuccess":"{n} \u4EF6\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3057\u305F\u3002","archives.archiveBatchFailed":"\u4E00\u62EC\u30A2\u30FC\u30AB\u30A4\u30D6\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","archives.navigationUnavailable":"\u73FE\u5728\u306E\u30DB\u30B9\u30C8\u306F\u4F1A\u8A71\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u305F\u307E\u307E\u4FDD\u6301\u3067\u304D\u307E\u305B\u3093\u3002\u300C\u5FA9\u5143\u3057\u3066\u958B\u304F\u300D\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002","archives.sessionNotRetained":"\u30DB\u30B9\u30C8\u306B\u5BFE\u8C61\u306E\u4F1A\u8A71\u304C\u4FDD\u6301\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u958B\u304F\u304B\u3001\u5FA9\u5143\u3057\u3066\u304B\u3089\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002","archives.restoreOpen":"\u5FA9\u5143\u3057\u3066\u958B\u304F","archives.selectedCount":"{n} \u4EF6\u9078\u629E\u4E2D","archives.selectionHiddenHint":"\u73FE\u5728\u306E\u30D5\u30A3\u30EB\u30BF\u30FC\u3067\u975E\u8868\u793A\u306E {hidden} \u4EF6\u3092\u542B\u307F\u3001\u64CD\u4F5C\u306E\u5BFE\u8C61\u306B\u306A\u308A\u307E\u3059","archives.clearSelectionShort":"\u30AF\u30EA\u30A2","archives.restore":"\u5FA9\u5143","archives.archiveTitle":"{n} \u4EF6\u306E\u30C1\u30E3\u30C3\u30C8\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\u304B\uFF1F","archives.deleteSelectionShort":"\u524A\u9664","archives.clearSelection":"\u9078\u629E\u3092\u89E3\u9664","group.ungrouped":"\u672A\u5206\u985E","session.new":"\u65B0\u3057\u3044\u30BB\u30C3\u30B7\u30E7\u30F3","menu.deleteSession":"\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u524A\u9664","archived.badge":"\u30A2\u30FC\u30AB\u30A4\u30D6\u30BB\u30C3\u30B7\u30E7\u30F3","archives.title":"\u30A2\u30FC\u30AB\u30A4\u30D6\u30BB\u30C3\u30B7\u30E7\u30F3","archives.description":"\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u7BA1\u7406\u3001\u307E\u305F\u306F\u672A\u30A2\u30FC\u30AB\u30A4\u30D6\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u9078\u629E\u3057\u3066\u4E00\u62EC\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\u3002","archives.viewProject":"GitHub","archives.feedback":"\u30D5\u30A3\u30FC\u30C9\u30D0\u30C3\u30AF","archives.empty":"\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u3042\u308A\u307E\u305B\u3093","archives.emptyFiltered":"\u30D5\u30A3\u30EB\u30BF\u30FC\u6761\u4EF6\u306B\u4E00\u81F4\u3059\u308B\u30C1\u30E3\u30C3\u30C8\u306F\u3042\u308A\u307E\u305B\u3093","archives.searchPlaceholder":"\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u691C\u7D22","archives.sortLabel":"\u4E26\u3073\u66FF\u3048","archives.viewOptions":"\u8868\u793A\u30AA\u30D7\u30B7\u30E7\u30F3","archives.sortArchived":"\u6700\u8FD1\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u9806","archives.sortUpdated":"\u66F4\u65B0\u65E5\u6642","archives.sortCreated":"\u4F5C\u6210\u65E5\u6642","archives.sortAlphabetical":"\u30A2\u30EB\u30D5\u30A1\u30D9\u30C3\u30C8\u9806","archives.projectFilter":"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3067\u7D5E\u308A\u8FBC\u307F","archives.allProjects":"\u3059\u3079\u3066\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8","discovery.timeRange":"\u671F\u9593","organizer.allChats":"\u3059\u3079\u3066\u306E\u30C1\u30E3\u30C3\u30C8","archives.sessionCount":"{n} \u4EF6\u306E\u30C1\u30E3\u30C3\u30C8","archives.selectAllFiltered":"\u73FE\u5728\u306E\u7D5E\u308A\u8FBC\u307F\u7D50\u679C\u3092\u3059\u3079\u3066\u9078\u629E","archives.selectSession":"\u30BB\u30C3\u30B7\u30E7\u30F3\u300C{name}\u300D\u3092\u9078\u629E","archives.restoreSelected":"\u9078\u629E\u9805\u76EE\u3092\u5FA9\u5143","archives.deleteSelected":"\u9078\u629E\u9805\u76EE\u3092\u524A\u9664","archives.timestamp":"{date} {time}","archives.restoreProject":"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u5168\u30C1\u30E3\u30C3\u30C8\u3092\u5FA9\u5143","archives.restoreUngrouped":"\u3059\u3079\u3066\u5FA9\u5143","archives.deleteProject":"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u5168\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664","archives.deleteUngrouped":"\u3059\u3079\u3066\u524A\u9664","archives.projectActions":"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u300C{name}\u300D\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u64CD\u4F5C","archives.ungroupedActions":"\u672A\u5206\u985E\u30C1\u30E3\u30C3\u30C8\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u64CD\u4F5C","archives.restoreSuccess":"{n} \u4EF6\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u5FA9\u5143\u3057\u307E\u3057\u305F\u3002","archives.restoreBatchFailed":"\u4E00\u62EC\u5FA9\u5143\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","archives.deleteSelectedTitle":"\u9078\u629E\u3057\u305F\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664","archives.deleteSelectedDesc":"\u9078\u629E\u3057\u305F {n} \u4EF6\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3001\u305D\u306E\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\uFF08\u5B9F\u884C\u4E2D\u3092\u542B\u3080\uFF09\u304A\u3088\u3073\u30ED\u30B0\u3092\u5B8C\u5168\u306B\u524A\u9664\u3057\u307E\u3059\u3002\u4ED6\u306E\u30C1\u30E3\u30C3\u30C8\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002\u3053\u306E\u64CD\u4F5C\u306F\u5143\u306B\u623B\u305B\u307E\u305B\u3093\u3002","archives.deleteSelectedConfirm":"\u9078\u629E\u3057\u305F\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664","archives.deleteProjectTitle":"\u300C{name}\u300D\u5185\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664","archives.deleteProjectDesc":"\u300C{name}\u300D\u5185\u306E {n} \u4EF6\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3001\u305D\u306E\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u304A\u3088\u3073\u30ED\u30B0\u3092\u5B8C\u5168\u306B\u524A\u9664\u3057\u307E\u3059\u3002\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u30D5\u30A9\u30EB\u30C0\u30FC\u3084\u672A\u30A2\u30FC\u30AB\u30A4\u30D6\u306E\u30C1\u30E3\u30C3\u30C8\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002\u3053\u306E\u64CD\u4F5C\u306F\u5143\u306B\u623B\u305B\u307E\u305B\u3093\u3002","archives.deleteProjectConfirm":"\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u306E\u5168\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664","archives.deleteUngroupedTitle":"\u672A\u5206\u985E\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664","archives.deleteUngroupedDesc":"\u672A\u5206\u985E\u306E {n} \u4EF6\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3001\u305D\u306E\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\u304A\u3088\u3073\u30ED\u30B0\u3092\u5B8C\u5168\u306B\u524A\u9664\u3057\u307E\u3059\u3002\u4ED6\u306E\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3084\u672A\u30A2\u30FC\u30AB\u30A4\u30D6\u306E\u30C1\u30E3\u30C3\u30C8\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002\u3053\u306E\u64CD\u4F5C\u306F\u5143\u306B\u623B\u305B\u307E\u305B\u3093\u3002","archives.deleteUngroupedConfirm":"\u672A\u5206\u985E\u306E\u5168\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664","archives.deleteBatchPending":"\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664\u4E2D\u2026","archives.deleteSuccess":"{n} \u4EF6\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002","archives.deleteSuccessWithSkipped":"{deleted} \u4EF6\u306E\u30A2\u30FC\u30AB\u30A4\u30D6\u6E08\u307F\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664\u3057\u3001\u5B58\u5728\u3057\u306A\u3044\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u53E4\u3044\u30A2\u30FC\u30AB\u30A4\u30D6\u8A18\u9332 {skipped} \u4EF6\u3092\u6574\u7406\u3057\u307E\u3057\u305F\u3002","archives.deleteSkipped":"\u5B58\u5728\u3057\u306A\u3044\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u53E4\u3044\u30A2\u30FC\u30AB\u30A4\u30D6\u8A18\u9332 {n} \u4EF6\u3092\u6574\u7406\u3057\u307E\u3057\u305F\u3002","archives.deletePartial":"{deleted} \u4EF6\u306E\u30C1\u30E3\u30C3\u30C8\u3092\u524A\u9664\u3057\u3001\u53E4\u3044\u8A18\u9332 {skipped} \u4EF6\u3092\u6574\u7406\u3057\u307E\u3057\u305F\u3002{failed} \u4EF6\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","archives.unarchiveUnknown":"\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u5B58\u5728\u3057\u306A\u3044\u305F\u3081\u3001\u30A2\u30FC\u30AB\u30A4\u30D6\u3092\u89E3\u9664\u3067\u304D\u307E\u305B\u3093\u3002","archives.unarchiveFailed":"\u30A2\u30FC\u30AB\u30A4\u30D6\u89E3\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","archives.archiveUnknown":"\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u5B58\u5728\u3057\u306A\u3044\u305F\u3081\u3001\u30A2\u30FC\u30AB\u30A4\u30D6\u3067\u304D\u307E\u305B\u3093\u3002","archives.archiveFailed":"\u30A2\u30FC\u30AB\u30A4\u30D6\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","archives.archiveActive":"\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u307E\u3060\u5B9F\u884C\u4E2D\u3067\u3059\uFF08{kinds}\uFF09\u3002","archiveActive.title":"\u505C\u6B62\u3057\u3066\u30A2\u30FC\u30AB\u30A4\u30D6","archiveActive.desc":"\u300C{name}\u300D\u306B\u306F\u9032\u884C\u4E2D\u306E\u51E6\u7406\u304C\u3042\u308A\u307E\u3059\uFF1A{kinds}\u3002\u30A2\u30FC\u30AB\u30A4\u30D6\u3059\u308B\u524D\u306B\u3053\u308C\u3089\u3092\u505C\u6B62\u3057\u307E\u3059\u3002","archiveActive.confirm":"\u505C\u6B62\u3057\u3066\u30A2\u30FC\u30AB\u30A4\u30D6","archives.forkFailed":"\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u5206\u5C90\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","deleteSession.title":"\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u524A\u9664","deleteSession.confirmTitle":"\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u524A\u9664\u3057\u307E\u3059\u304B\uFF1F","deleteSession.desc":"\u30BB\u30C3\u30B7\u30E7\u30F3\u300C{name}\u300D\u3001\u305D\u306E\u30B5\u30D6\u30A8\u30FC\u30B8\u30A7\u30F3\u30C8\uFF08\u5B9F\u884C\u4E2D\u3092\u542B\u3080\uFF09\u304A\u3088\u3073\u3059\u3079\u3066\u306E\u30ED\u30B0\uFF08\u5BFE\u8A71\u5185\u5BB9\u3001\u7D71\u8A08\u3001\u30AD\u30E3\u30C3\u30B7\u30E5\uFF09\u3092\u5B8C\u5168\u306B\u524A\u9664\u3057\u307E\u3059\u3002\u3053\u306E\u64CD\u4F5C\u306F\u5143\u306B\u623B\u305B\u307E\u305B\u3093\u3002","deleteSession.pending":"\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u524A\u9664\u4E2D\u2026","deleteSession.unknown":"\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u5B58\u5728\u3057\u306A\u3044\u304B\u3001\u65E2\u306B\u524A\u9664\u3055\u308C\u3066\u3044\u307E\u3059\u3002","deleteSession.failed":"\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u524A\u9664\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}","menu.archiveWorkspace":"\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u3092\u30A2\u30FC\u30AB\u30A4\u30D6","menu.copyWorkspacePath":"\u30D5\u30A9\u30EB\u30C0\u30FC\u30D1\u30B9\u3092\u30B3\u30D4\u30FC","menu.openInExplorer":"\u30D5\u30A9\u30EB\u30C0\u30FC\u3092\u958B\u304F","menu.moveSession":"\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u306B\u79FB\u52D5","moveSession.noOtherWorkspaces":"\u79FB\u52D5\u53EF\u80FD\u306A\u4ED6\u306E\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u304C\u3042\u308A\u307E\u305B\u3093","moveSession.success":"\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u300C{name}\u300D\u306B\u6B63\u5E38\u306B\u79FB\u52D5\u3057\u307E\u3057\u305F","archiveWorkspace.title":"{n} \u4EF6\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\u304B\uFF1F","archiveWorkspace.desc":"\u300C{name}\u300D\u5185\u306E\u3059\u3079\u3066\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u3057\u307E\u3059\u3002\u5F8C\u304B\u3089\u300C\u30A2\u30FC\u30AB\u30A4\u30D6\u30BB\u30C3\u30B7\u30E7\u30F3\u300D\u3067\u78BA\u8A8D\u3067\u304D\u307E\u3059\u3002","archiveWorkspace.confirm":"\u3059\u3079\u3066\u30A2\u30FC\u30AB\u30A4\u30D6","archiveWorkspace.pending":"\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u30A2\u30FC\u30AB\u30A4\u30D6\u4E2D\u2026","date.ymd":"{y}\u5E74{m}\u6708{d}\u65E5"},Xs={...ea,...Dn,"locale.language":"es","service.unavailable":"El servicio a\xFAn no est\xE1 listo. Por favor, reintente.","common.close":"Cerrar","entry.location.title":"Ubicaci\xF3n del acceso","entry.location.desc":"Elija d\xF3nde mostrar el acceso (se conserva al menos uno para evitar perder el acceso al panel).","entry.location.both":"Ambos","entry.location.sidebar":"Solo barra lateral","entry.location.settings":"Solo ajustes","entry.location.saveFailed":"Error al guardar la ubicaci\xF3n del acceso. Compruebe su red o reinicie el host.","sidebar.favoriteStar.title":"Estrella de favoritos en barra lateral","sidebar.favoriteStar.desc":"Elija el modo de visualizaci\xF3n de las estrellas de favoritos en la barra lateral. Si se ocultan, siguen disponibles en el men\xFA contextual.","sidebar.favoriteStar.all":"Mostrar todo","sidebar.favoriteStar.favorites":"Solo favoritos","sidebar.favoriteStar.none":"Ocultar todo","archives.archiveProject":"Archivar todos los chats de este proyecto","archives.archiveUngrouped":"Archivar todos los chats no agrupados","archives.archiveProjectDesc":"Archiva todas las {n} sesiones no archivadas en \u201C{name}\u201D, independientemente del filtro actual. Puede restaurarlas en Archivados.","archives.archiveUngroupedDesc":"Archiva todas las {n} sesiones no agrupadas y no archivadas, independientemente del filtro actual. Puede restaurarlas en Archivados.","archives.tab.archived":"Archivados","archives.tab.unarchived":"No archivados","archives.searchUnarchived":"Buscar chats no archivados","archives.emptyUnarchived":"No hay sesiones no archivadas.","archives.archiveSelected":"Archivar","archives.openSession":"Abrir sesi\xF3n","archives.moreActions":"M\xE1s acciones","archives.archiveSelectedDesc":"Archiva las sesiones seleccionadas, incluidas las ocultas por el filtro actual. Puede verlas y restaurarlas en Archivados.","archives.archiveSuccess":"Se archivaron {n} sesiones.","archives.archiveBatchFailed":"Error en el archivo por lotes: {detail}","archives.navigationUnavailable":"Este host no puede mantener la conversaci\xF3n archivada al abrirla. Utilice \u201CRestaurar y abrir\u201D en su lugar.","archives.sessionNotRetained":"El host no mantuvo abierta la conversaci\xF3n solicitada. Int\xE9ntelo de nuevo o rest\xE1urela antes de abrirla.","archives.restoreOpen":"Restaurar y abrir","archives.selectedCount":"{n} seleccionados","archives.selectionHiddenHint":"Incluye {hidden} ocultos por el filtro actual; las acciones tambi\xE9n se aplicar\xE1n a ellos.","archives.clearSelectionShort":"Limpiar","archives.restore":"Restaurar","archives.archiveTitle":"\xBFArchivar {n} chats?","archives.deleteSelectionShort":"Eliminar","archives.clearSelection":"Limpiar selecci\xF3n","group.ungrouped":"Sin grupo","session.new":"Nueva sesi\xF3n","menu.deleteSession":"Eliminar sesi\xF3n","archived.badge":"Sesiones archivadas","archives.title":"Sesiones archivadas","archives.description":"Administre sesiones archivadas o seleccione sesiones no archivadas para archivarlas en lote.","archives.viewProject":"GitHub","archives.feedback":"Problemas","archives.empty":"No hay sesiones archivadas.","archives.emptyFiltered":"Ning\xFAn chat coincide con sus filtros.","archives.searchPlaceholder":"Buscar chats archivados","archives.sortLabel":"Criterio de ordenaci\xF3n","archives.viewOptions":"Opciones de vista","archives.sortArchived":"Archivado recientemente","archives.sortUpdated":"\xDAltima actualizaci\xF3n","archives.sortCreated":"Fecha de creaci\xF3n","archives.sortAlphabetical":"Alfab\xE9tico","archives.projectFilter":"Filtrar por proyecto","archives.allProjects":"Todos los proyectos","discovery.timeRange":"Rango de fechas","organizer.allChats":"Todos los chats","archives.sessionCount":"{n} chats","archives.selectAllFiltered":"Seleccionar todos los resultados","archives.selectSession":"Seleccionar chat {name}","archives.restoreSelected":"Restaurar seleccionados","archives.deleteSelected":"Eliminar seleccionados","archives.timestamp":"{date}, {time}","archives.restoreProject":"Restaurar todos los chats de este proyecto","archives.restoreUngrouped":"Restaurar todo","archives.deleteProject":"Eliminar todos los chats de este proyecto","archives.deleteUngrouped":"Eliminar todo","archives.projectActions":"Acciones de archivo para el proyecto {name}","archives.ungroupedActions":"Acciones de archivo para chats no agrupados","archives.restoreSuccess":"Se restauraron {n} chats archivados.","archives.restoreBatchFailed":"No se pudieron restaurar los chats archivados: {detail}","archives.deleteSelectedTitle":"Eliminar chats archivados seleccionados","archives.deleteSelectedDesc":"Esto eliminar\xE1 permanentemente los {n} chats archivados seleccionados, sus subagentes (incluidos los que a\xFAn se est\xE9n ejecutando) y sus registros. Otros chats no se ver\xE1n afectados. Esto no se puede deshacer.","archives.deleteSelectedConfirm":"Eliminar chats seleccionados","archives.deleteProjectTitle":"Eliminar chats archivados en {name}","archives.deleteProjectDesc":"Esto eliminar\xE1 permanentemente los {n} chats archivados en {name}, sus subagentes y sus registros. El directorio del proyecto y los chats no archivados no se ver\xE1n afectados. Esto no se puede deshacer.","archives.deleteProjectConfirm":"Eliminar todos los chats del proyecto","archives.deleteUngroupedTitle":"Eliminar chats archivados no agrupados","archives.deleteUngroupedDesc":"Esto eliminar\xE1 permanentemente los {n} chats archivados no agrupados, sus subagentes y sus registros. Otros proyectos y chats no archivados no se ver\xE1n afectados. Esto no se puede deshacer.","archives.deleteUngroupedConfirm":"Eliminar todos los chats no agrupados","archives.deleteBatchPending":"Eliminando chats archivados\u2026","archives.deleteSuccess":"Se eliminaron {n} chats archivados.","archives.deleteSuccessWithSkipped":"Se eliminaron {deleted} chats archivados y se limpiaron {skipped} registros de archivo obsoletos de sesiones que ya no existen.","archives.deleteSkipped":"Se limpiaron {n} registros de archivo obsoletos de sesiones que ya no existen.","archives.deletePartial":"Se eliminaron {deleted} chats y se limpiaron {skipped} registros obsoletos; {failed} no se pudieron eliminar: {detail}","archives.unarchiveUnknown":"Esta sesi\xF3n ya no existe, por lo que no se puede desarchivar.","archives.unarchiveFailed":"No se pudo desarchivar la sesi\xF3n: {detail}","archives.archiveUnknown":"Esta sesi\xF3n ya no existe, por lo que no se puede archivar.","archives.archiveFailed":"No se pudo archivar la sesi\xF3n: {detail}","archives.archiveActive":"Esta conversaci\xF3n a\xFAn se est\xE1 ejecutando ({kinds}).","archiveActive.title":"Detener y archivar","archiveActive.desc":"\u201C{name}\u201D todav\xEDa tiene trabajo en curso: {kinds}. Al archivar se detendr\xE1 primero.","archiveActive.confirm":"Detener y archivar","archives.forkFailed":"No se pudo bifurcar la sesi\xF3n: {detail}","deleteSession.title":"Eliminar sesi\xF3n","deleteSession.confirmTitle":"\xBFEliminar sesi\xF3n?","deleteSession.desc":"Esto eliminar\xE1 permanentemente la sesi\xF3n \u201C{name}\u201D, sus subagentes (incluidos los que a\xFAn se est\xE9n ejecutando) y todos sus registros (conversaci\xF3n, estad\xEDsticas, cach\xE9). Esto no se puede deshacer.","deleteSession.pending":"Eliminando sesi\xF3n\u2026","deleteSession.unknown":"Esta sesi\xF3n ya no existe o ya fue eliminada.","deleteSession.failed":"No se pudo eliminar la sesi\xF3n: {detail}","menu.archiveWorkspace":"Archivar espacio de trabajo","menu.copyWorkspacePath":"Copiar ruta de carpeta","menu.openInExplorer":"Abrir carpeta","menu.moveSession":"Mover a espacio de trabajo","moveSession.noOtherWorkspaces":"No hay otros espacios de trabajo disponibles","moveSession.success":"Sesi\xF3n movida correctamente a \u201C{name}\u201D","archiveWorkspace.title":"\xBFArchivar {n} conversaciones?","archiveWorkspace.desc":"Esto archivar\xE1 todas las conversaciones en \u201C{name}\u201D. Puede encontrarlas m\xE1s tarde en Sesiones archivadas.","archiveWorkspace.confirm":"Archivar todo","archiveWorkspace.pending":"Archivando conversaciones\u2026","date.ymd":"{d}/{m}/{y}"},en={...ra,...Pn,"locale.language":"fr","service.unavailable":"Le service n'est pas encore pr\xEAt. Veuillez r\xE9essayer.","common.close":"Fermer","entry.location.title":"Emplacement de l'acc\xE8s","entry.location.desc":"Choisissez l'emplacement de l'acc\xE8s (au moins un est conserv\xE9 pour \xE9viter de perdre l'acc\xE8s au panneau).","entry.location.both":"Les deux","entry.location.sidebar":"Barre lat\xE9rale uniquement","entry.location.settings":"Param\xE8tres uniquement","entry.location.saveFailed":"\xC9chec de l'enregistrement de l'emplacement de l'acc\xE8s. V\xE9rifiez votre r\xE9seau ou red\xE9marrez l'h\xF4te.","sidebar.favoriteStar.title":"\xC9toile de favori dans la barre lat\xE9rale","sidebar.favoriteStar.desc":"Choisissez le mode d'affichage des \xE9toiles de favori dans la barre lat\xE9rale. Une fois masqu\xE9es, les actions restent accessibles via le menu contextuel.","sidebar.favoriteStar.all":"Tout afficher","sidebar.favoriteStar.favorites":"Favoris uniquement","sidebar.favoriteStar.none":"Tout masquer","archives.archiveProject":"Archiver toutes les discussions de ce projet","archives.archiveUngrouped":"Archiver toutes les discussions non group\xE9es","archives.archiveProjectDesc":"Archive les {n} sessions non archiv\xE9es de \xAB {name} \xBB, quel que soit le filtre actuel. Vous pourrez les restaurer dans Archiv\xE9es.","archives.archiveUngroupedDesc":"Archive toutes les {n} sessions non group\xE9es et non archiv\xE9es, quel que soit le filtre actuel. Vous pourrez les restaurer dans Archiv\xE9es.","archives.tab.archived":"Archiv\xE9es","archives.tab.unarchived":"Non archiv\xE9es","archives.searchUnarchived":"Rechercher des discussions non archiv\xE9es","archives.emptyUnarchived":"Aucune session non archiv\xE9e.","archives.archiveSelected":"Archiver","archives.openSession":"Ouvrir la session","archives.moreActions":"Plus d'actions","archives.archiveSelectedDesc":"Archive les sessions s\xE9lectionn\xE9es, y compris celles masqu\xE9es par le filtre actuel. Vous pourrez les consulter et les restaurer dans Archiv\xE9es.","archives.archiveSuccess":"{n} sessions archiv\xE9es.","archives.archiveBatchFailed":"\xC9chec de l'archivage par lot : {detail}","archives.navigationUnavailable":"Cet h\xF4te ne peut pas maintenir la discussion archiv\xE9e lors de son ouverture. Utilisez \xAB Restaurer et ouvrir \xBB \xE0 la place.","archives.sessionNotRetained":"L'h\xF4te n'a pas conserv\xE9 la discussion ouverte. R\xE9essayez ou restaurez-la avant de l'ouvrir.","archives.restoreOpen":"Restaurer et ouvrir","archives.selectedCount":"{n} s\xE9lectionn\xE9(s)","archives.selectionHiddenHint":"Comprend {hidden} masqu\xE9(s) par le filtre actuel ; les actions s'appliquent \xE9galement \xE0 eux.","archives.clearSelectionShort":"Effacer","archives.restore":"Restaurer","archives.archiveTitle":"Archiver {n} discussions ?","archives.deleteSelectionShort":"Supprimer","archives.clearSelection":"D\xE9s\xE9lectionner","group.ungrouped":"Non group\xE9es","session.new":"Nouvelle session","menu.deleteSession":"Supprimer la session","archived.badge":"Sessions archiv\xE9es","archives.title":"Sessions archiv\xE9es","archives.description":"G\xE9rez les sessions archiv\xE9es ou s\xE9lectionnez des sessions non archiv\xE9es pour les archiver en lot.","archives.viewProject":"GitHub","archives.feedback":"Probl\xE8mes","archives.empty":"Aucune session archiv\xE9e.","archives.emptyFiltered":"Aucune discussion ne correspond \xE0 vos filtres.","archives.searchPlaceholder":"Rechercher dans les discussions archiv\xE9es","archives.sortLabel":"Trier par","archives.viewOptions":"Options d'affichage","archives.sortArchived":"R\xE9cemment archiv\xE9es","archives.sortUpdated":"Derni\xE8re mise \xE0 jour","archives.sortCreated":"Date de cr\xE9ation","archives.sortAlphabetical":"Alphab\xE9tique","archives.projectFilter":"Filtrer par projet","archives.allProjects":"Tous les projets","discovery.timeRange":"Plage de dates","organizer.allChats":"Toutes les discussions","archives.sessionCount":"{n} discussions","archives.selectAllFiltered":"S\xE9lectionner tous les r\xE9sultats","archives.selectSession":"S\xE9lectionner la discussion {name}","archives.restoreSelected":"Restaurer la s\xE9lection","archives.deleteSelected":"Supprimer la s\xE9lection","archives.timestamp":"{date}, {time}","archives.restoreProject":"Restaurer toutes les discussions de ce projet","archives.restoreUngrouped":"Tout restaurer","archives.deleteProject":"Supprimer toutes les discussions de ce projet","archives.deleteUngrouped":"Tout supprimer","archives.projectActions":"Actions d'archivage pour le projet {name}","archives.ungroupedActions":"Actions d'archivage pour les discussions non group\xE9es","archives.restoreSuccess":"{n} discussions archiv\xE9es restaur\xE9es.","archives.restoreBatchFailed":"Impossible de restaurer les discussions archiv\xE9es : {detail}","archives.deleteSelectedTitle":"Supprimer les discussions archiv\xE9es s\xE9lectionn\xE9es","archives.deleteSelectedDesc":"Cette action supprime d\xE9finitivement les {n} discussions archiv\xE9es s\xE9lectionn\xE9es, leurs sous-agents (y compris ceux en cours d'ex\xE9cution) et leurs enregistrements. Les autres discussions ne sont pas affect\xE9es. Cette action est irr\xE9versible.","archives.deleteSelectedConfirm":"Supprimer les discussions s\xE9lectionn\xE9es","archives.deleteProjectTitle":"Supprimer les discussions archiv\xE9es dans {name}","archives.deleteProjectDesc":"Cette action supprime d\xE9finitivement les {n} discussions archiv\xE9es dans {name}, leurs sous-agents et leurs enregistrements. Le dossier du projet et les discussions non archiv\xE9es ne sont pas affect\xE9s. Cette action est irr\xE9versible.","archives.deleteProjectConfirm":"Supprimer toutes les discussions du projet","archives.deleteUngroupedTitle":"Supprimer les discussions archiv\xE9es non group\xE9es","archives.deleteUngroupedDesc":"Cette action supprime d\xE9finitivement les {n} discussions archiv\xE9es non group\xE9es, leurs sous-agents et leurs enregistrements. Les autres projets et discussions non archiv\xE9es ne sont pas affect\xE9s. Cette action est irr\xE9versible.","archives.deleteUngroupedConfirm":"Supprimer toutes les discussions non group\xE9es","archives.deleteBatchPending":"Suppression des discussions archiv\xE9es\u2026","archives.deleteSuccess":"{n} discussions archiv\xE9es supprim\xE9es.","archives.deleteSuccessWithSkipped":"{deleted} discussions archiv\xE9es supprim\xE9es et {skipped} entr\xE9es d'archive obsol\xE8tes nettoy\xE9es pour des sessions inexistantes.","archives.deleteSkipped":"{n} entr\xE9es d'archive obsol\xE8tes nettoy\xE9es pour des sessions inexistantes.","archives.deletePartial":"{deleted} discussions supprim\xE9es et {skipped} entr\xE9es obsol\xE8tes nettoy\xE9es ; {failed} n'ont pas pu \xEAtre supprim\xE9es : {detail}","archives.unarchiveUnknown":"Cette session n'existe plus, elle ne peut donc pas \xEAtre d\xE9sarchiv\xE9e.","archives.unarchiveFailed":"Impossible de d\xE9sarchiver la session : {detail}","archives.archiveUnknown":"Cette session n'existe plus, elle ne peut donc pas \xEAtre archiv\xE9e.","archives.archiveFailed":"Impossible d'archiver la session : {detail}","archives.archiveActive":"Cette discussion est toujours en cours d'ex\xE9cution ({kinds}).","archiveActive.title":"Arr\xEAter et archiver","archiveActive.desc":"\xAB {name} \xBB a encore des travaux en cours : {kinds}. L'archivage arr\xEAtera ces travaux en premier.","archiveActive.confirm":"Arr\xEAter et archiver","archives.forkFailed":"Impossible de dupliquer la session : {detail}","deleteSession.title":"Supprimer la session","deleteSession.confirmTitle":"Supprimer la session ?","deleteSession.desc":"Cette action supprime d\xE9finitivement la session \xAB {name} \xBB, ses sous-agents (y compris ceux en cours d'ex\xE9cution) et tous ses enregistrements (conversation, statistiques, cache). Cette action est irr\xE9versible.","deleteSession.pending":"Suppression de la session\u2026","deleteSession.unknown":"Cette session n'existe plus ou a d\xE9j\xE0 \xE9t\xE9 supprim\xE9e.","deleteSession.failed":"Impossible de supprimer la session : {detail}","menu.archiveWorkspace":"Archiver l'espace de travail","menu.copyWorkspacePath":"Copier le chemin du dossier","menu.openInExplorer":"Ouvrir le dossier","menu.moveSession":"D\xE9placer vers l'espace de travail","moveSession.noOtherWorkspaces":"Aucun autre espace de travail disponible","moveSession.success":"Session d\xE9plac\xE9e avec succ\xE8s vers \xAB {name} \xBB","archiveWorkspace.title":"Archiver {n} conversations ?","archiveWorkspace.desc":"Cette action archivera toutes les conversations dans \xAB {name} \xBB. Vous pourrez les retrouver plus tard dans Sessions archiv\xE9es.","archiveWorkspace.confirm":"Tout archiver","archiveWorkspace.pending":"Archivage des conversations\u2026","date.ymd":"{d}/{m}/{y}"},rn={...ta,...Nn,"locale.language":"de","service.unavailable":"Der Dienst ist noch nicht bereit. Bitte versuchen Sie es erneut.","common.close":"Schlie\xDFen","entry.location.title":"Einstiegsplatzierung","entry.location.desc":"W\xE4hlen Sie, wo der Eintrag angezeigt werden soll (mindestens einer bleibt erhalten, um den Zugriff auf das Panel nicht zu verlieren).","entry.location.both":"Beide","entry.location.sidebar":"Nur Seitenleiste","entry.location.settings":"Nur Einstellungen","entry.location.saveFailed":"Speichern der Einstiegsplatzierung fehlgeschlagen. Bitte Netzwerk pr\xFCfen oder Host-Prozess neu starten.","sidebar.favoriteStar.title":"Favoritenstern in der Seitenleiste","sidebar.favoriteStar.desc":"W\xE4hlen Sie den Anzeigemodus f\xFCr Favoritensterne in der Seitenleiste. Wenn ausgeblendet, bleiben Aktionen im Kontextmen\xFC verf\xFCgbar.","sidebar.favoriteStar.all":"Alle anzeigen","sidebar.favoriteStar.favorites":"Nur Favoriten","sidebar.favoriteStar.none":"Vollst\xE4ndig ausblenden","archives.archiveProject":"Alle Chats in diesem Projekt archivieren","archives.archiveUngrouped":"Alle ungruppierten Chats archivieren","archives.archiveProjectDesc":"Archiviert alle {n} nicht archivierten Sitzungen in \u201E{name}\u201C unabh\xE4ngig vom aktuellen Filter. Sie k\xF6nnen sie unter Archiviert wiederherstellen.","archives.archiveUngroupedDesc":"Archiviert alle {n} ungruppierten, nicht archivierten Sitzungen unabh\xE4ngig vom aktuellen Filter. Sie k\xF6nnen sie unter Archiviert wiederherstellen.","archives.tab.archived":"Archiviert","archives.tab.unarchived":"Nicht archiviert","archives.searchUnarchived":"Nicht archivierte Chats durchsuchen","archives.emptyUnarchived":"Keine nicht archivierten Sitzungen vorhanden.","archives.archiveSelected":"Archivieren","archives.openSession":"Sitzung \xF6ffnen","archives.moreActions":"Weitere Aktionen","archives.archiveSelectedDesc":"Archiviert die ausgew\xE4hlten Sitzungen, einschlie\xDFlich durch den aktuellen Filter ausgeblendeter Auswahlen. Sie k\xF6nnen sie unter Archiviert einsehen und wiederherstellen.","archives.archiveSuccess":"{n} Sitzungen archiviert.","archives.archiveBatchFailed":"Stapelarchivierung fehlgeschlagen: {detail}","archives.navigationUnavailable":"Dieser Host kann die Unterhaltung beim \xD6ffnen nicht archiviert halten. Verwenden Sie stattdessen \u201EWiederherstellen und \xF6ffnen\u201C.","archives.sessionNotRetained":"Der Host hat die angeforderte Unterhaltung nicht offen gehalten. Versuchen Sie es erneut oder stellen Sie sie vor dem \xD6ffnen wieder her.","archives.restoreOpen":"Wiederherstellen und \xF6ffnen","archives.selectedCount":"{n} ausgew\xE4hlt","archives.selectionHiddenHint":"Enth\xE4lt {hidden} durch den aktuellen Filter ausgeblendete Elemente; Aktionen gelten auch f\xFCr diese.","archives.clearSelectionShort":"L\xF6schen","archives.restore":"Wiederherstellen","archives.archiveTitle":"{n} Chats archivieren?","archives.deleteSelectionShort":"L\xF6schen","archives.clearSelection":"Auswahl aufheben","group.ungrouped":"Ungruppiert","session.new":"Neue Sitzung","menu.deleteSession":"Sitzung l\xF6schen","archived.badge":"Archivierte Sitzungen","archives.title":"Archivierte Sitzungen","archives.description":"Verwalten Sie archivierte Sitzungen oder w\xE4hlen Sie nicht archivierte Sitzungen f\xFCr eine Stapelarchivierung aus.","archives.viewProject":"GitHub","archives.feedback":"Feedback","archives.empty":"Keine archivierten Sitzungen.","archives.emptyFiltered":"Keine Chats entsprechen Ihren Filtern.","archives.searchPlaceholder":"Archivierte Chats durchsuchen","archives.sortLabel":"Sortierung","archives.viewOptions":"Ansichtsoptionen","archives.sortArchived":"K\xFCrzlich archiviert","archives.sortUpdated":"Zuletzt aktualisiert","archives.sortCreated":"Erstellt am","archives.sortAlphabetical":"Alphabetisch","archives.projectFilter":"Nach Projekt filtern","archives.allProjects":"Alle Projekte","discovery.timeRange":"Zeitbereich","organizer.allChats":"Alle Chats","archives.sessionCount":"{n} Chats","archives.selectAllFiltered":"Alle Ergebnisse ausw\xE4hlen","archives.selectSession":"Chat {name} ausw\xE4hlen","archives.restoreSelected":"Ausgew\xE4hlte wiederherstellen","archives.deleteSelected":"Ausgew\xE4hlte l\xF6schen","archives.timestamp":"{date}, {time}","archives.restoreProject":"Alle Chats dieses Projekts wiederherstellen","archives.restoreUngrouped":"Alle wiederherstellen","archives.deleteProject":"Alle Chats dieses Projekts l\xF6schen","archives.deleteUngrouped":"Alle l\xF6schen","archives.projectActions":"Archivierungsaktionen f\xFCr Projekt {name}","archives.ungroupedActions":"Archivierungsaktionen f\xFCr ungruppierte Chats","archives.restoreSuccess":"{n} archivierte Chats wiederhergestellt.","archives.restoreBatchFailed":"Archivierte Chats konnten nicht wiederhergestellt werden: {detail}","archives.deleteSelectedTitle":"Ausgew\xE4hlte archivierte Chats l\xF6schen","archives.deleteSelectedDesc":"Dadurch werden die ausgew\xE4hlten {n} archivierten Chats, ihre Subagenten (einschlie\xDFlich noch laufender) und ihre Aufzeichnungen dauerhaft gel\xF6scht. Andere Chats sind nicht betroffen. Dies kann nicht r\xFCckg\xE4ngig gemacht werden.","archives.deleteSelectedConfirm":"Ausgew\xE4hlte Chats l\xF6schen","archives.deleteProjectTitle":"Archivierte Chats in {name} l\xF6schen","archives.deleteProjectDesc":"Dadurch werden die {n} archivierten Chats in {name}, ihre Subagenten und ihre Aufzeichnungen dauerhaft gel\xF6scht. Das Projektverzeichnis und nicht archivierte Chats sind nicht betroffen. Dies kann nicht r\xFCckg\xE4ngig gemacht werden.","archives.deleteProjectConfirm":"Alle Projekt-Chats l\xF6schen","archives.deleteUngroupedTitle":"Ungruppierte archivierte Chats l\xF6schen","archives.deleteUngroupedDesc":"Dadurch werden die {n} ungruppierten archivierten Chats, ihre Subagenten und ihre Aufzeichnungen dauerhaft gel\xF6scht. Andere Projekte und nicht archivierte Chats sind nicht betroffen. Dies kann nicht r\xFCckg\xE4ngig gemacht werden.","archives.deleteUngroupedConfirm":"Alle ungruppierten Chats l\xF6schen","archives.deleteBatchPending":"Archivierte Chats werden gel\xF6scht\u2026","archives.deleteSuccess":"{n} archivierte Chats gel\xF6scht.","archives.deleteSuccessWithSkipped":"{deleted} archivierte Chats gel\xF6scht und {skipped} veraltete Archiveintr\xE4ge nicht mehr existierender Sitzungen bereinigt.","archives.deleteSkipped":"{n} veraltete Archiveintr\xE4ge nicht mehr existierender Sitzungen bereinigt.","archives.deletePartial":"{deleted} Chats gel\xF6scht und {skipped} veraltete Eintr\xE4ge bereinigt; {failed} konnten nicht gel\xF6scht werden: {detail}","archives.unarchiveUnknown":"Diese Sitzung existiert nicht mehr und kann nicht dearchiviert werden.","archives.unarchiveFailed":"Sitzung konnte nicht dearchiviert werden: {detail}","archives.archiveUnknown":"Diese Sitzung existiert nicht mehr und kann nicht archiviert werden.","archives.archiveFailed":"Sitzung konnte nicht archiviert werden: {detail}","archives.archiveActive":"Diese Unterhaltung wird noch ausgef\xFChrt ({kinds}).","archiveActive.title":"Stoppen und archivieren","archiveActive.desc":"\u201E{name}\u201C hat noch laufende Arbeiten: {kinds}. Beim Archivieren werden diese zuerst gestoppt.","archiveActive.confirm":"Stoppen und archivieren","archives.forkFailed":"Sitzung konnte nicht verzweigt werden: {detail}","deleteSession.title":"Sitzung l\xF6schen","deleteSession.confirmTitle":"Sitzung l\xF6schen?","deleteSession.desc":"Dadurch wird die Sitzung \u201E{name}\u201C, ihre Subagenten (einschlie\xDFlich noch laufender) und alle ihre Aufzeichnungen (Unterhaltung, Statistiken, Cache) dauerhaft gel\xF6scht. Dies kann nicht r\xFCckg\xE4ngig gemacht werden.","deleteSession.pending":"Sitzung wird gel\xF6scht\u2026","deleteSession.unknown":"Diese Sitzung existiert nicht mehr oder wurde bereits gel\xF6scht.","deleteSession.failed":"Sitzung konnte nicht gel\xF6scht werden: {detail}","menu.archiveWorkspace":"Arbeitsbereich archivieren","menu.copyWorkspacePath":"Ordnerpfad kopieren","menu.openInExplorer":"Ordner \xF6ffnen","menu.moveSession":"In Arbeitsbereich verschieben","moveSession.noOtherWorkspaces":"Keine anderen Arbeitsbereiche verf\xFCgbar","moveSession.success":"Sitzung erfolgreich nach \u201E{name}\u201C verschoben","archiveWorkspace.title":"{n} Unterhaltungen archivieren?","archiveWorkspace.desc":"Dadurch werden alle Unterhaltungen in \u201E{name}\u201C archiviert. Sie finden sie sp\xE4ter unter Archivierte Sitzungen wieder.","archiveWorkspace.confirm":"Alle archivieren","archiveWorkspace.pending":"Unterhaltungen werden archiviert\u2026","date.ymd":"{d}.{m}.{y}"},tn={...sa,...Ln,"locale.language":"pt","service.unavailable":"O servi\xE7o ainda n\xE3o est\xE1 pronto. Por favor, tente novamente.","common.close":"Fechar","entry.location.title":"Localiza\xE7\xE3o do acesso","entry.location.desc":"Escolha onde exibir o acesso (pelo menos um \xE9 mantido para n\xE3o perder o acesso ao painel).","entry.location.both":"Ambos","entry.location.sidebar":"Apenas barra lateral","entry.location.settings":"Apenas configura\xE7\xF5es","entry.location.saveFailed":"Falha ao salvar a localiza\xE7\xE3o do acesso. Verifique sua rede ou reinicie o processo do host.","sidebar.favoriteStar.title":"Estrela de favoritos na barra lateral","sidebar.favoriteStar.desc":"Escolha o modo de exibi\xE7\xE3o das estrelas de favoritos na barra lateral. Quando ocultadas, as a\xE7\xF5es continuam dispon\xEDveis no menu de contexto.","sidebar.favoriteStar.all":"Mostrar tudo","sidebar.favoriteStar.favorites":"Apenas favoritos","sidebar.favoriteStar.none":"Ocultar tudo","archives.archiveProject":"Arquivar todas as conversas deste projeto","archives.archiveUngrouped":"Arquivar todas as conversas n\xE3o agrupadas","archives.archiveProjectDesc":"Arquiva todas as {n} sess\xF5es n\xE3o arquivadas em \u201C{name}\u201D, independentemente do filtro atual. Voc\xEA pode restaur\xE1-las em Arquivadas.","archives.archiveUngroupedDesc":"Arquiva todas as {n} sess\xF5es n\xE3o agrupadas e n\xE3o arquivadas, independentemente do filtro atual. Voc\xEA pode restaur\xE1-las em Arquivadas.","archives.tab.archived":"Arquivadas","archives.tab.unarchived":"N\xE3o arquivadas","archives.searchUnarchived":"Pesquisar conversas n\xE3o arquivadas","archives.emptyUnarchived":"Nenhuma sess\xE3o n\xE3o arquivada.","archives.archiveSelected":"Arquivar","archives.openSession":"Abrir sess\xE3o","archives.moreActions":"Mais a\xE7\xF5es","archives.archiveSelectedDesc":"Arquiva as sess\xF5es selecionadas, incluindo sele\xE7\xF5es ocultas pelo filtro atual. Voc\xEA pode visualiz\xE1-las e restaur\xE1-las em Arquivadas.","archives.archiveSuccess":"{n} sess\xF5es arquivadas.","archives.archiveBatchFailed":"Falha no arquivamento em lote: {detail}","archives.navigationUnavailable":"Este host n\xE3o pode manter a conversa arquivada ao abri-la. Use \u201CRestaurar e abrir\u201D.","archives.sessionNotRetained":"O host n\xE3o manteve a conversa solicitada aberta. Tente novamente ou restaure-a antes de abrir.","archives.restoreOpen":"Restaurar e abrir","archives.selectedCount":"{n} selecionados","archives.selectionHiddenHint":"Inclui {hidden} ocultos pelo filtro atual; as a\xE7\xF5es tamb\xE9m se aplicam a eles.","archives.clearSelectionShort":"Limpar","archives.restore":"Restaurar","archives.archiveTitle":"Arquivar {n} conversas?","archives.deleteSelectionShort":"Excluir","archives.clearSelection":"Limpar sele\xE7\xE3o","group.ungrouped":"Sem grupo","session.new":"Nova sess\xE3o","menu.deleteSession":"Excluir sess\xE3o","archived.badge":"Sess\xF5es arquivadas","archives.title":"Sess\xF5es arquivadas","archives.description":"Gerencie sess\xF5es arquivadas ou selecione sess\xF5es n\xE3o arquivadas para arquivamento em lote.","archives.viewProject":"GitHub","archives.feedback":"Problemas","archives.empty":"Nenhuma sess\xE3o arquivada.","archives.emptyFiltered":"Nenhuma conversa corresponde aos seus filtros.","archives.searchPlaceholder":"Pesquisar conversas arquivadas","archives.sortLabel":"Ordenar por","archives.viewOptions":"Op\xE7\xF5es de exibi\xE7\xE3o","archives.sortArchived":"Arquivado recentemente","archives.sortUpdated":"\xDAltima atualiza\xE7\xE3o","archives.sortCreated":"Data de cria\xE7\xE3o","archives.sortAlphabetical":"Alfab\xE9tico","archives.projectFilter":"Filtrar por projeto","archives.allProjects":"Todos os projetos","discovery.timeRange":"Intervalo de datas","organizer.allChats":"Todas as conversas","archives.sessionCount":"{n} conversas","archives.selectAllFiltered":"Selecionar todos os resultados","archives.selectSession":"Selecionar conversa {name}","archives.restoreSelected":"Restaurar selecionados","archives.deleteSelected":"Excluir selecionados","archives.timestamp":"{date}, {time}","archives.restoreProject":"Restaurar todas as conversas deste projeto","archives.restoreUngrouped":"Restaurar tudo","archives.deleteProject":"Excluir todas as conversas deste projeto","archives.deleteUngrouped":"Excluir tudo","archives.projectActions":"A\xE7\xF5es de arquivamento para o projeto {name}","archives.ungroupedActions":"A\xE7\xF5es de arquivamento para conversas n\xE3o agrupadas","archives.restoreSuccess":"{n} conversas arquivadas restauradas.","archives.restoreBatchFailed":"N\xE3o foi poss\xEDvel restaurar as conversas arquivadas: {detail}","archives.deleteSelectedTitle":"Excluir conversas arquivadas selecionadas","archives.deleteSelectedDesc":"Isso excluir\xE1 permanentemente as {n} conversas arquivadas selecionadas, seus subagentes (incluindo os ainda em execu\xE7\xE3o) e seus registros. Outras conversas n\xE3o s\xE3o afetadas. Esta a\xE7\xE3o n\xE3o pode ser desfeita.","archives.deleteSelectedConfirm":"Excluir conversas selecionadas","archives.deleteProjectTitle":"Excluir conversas arquivadas em {name}","archives.deleteProjectDesc":"Isso excluir\xE1 permanentemente as {n} conversas arquivadas em {name}, seus subagentes e seus registros. O diret\xF3rio do projeto e as conversas n\xE3o arquivadas n\xE3o s\xE3o afetados. Esta a\xE7\xE3o n\xE3o pode ser desfeita.","archives.deleteProjectConfirm":"Excluir todas as conversas do projeto","archives.deleteUngroupedTitle":"Excluir conversas arquivadas n\xE3o agrupadas","archives.deleteUngroupedDesc":"Isso excluir\xE1 permanentemente as {n} conversas arquivadas n\xE3o agrupadas, seus subagentes e seus registros. Outros projetos e conversas n\xE3o arquivadas n\xE3o s\xE3o afetados. Esta a\xE7\xE3o n\xE3o pode ser desfeita.","archives.deleteUngroupedConfirm":"Excluir todas as conversas n\xE3o agrupadas","archives.deleteBatchPending":"Excluindo conversas arquivadas\u2026","archives.deleteSuccess":"{n} conversas arquivadas exclu\xEDdas.","archives.deleteSuccessWithSkipped":"{deleted} conversas arquivadas exclu\xEDdas e {skipped} registros de arquivo obsoletos limpos para sess\xF5es que n\xE3o existem mais.","archives.deleteSkipped":"{n} registros de arquivo obsoletos limpos para sess\xF5es que n\xE3o existem mais.","archives.deletePartial":"{deleted} conversas exclu\xEDdas e {skipped} registros obsoletos limpos; {failed} n\xE3o puderam ser exclu\xEDdas: {detail}","archives.unarchiveUnknown":"Esta sess\xE3o n\xE3o existe mais, portanto n\xE3o pode ser desarquivada.","archives.unarchiveFailed":"N\xE3o foi poss\xEDvel desarquivar a sess\xE3o: {detail}","archives.archiveUnknown":"Esta sess\xE3o n\xE3o existe mais, portanto n\xE3o pode ser arquivada.","archives.archiveFailed":"N\xE3o foi poss\xEDvel arquivar a sess\xE3o: {detail}","archives.archiveActive":"Esta conversa ainda est\xE1 em execu\xE7\xE3o ({kinds}).","archiveActive.title":"Parar e arquivar","archiveActive.desc":"\u201C{name}\u201D ainda tem trabalho em andamento: {kinds}. O arquivamento interromper\xE1 esse trabalho primeiro.","archiveActive.confirm":"Parar e arquivar","archives.forkFailed":"N\xE3o foi poss\xEDvel bifurcar a sess\xE3o: {detail}","deleteSession.title":"Excluir sess\xE3o","deleteSession.confirmTitle":"Excluir sess\xE3o?","deleteSession.desc":"Isso excluir\xE1 permanentemente a sess\xE3o \u201C{name}\u201D, seus subagentes (incluindo os ainda em execu\xE7\xE3o) e todos os seus registros (conversa, estat\xEDsticas, cache). Esta a\xE7\xE3o n\xE3o pode ser desfeita.","deleteSession.pending":"Excluindo sess\xE3o\u2026","deleteSession.unknown":"Esta sess\xE3o n\xE3o existe mais ou j\xE1 foi exclu\xEDda.","deleteSession.failed":"N\xE3o foi poss\xEDvel excluir a sess\xE3o: {detail}","menu.archiveWorkspace":"Arquivar espa\xE7o de trabalho","menu.copyWorkspacePath":"Copiar caminho da pasta","menu.openInExplorer":"Abrir pasta","menu.moveSession":"Mover para espa\xE7o de trabalho","moveSession.noOtherWorkspaces":"Nenhum outro espa\xE7o de trabalho dispon\xEDvel","moveSession.success":"Sess\xE3o movida com sucesso para \u201C{name}\u201D","archiveWorkspace.title":"Arquivar {n} conversas?","archiveWorkspace.desc":"Isso arquivar\xE1 todas as conversas em \u201C{name}\u201D. Voc\xEA poder\xE1 encontr\xE1-las mais tarde em Sess\xF5es arquivadas.","archiveWorkspace.confirm":"Arquivar tudo","archiveWorkspace.pending":"Arquivando conversas\u2026","date.ymd":"{d}/{m}/{y}"},He="archive-manager-workspace",_a=["slots","sessions","workspaces","locale","remote","typert"];function is(r){return{getSnapshot:r.getSnapshot.bind(r),subscribe:r.subscribe.bind(r)}}e(is,"bindObservable");function sn(r){return async s=>{if(typeof r?.unarchiveSession!="function")throw new Error("archive-manager: host unarchiveSession is unavailable");await r.unarchiveSession(s)}}e(sn,"createUnarchiveSession");async function os(r,s,i){let u=new Set(r.list?.getSnapshot?.()?.archivedSessionIds??[]),m=await Qt(s,async x=>{try{await r.archiveSession(x)}catch(y){throw y!==null&&typeof y=="object"&&Bt(y)!==void 0&&typeof ae(y).sessionId!="string"&&Object.assign(y,{sessionId:x}),y}return!0},{refresh:i}),v=[...r.list?.getSnapshot?.()?.archivedSessionIds??[]];return{archivedSessionIds:v,archivedSessionIdsAdded:v.filter(x=>!u.has(x)),failures:m.failures}}e(os,"archiveSessionsViaOfficial");async function nn(r,s,i,u){let m=new Set(r.list?.getSnapshot?.()?.archivedSessionIds??[]),v=typeof u=="function"?u:j=>r.unarchiveSession?.(j),x=await Qt(s,async j=>(await v(j),!0),{refresh:i}),y=[...r.list?.getSnapshot?.()?.archivedSessionIds??[]];return{archivedSessionIds:y,unarchivedSessionIds:[...m].filter(j=>!y.includes(j)),failures:x.failures}}e(nn,"unarchiveSessionsViaOfficial");let Fa=220;function an({triggerRect:r,viewport:s,itemCount:i,measuredHeight:u,measuredWidth:m}){let v=s.width,x=s.height,y=typeof m=="number"&&m>0?Math.min(280,Math.max(160,m)):Fa,j=Math.max(200,x-24),N=Math.min(520,j),_=i===0?44:34*i+8,L=Math.min(N,Math.max(20,typeof u=="number"&&u>0?u:_)),D=r.right+2,h="right";D+y>v-10&&(D=Math.max(10,r.left-y-4),h="left");let ee=r.top-4;if(ee+L>x-10){let de=r.bottom+4-L;de>=10?ee=de:ee=Math.max(10,x-L-10)}ee<10&&(ee=10);let Ae=Math.min(N,Math.max(60,x-10-ee));return{top:ee,left:D,maxHeight:Ae,side:h}}e(an,"computeSubmenuPosition");function on(r,s,i){return{height:typeof s=="number"&&s>0?s:r.height,width:typeof i=="number"&&i>0?i:r.width}}e(on,"mergeSubmenuMeasurement");function cn({surfaceRef:r,submenuId:s,pos:i,workspaces:u,moving:m,t:v,onSelect:x,onEnter:y,onLeave:j}){let N=p.MenuSurface,_=p.MenuItemButton;if(!z())return null;let L=u.length===0?(0,n.jsx)("div",{className:"dsham_moveSubmenuEmpty",children:v("moveSession.noOtherWorkspaces")}):u.map(D=>{let h=D.title||D.path||D.workspaceId,ee=(0,n.jsx)(p.IconFolderCloseMedium,{size:14,"aria-hidden":!0}),Ae=(0,n.jsx)("span",{style:{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1,minWidth:0},children:h});return(0,n.jsx)(_,{icon:ee,disabled:m,onSelect:e(()=>x(D.workspaceId,h),"onSelect"),children:Ae},D.workspaceId)});return(0,n.jsx)(N,{ref:r,id:s,className:"dsham_moveSubmenu",role:"menu","aria-label":v("menu.moveSession"),"data-dsham-move-submenu":"true","data-dsham-side":i.side,onPointerDown:e(D=>{D.stopPropagation()},"onPointerDown"),onMouseDown:e(D=>{D.stopPropagation()},"onMouseDown"),onMouseEnter:y,onMouseLeave:j,style:{top:i.top,left:i.left,maxHeight:i.maxHeight},children:L})}e(cn,"MoveSubmenu");async function Ma(r){Da(r);let s=r.get("remote"),i=e(()=>{},"disposeRemote");return s!==void 0&&(i=await s.$mount(dr)),async()=>{await i()}}e(Ma,"apply");function Da(r){r.effect(()=>r.locale.register(He,{zh:Ys,en:Zs,ja:Qs,es:Xs,fr:en,de:rn,ru:Js,pt:tn}),"dsh-archive-manager: dictionaries");let s=e(()=>r.get("uiWorkspace"),"uiWorkspaceAt"),i={},u,m=e(d=>(u=Un(d,r.sessions,r.workspaces,{onOpened:e(()=>r.get("layout")?.selectPanel(null),"onOpened"),beginNavigation:e(()=>r.get("layout")?.beginNavigation?.(),"beginNavigation")}),()=>u?.dispose()),"attachArchiveNavigation");r.effect(()=>m(s()),"archive-manager: explicit archived navigation");let v=e(d=>{if(u===void 0)throw new Jr("navigationUnavailable");return Ps.request(d),u.open(d)},"openConversation"),x=e(async d=>{r.get("layout")?.beginNavigation?.(),Ps.request(d)},"focusSessionWorkspace"),y=e(async()=>{if(typeof r.sessions.refresh!="function")return null;try{return await h(),null}catch(d){return console.warn("archive-manager: restored archived sessions but session list refresh failed:",d),d instanceof Error?d.message:String(d)}},"refreshSessionList"),j=sn(r.workspaces),N=e(async(d,...g)=>{let C=r.get("remote.workspaceRegistry");if(!C||typeof C[d]!="function")throw new Error(r.locale.bind(He)("service.unavailable"));let ge=await C[d].apply(C,g);if(!ge.ok)throw new Error(ge.error.message);return ge.value},"registryCall"),_=e(()=>N("diagnoseOrphanSubagents"),"diagnoseOrphanSubagents"),L=e(()=>N("diagnoseSessionCaches"),"diagnoseSessionCaches"),D=e(d=>N("rebuildSessionCaches",d),"rebuildSessionCaches"),h=e(async()=>{if(typeof r.sessions.refresh!="function")throw new Error("Official session list refresh is unavailable");let d=await r.sessions.refresh(),g=r.sessions,C=g.manager;if(C?.listState==="error"&&C.listError)throw new Error(Ve(C.listError));if(g.listState==="error"&&g.listError)throw new Error(Ve(g.listError));let Q=g.list?.getSnapshot?.();if(Q?.state==="error"&&Q.error)throw new Error(Ve(Q.error));if(d&&typeof d=="object"&&"ok"in d&&d.ok===!1)throw new Error(Ve(d.error??"Session list refresh failed"))},"refreshCacheLists"),ee=e((d={})=>N("cleanOrphanSubagents",d??{}),"cleanOrphanSubagents"),Ae=e(d=>N("searchArchivedContent",d),"searchArchivedContent"),de=e(d=>N("searchSessionContent",d),"searchSessionContent"),gr=e(d=>N("previewArchivedSession",d),"previewArchivedSession"),Xe=e(()=>N("favoriteSessions"),"favoriteSessions"),ct=e(d=>N("setSessionFavorite",d),"setSessionFavorite"),Cr=zs();Cr.bind({favoriteSessions:Xe,setSessionFavorite:ct});let Je,fr=Es(r,Cr,()=>r.locale.bind(He),()=>Je?.getSidebarFavoriteStarMode?.()??Je?.isSidebarFavoriteStarEnabled()??!0);r.effect(()=>()=>fr.dispose(),"archive-manager: favorites only filter");let sr=$n({workspaces:r.workspaces.list,sessions:r.sessions.list,archive:e(d=>r.workspaces.archiveSession(d),"archive"),restore:e(async d=>{await j(d)},"restore"),deleteOne:e(async d=>{let g=r.get("remote.workspaceRegistry");if(!g)throw new Error(r.locale.bind(He)("service.unavailable"));let C=await g.deleteSession(d);if(!C.ok)throw new Error(C.error.message)},"deleteOne"),getFavorites:Xe,refresh:e(()=>r.sessions.refresh?.(),"refresh"),currentSessionId:Zt}),Ar=e(async d=>{await j(d),await y()},"unarchiveSession"),er=e(async d=>{let g=r.get("remote.workspaceRegistry");if(g===void 0)throw new Error("archive-manager remote service is unavailable");let C=await g.deleteSession(d);if(!C.ok)throw new Error(C.error.message);await y()},"deleteSession"),et=e(async(d,g)=>{let C=r.get("remote.workspaceRegistry");if(C===void 0)throw new Error("archive-manager remote service is unavailable");let Q=await C.moveSessionToWorkspace({sessionId:d,targetWorkspaceId:g});if(!Q.ok)throw new Error(Q.error?.message||"move failed");return await y(),Q.value},"moveSession"),lt=e(async d=>os(r.workspaces,d,y),"archiveSessions"),vr=e(async d=>{let g=r.workspaces.list?.getSnapshot?.()??{archivedSessionIds:[],items:[]},C=St(g.archivedSessionIds,g.items,d);return nn(r.workspaces,C,y,j)},"unarchiveSessions"),Le=e(async d=>{let g=r.get("remote.workspaceRegistry");if(g===void 0)throw new Error("archive-manager remote service is unavailable");let C=await g.deleteArchivedSessions(d);if(!C.ok)throw new Error(C.error.message);let Q=await y();return{...C.value,refreshError:Q}},"deleteArchivedSessions"),E=e(async()=>{let d=r.get("remote.workspaceRegistry");if(d===void 0)throw new Error("archive-manager remote service is unavailable");let g=await d.archivedSessionMetadata();if(!g.ok)throw new Error(g.error.message);return g.value},"archivedSessionMetadata"),Z="sidebar.workspaces.session.menu.item",M=null,oe=new Set,he=e(d=>{M=d;for(let g of oe)g()},"publishDeleteTarget");function ve(){return c.useSyncExternalStore(d=>(oe.add(d),()=>{oe.delete(d)}),()=>M,()=>M)}e(ve,"useDeleteRequest");let ne=!1,pe=e(()=>b(d=>{try{return r.get?.(d)??r[d]}catch{return}}),"hasNativeContextMenus"),Sr=e(()=>ne&&pe(),"shouldSlotYieldToNative");function Ke({sessionId:d,displayTitle:g,useMenuOpenState:C,t:Q}){if(Sr())return null;let[,ge]=C(),U=p.MenuItemButton,ie=(0,n.jsx)(p.IconTrashOutlineRegular,{size:14}),Te=e(()=>{ge(!1),he({sessionId:d,title:g})},"onSelect");return typeof U=="function"?(0,n.jsx)(U,{danger:!0,icon:ie,onSelect:Te,children:Q("menu.deleteSession")}):(0,n.jsx)("button",{type:"button",role:"menuitem",onClick:Te,children:Q("menu.deleteSession")})}e(Ke,"DeleteSessionMenuItem");function Br({sessionId:d,favoriteRow:g,useMenuOpenState:C,t:Q}){if(Sr())return null;let[,ge]=C(),U=(0,c.useSyncExternalStore)(g.subscribe,g.getSnapshot),ie=U.ready&&U.ids.has(d),Te=e(()=>{ge(!1),g.toggle(d)},"onSelect"),fe=p.MenuItemButton,se=(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:16,height:16,fill:ie?"currentColor":"none",stroke:"currentColor",strokeWidth:1.4,strokeLinejoin:"round","aria-hidden":!0,children:(0,n.jsx)("path",{d:A})}),Re=Q(ie?"organizer.unfavorite":"organizer.favorite");return typeof fe=="function"?(0,n.jsx)(fe,{icon:se,onSelect:Te,children:Re}):(0,n.jsx)("button",{type:"button",role:"menuitem",onClick:Te,children:Re})}e(Br,"FavoriteMenuItem");let qe=null,me=new Set;function Hr(d,g="success"){qe={text:d,tone:g,seq:Date.now()};for(let C of me)C()}e(Hr,"showToast");function wt(){let d=c.useSyncExternalStore(C=>(me.add(C),()=>{me.delete(C)}),()=>qe,()=>qe);if(!d)return null;let g=p.Toast;return typeof g=="function"?(0,n.jsx)(g,{key:d.seq,text:d.text,tone:d.tone,holdMs:3e3,onDone:e(()=>{if(qe?.seq===d.seq){qe=null;for(let C of me)C()}},"onDone")}):(0,n.jsx)("div",{key:d.seq,style:{position:"fixed",top:16,left:"50%",transform:"translateX(-50%)",zIndex:99999,padding:"8px 16px",borderRadius:8,background:d.tone==="danger"?"#7f1d1d":"#14532d",color:"#fff",fontSize:13,boxShadow:"0 4px 16px rgba(0,0,0,0.4)"},children:d.text})}e(wt,"GlobalToastOverlay");function J({sessionId:d,useMenuOpenState:g,t:C}){let[,Q]=g(),ge=c.useId(),[U,ie]=c.useState(!1),[Te,fe]=c.useState(null),[se,Re]=c.useState(!1),Oe=c.useRef(null),We=c.useRef(null),V=c.useRef(null),X=c.useRef({}),F=k(r.workspaces.list?.getSnapshot?.()?.items??[],d),K=p.MenuItemButton;c.useEffect(()=>{let re=Oe.current?.querySelector(':scope > div > button[role="menuitem"], :scope > button[role="menuitem"]');re&&(re.setAttribute("aria-haspopup","menu"),re.setAttribute("aria-expanded",U?"true":"false"),U?re.setAttribute("aria-controls",ge):re.removeAttribute("aria-controls"))},[U,ge]);let we=e((re,or)=>{if(!Oe.current)return;X.current=on(X.current,re,or);let Ye=Oe.current.getBoundingClientRect(),ar=typeof window<"u"?window.innerWidth:1024,_e=typeof window<"u"?window.innerHeight:768,Be=an({triggerRect:Ye,viewport:{width:ar,height:_e},itemCount:F.length,measuredHeight:X.current.height,measuredWidth:X.current.width});fe(rr=>rr&&rr.top===Be.top&&rr.left===Be.left&&rr.maxHeight===Be.maxHeight&&rr.side===Be.side?rr:Be)},"updatePosition"),ce=e(()=>{V.current&&clearTimeout(V.current),we(),ie(!0)},"handleMouseEnter");c.useLayoutEffect(()=>{if(!U||!We.current)return;let re=We.current;re.offsetHeight>0&&we(re.offsetHeight,re.offsetWidth)},[U,F.length]),c.useEffect(()=>{if(!U||typeof window>"u")return;let re=e(()=>we(),"reposition");return window.addEventListener("resize",re),window.addEventListener("scroll",re,!0),()=>{window.removeEventListener("resize",re),window.removeEventListener("scroll",re,!0)}},[U,F.length]),c.useEffect(()=>()=>{V.current&&clearTimeout(V.current)},[]);let Ie=e(()=>{V.current=setTimeout(()=>{ie(!1)},180)},"handleMouseLeave"),be=e(async(re,or)=>{if(!se){Re(!0),ie(!1),Q(!1);try{await et(d,re),Hr(C("moveSession.success",{name:or})||`\u4F1A\u8BDD\u5DF2\u6210\u529F\u79FB\u52A8\u5230\u201C${or}\u201D`,"success")}catch(Ye){let ar=Ye instanceof Error?Ye.message:String(Ye);console.warn("archive-manager: move session failed",Ye),Hr(ar,"danger")}finally{Re(!1)}}},"handleSelectWorkspace"),Ee=(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:14,height:14,fill:"none",stroke:"currentColor",strokeWidth:1.3,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,children:[(0,n.jsx)("path",{d:"M2 3.5C2 2.67157 2.67157 2 3.5 2H6.5L8 4H12.5C13.3284 4 14 4.67157 14 5.5V12.5C14 13.3284 13.3284 14 12.5 14H3.5C2.67157 14 2 13.3284 2 12.5V3.5Z"}),(0,n.jsx)("path",{d:"M8 7.5L10.5 10L8 12.5"}),(0,n.jsx)("path",{d:"M5.5 10H10.5"})]}),yr=(0,n.jsx)("svg",{viewBox:"0 0 16 16",width:12,height:12,fill:"none",stroke:"currentColor",strokeWidth:1.5,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":!0,style:{marginLeft:"auto",opacity:.65},children:(0,n.jsx)("path",{d:"M6 3.5L10.5 8L6 12.5"})}),$e=(0,n.jsxs)("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",gap:8},children:[(0,n.jsx)("span",{children:C("menu.moveSession")}),yr]});if(!z())return null;let ue=(0,n.jsx)(K,{icon:Ee,onSelect:e(()=>ce(),"onSelect"),children:$e});return(0,n.jsxs)("div",{ref:Oe,className:"dsham_moveSessionWrap",onMouseEnter:ce,onMouseLeave:Ie,children:[ue,U&&Te&&(0,n.jsx)(cn,{surfaceRef:We,submenuId:ge,pos:Te,workspaces:F,moving:se,t:C,onSelect:e((re,or)=>{be(re,or)},"onSelect"),onEnter:ce,onLeave:Ie})]})}e(J,"MoveSessionMenuItem");function Qe(d){try{let g=document.querySelector(`[data-row-key="session:${CSS.escape(d)}"]`);return g?(g.hasAttribute("tabindex")||(g.setAttribute("tabindex","-1"),g.addEventListener("blur",()=>g.removeAttribute("tabindex"),{once:!0})),typeof p.focusWithoutRing=="function"?p.focusWithoutRing(g):g.focus(),!0):!1}catch{return!1}}e(Qe,"focusSessionRow");function _r({t:d}){let g=ve(),[C,Q]=(0,c.useState)(!1),[ge,U]=(0,c.useState)(null),[ie,Te]=(0,c.useState)(null),fe=(0,c.useRef)(null),se=(0,c.useRef)(null),Re=(0,c.useRef)(null);if((0,c.useLayoutEffect)(()=>{if(g===null||typeof document>"u"){Te(null);return}let V=null,X=e(()=>{if(V&&V.isConnected)return V;try{V=document.querySelector(`[data-row-key="session:${CSS.escape(g.sessionId)}"]`)}catch{V=null}return V},"getTargetRow"),F=e(()=>{let we=fe.current,ce=we?.offsetWidth||290,Ie=we?.offsetHeight||160,be=8,Ee=X();if(!Ee){let re=window.innerWidth,or=window.innerHeight,Ye=Math.max(16,(or-Ie)/2),ar=Math.max(16,(re-ce)/2);Te(_e=>_e!==null&&_e.top===Ye&&_e.left===ar?_e:{top:Ye,left:ar});return}let yr=Ee.getBoundingClientRect(),$e=yr.top-4;$e+Ie>window.innerHeight-16&&($e=window.innerHeight-16-Ie),$e<16&&($e=16);let ue=yr.right+be;ue+ce>window.innerWidth-16&&(ue=yr.left-ce-be),ue<16&&(ue=16),Te(re=>re!==null&&re.top===$e&&re.left===ue?re:{top:$e,left:ue})},"updatePosition");F(),window.addEventListener("scroll",F,!0),window.addEventListener("resize",F);let K=null;return typeof ResizeObserver<"u"&&fe.current&&(K=new ResizeObserver(F),K.observe(fe.current)),()=>{K?.disconnect(),window.removeEventListener("scroll",F,!0),window.removeEventListener("resize",F)}},[g]),(0,c.useEffect)(()=>{if(g===null)return;se.current&&!se.current.disabled?se.current.focus():fe.current?.focus();let V=g.sessionId;return()=>{if(!Qe(V)){let F=document.querySelector('[role="treeitem"][aria-selected="true"]');F&&(F.hasAttribute("tabindex")||(F.setAttribute("tabindex","-1"),F.addEventListener("blur",()=>F.removeAttribute("tabindex"),{once:!0})),typeof p.focusWithoutRing=="function"?p.focusWithoutRing(F):F.focus())}}},[g]),(0,c.useEffect)(()=>{g!==null&&C&&fe.current?.focus()},[g,C]),(0,c.useEffect)(()=>{if(g===null)return;let V=e(X=>{if(X.key==="Escape"){X.preventDefault(),X.stopPropagation(),"stopImmediatePropagation"in X&&typeof X.stopImmediatePropagation=="function"&&X.stopImmediatePropagation(),C||(U(null),he(null));return}if(X.key==="Tab"){if(X.preventDefault(),C){fe.current?.focus();return}let F=se.current,K=Re.current;if(!F||!K)return;X.shiftKey?document.activeElement===F?K.focus():F.focus():document.activeElement===K?F.focus():K.focus()}},"onKey");return window.addEventListener("keydown",V,!0),()=>window.removeEventListener("keydown",V,!0)},[g,C]),g===null)return null;let Oe=e(()=>{C||(U(null),he(null))},"close"),We=e(()=>{Q(!0),U(null),er(g.sessionId).then(()=>{Q(!1),he(null)}).catch(V=>{Q(!1),U(es(V,d))})},"confirm");return(0,n.jsxs)("div",{className:"dsham_sidebarCardRoot",children:[(0,n.jsx)("div",{className:"dsham_sidebarCardBackdrop",onClick:Oe}),(0,n.jsxs)("div",{ref:fe,role:"dialog","aria-modal":!0,"aria-label":d("deleteSession.title"),tabIndex:-1,className:"dsham_sidebarCard",style:ie?{top:ie.top,left:ie.left,visibility:"visible"}:{visibility:"hidden",top:0,left:0},children:[(0,n.jsx)("h3",{className:"dsham_sidebarCardTitle",children:d("deleteSession.confirmTitle")}),(0,n.jsx)("p",{className:"dsham_sidebarCardDesc",children:d("deleteSession.desc",{name:g.title})}),C&&(0,n.jsx)("div",{className:"dsham_sidebarCardDesc",role:"status",children:d("deleteSession.pending")}),ge!==null&&(0,n.jsx)("div",{className:"dsham_sidebarCardError",role:"alert",children:ge}),(0,n.jsxs)("div",{className:"dsham_sidebarCardFooter",children:[(0,n.jsx)("button",{ref:se,type:"button",className:"dsham_sidebarCardBtn dsham_sidebarCardBtnCancel",disabled:C,onClick:Oe,children:d("cancel")}),(0,n.jsx)("button",{ref:Re,type:"button",className:"dsham_sidebarCardBtn dsham_sidebarCardBtnDanger",disabled:C,onClick:We,children:d("deleteSession.title")})]})]})]})}e(_r,"DeleteSessionOverlay");let G=null,dt=new Set,Pe=e(d=>{G=d;for(let g of dt)g()},"publishArchiveWsTarget");function ut(){return c.useSyncExternalStore(d=>(dt.add(d),()=>{dt.delete(d)}),()=>G,()=>G)}e(ut,"useArchiveWsRequest");function Fr(d){try{let g=document.querySelector(`[data-row-key="workspace:${CSS.escape(d)}"]`);return g?(g.hasAttribute("tabindex")||(g.setAttribute("tabindex","-1"),g.addEventListener("blur",()=>g.removeAttribute("tabindex"),{once:!0})),typeof p.focusWithoutRing=="function"?p.focusWithoutRing(g):g.focus(),!0):!1}catch{return!1}}e(Fr,"focusWorkspaceRow");function xt({t:d}){let g=ut(),[C,Q]=(0,c.useState)(!1),[ge,U]=(0,c.useState)(null),[ie,Te]=(0,c.useState)(null),fe=(0,c.useRef)(null),se=(0,c.useRef)(null),Re=(0,c.useRef)(null);if((0,c.useLayoutEffect)(()=>{if(g===null||typeof document>"u"){Te(null);return}let V=null,X=e(()=>{if(V&&V.isConnected)return V;try{V=document.querySelector(`[data-row-key="workspace:${CSS.escape(g.workspaceId)}"]`)}catch{V=null}return V},"getTargetRow"),F=e(()=>{let we=fe.current,ce=we?.offsetWidth||290,Ie=we?.offsetHeight||160,be=8,Ee=X();if(!Ee){let re=window.innerWidth,or=window.innerHeight,Ye=Math.max(16,(or-Ie)/2),ar=Math.max(16,(re-ce)/2);Te(_e=>_e!==null&&_e.top===Ye&&_e.left===ar?_e:{top:Ye,left:ar});return}let yr=Ee.getBoundingClientRect(),$e=yr.top-4;$e+Ie>window.innerHeight-16&&($e=window.innerHeight-16-Ie),$e<16&&($e=16);let ue=yr.right+be;ue+ce>window.innerWidth-16&&(ue=yr.left-ce-be),ue<16&&(ue=16),Te(re=>re!==null&&re.top===$e&&re.left===ue?re:{top:$e,left:ue})},"updatePosition");F(),window.addEventListener("scroll",F,!0),window.addEventListener("resize",F);let K=null;return typeof ResizeObserver<"u"&&fe.current&&(K=new ResizeObserver(F),K.observe(fe.current)),()=>{K?.disconnect(),window.removeEventListener("scroll",F,!0),window.removeEventListener("resize",F)}},[g]),(0,c.useEffect)(()=>{if(g===null)return;se.current&&!se.current.disabled?se.current.focus():fe.current?.focus();let V=g.workspaceId;return()=>{Fr(V)}},[g]),(0,c.useEffect)(()=>{g!==null&&C&&fe.current?.focus()},[g,C]),(0,c.useEffect)(()=>{if(g===null)return;let V=e(X=>{if(X.key==="Escape"){X.preventDefault(),X.stopPropagation(),"stopImmediatePropagation"in X&&typeof X.stopImmediatePropagation=="function"&&X.stopImmediatePropagation(),C||(U(null),Pe(null));return}if(X.key==="Tab"){if(X.preventDefault(),C){fe.current?.focus();return}let F=se.current,K=Re.current;if(!F||!K)return;X.shiftKey?document.activeElement===F?K.focus():F.focus():document.activeElement===K?F.focus():K.focus()}},"onKey");return window.addEventListener("keydown",V,!0),()=>window.removeEventListener("keydown",V,!0)},[g,C]),g===null)return null;let Oe=e(()=>{C||(U(null),Pe(null))},"close"),We=e(()=>{Q(!0),U(null);let X=(r.workspaces.list?.getSnapshot?.()?.items??[]).find(ce=>ce.workspaceId===g.workspaceId),F=r.sessions.list?.getSnapshot?.()?.byId??{},K=new Set(r.workspaces.list?.getSnapshot?.()?.archivedSessionIds??[]),we=(X?.sessionIds??[]).filter(ce=>Ht(ce,F,K));os(r.workspaces,we,y).then(ce=>{if(Q(!1),ce.failures.length>0){U(Ot(ce.failures,d));return}Pe(null)}).catch(ce=>{Q(!1),U(Is(ce,d))})},"confirm");return(0,n.jsxs)("div",{className:"dsham_sidebarCardRoot",children:[(0,n.jsx)("div",{className:"dsham_sidebarCardBackdrop",onClick:Oe}),(0,n.jsxs)("div",{ref:fe,role:"dialog","aria-modal":!0,"aria-label":d("menu.archiveWorkspace"),tabIndex:-1,className:"dsham_sidebarCard",style:ie?{top:ie.top,left:ie.left,visibility:"visible"}:{visibility:"hidden",top:0,left:0},children:[(0,n.jsx)("h3",{className:"dsham_sidebarCardTitle",children:d("archiveWorkspace.title",{n:g.count})}),(0,n.jsx)("p",{className:"dsham_sidebarCardDesc",children:d("archiveWorkspace.desc",{name:g.title})}),C&&(0,n.jsx)("div",{className:"dsham_sidebarCardDesc",role:"status",children:d("archiveWorkspace.pending")}),ge!==null&&(0,n.jsx)("div",{className:"dsham_sidebarCardError",role:"alert",children:ge}),(0,n.jsxs)("div",{className:"dsham_sidebarCardFooter",children:[(0,n.jsx)("button",{ref:se,type:"button",className:"dsham_sidebarCardBtn dsham_sidebarCardBtnCancel",disabled:C,onClick:Oe,children:d("cancel")}),(0,n.jsx)("button",{ref:Re,type:"button",className:"dsham_sidebarCardBtn dsham_sidebarCardBtnDanger",disabled:C,onClick:We,children:d("archiveWorkspace.confirm")})]})]})]})}e(xt,"ArchiveWorkspaceOverlay");function pr(d){if(typeof document>"u"||typeof document.addEventListener!="function"||typeof MutationObserver>"u")return()=>{};let g=null,C=!1,Q=new Map,ge=!1,U=e(F=>{let we=(r.workspaces.list?.getSnapshot?.()?.items??[]).find(be=>be.workspaceId===F);if(we===void 0)return[];let ce=r.sessions.list?.getSnapshot?.()?.byId??{},Ie=new Set(r.workspaces.list?.getSnapshot?.()?.archivedSessionIds??[]);return we.sessionIds.filter(be=>Ht(be,ce,Ie))},"workspaceCandidateIds"),ie=e(()=>{if(ge=!1,!C)for(let[F,K]of Q){if(!F.isConnected){Q.delete(F);continue}let we=U(K.workspaceId).length===0;F.disabled=we,F.style.opacity=we?"0.5":"",F.style.cursor=we?"not-allowed":""}},"revalidateItems"),Te=e(()=>{if(Q.size===0||ge||C)return;ge=!0;let F=e(()=>ie(),"run");typeof requestAnimationFrame=="function"?requestAnimationFrame(F):setTimeout(F,16)},"scheduleRevalidate"),fe=e(F=>{g=Fs(F.target)},"rememberWorkspace");document.addEventListener("pointerdown",fe,!0),document.addEventListener("click",fe,!0);let se=e(()=>{if(C)return;for(let[K]of Q)K.isConnected||Q.delete(K);let F=document.querySelectorAll('[role="menu"]');for(let K of F){if(K.querySelector('[data-dsham-archive-workspace="true"]'))continue;let we=Array.from(K.querySelectorAll('button[role="menuitem"]'));if(we.length===0)continue;let ce=we.find(Fe=>ts(Fe,!1))??we.find(Fe=>ts(Fe,!0));if(!ce)continue;let Ie=we.find(Fe=>Fe!==ce)??ce,be=ce.parentElement;if(!be)continue;let Ee=g;if(!Ee)continue;let $e=(r.workspaces.list?.getSnapshot?.()?.items??[]).find(Fe=>Fe.workspaceId===Ee.workspaceId),ue=$e?.path??$e?.cwd,or=U(Ee.workspaceId).length,Ye=document.createElement("div");Ye.className=be.className;let ar=Ie.className.split(/\s+/).filter(Fe=>!/(?:^|[_-])danger(?:$|[_-])/i.test(Fe)).join(" "),_e=document.createElement("button");_e.type="button",_e.setAttribute("role","menuitem"),_e.dataset.dshamArchiveWorkspace="true",_e.className=ar;let Be=Ie.querySelector("span"),rr=Ie.querySelectorAll("span")[1],Wr=document.createElement("span");Wr.setAttribute("aria-hidden","true"),Be?.className&&(Wr.className=Be.className),Wr.innerHTML='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V4.5C1.5 5.05228 1.94772 5.5 2.5 5.5H13.5C14.0523 5.5 14.5 5.05228 14.5 4.5V3.5C14.5 2.94772 14.0523 2.5 13.5 2.5Z"/><path d="M2.5 5.5V13.5C2.5 13.7652 2.60536 14.0196 2.79289 14.2071C2.98043 14.3946 3.23478 14.5 3.5 14.5H12.5C12.7652 14.5 13.0196 14.3946 13.2071 14.2071C13.3946 14.0196 13.5 13.7652 13.5 13.5V5.5"/><path d="M6.5 9.5H9.5"/></svg>';let Zr=document.createElement("span");if(rr?.className&&(Zr.className=rr.className),Zr.textContent=d("menu.archiveWorkspace"),_e.append(Wr,Zr),Ye.append(_e),or===0&&(_e.disabled=!0,_e.style.opacity="0.5",_e.style.cursor="not-allowed"),_e.addEventListener("click",Fe=>{Fe.preventDefault(),Fe.stopPropagation();let cr=U(Ee.workspaceId).length;cr!==0&&(document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:!0,cancelable:!0})),Pe({workspaceId:Ee.workspaceId,title:Ee.title,count:cr}))}),ue){let Fe=document.createElement("div");Fe.className=be.className;let cr=document.createElement("button");cr.type="button",cr.setAttribute("role","menuitem"),cr.dataset.dshamCopyWorkspacePath="true",cr.className=ar,cr.disabled=!1,cr.style.opacity="",cr.style.cursor="";let nt=document.createElement("span");nt.setAttribute("aria-hidden","true"),Be?.className&&(nt.className=Be.className),nt.innerHTML='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5V2.5C10.5 1.94772 10.0523 1.5 9.5 1.5H3.5C2.94772 1.5 2.5 1.94772 2.5 2.5V8.5C2.5 9.05228 2.94772 9.5 3.5 9.5H4.5"/></svg>';let zt=document.createElement("span");rr?.className&&(zt.className=rr.className),zt.textContent=d("menu.copyWorkspacePath"),cr.append(nt,zt),Fe.append(cr),cr.addEventListener("click",Ur=>{Ur.preventDefault(),Ur.stopPropagation(),document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:!0,cancelable:!0})),yt(ue).catch(()=>{})});let Tt=document.createElement("div");Tt.className=be.className;let mr=document.createElement("button");mr.type="button",mr.setAttribute("role","menuitem"),mr.dataset.dshamOpenExplorer="true",mr.className=ar,mr.disabled=!1,mr.style.opacity="",mr.style.cursor="";let at=document.createElement("span");at.setAttribute("aria-hidden","true"),Be?.className&&(at.className=Be.className),at.innerHTML='<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 3.5C1.5 2.94772 1.94772 2.5 2.5 2.5H6.5L8 4.5H13.5C14.0523 4.5 14.5 4.94772 14.5 5.5V12.5C14.5 13.0523 14.0523 13.5 13.5 13.5H2.5C1.94772 13.5 1.5 13.0523 1.5 12.5V3.5Z"/><path d="M10 8.5L12 10.5L10 12.5"/><path d="M6.5 10.5H12"/></svg>';let pt=document.createElement("span");rr?.className&&(pt.className=rr.className),pt.textContent=d("menu.openInExplorer"),mr.append(at,pt),Tt.append(mr),mr.addEventListener("click",Ur=>{Ur.preventDefault(),Ur.stopPropagation(),document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:!0,cancelable:!0})),(async()=>{try{let Nr=await fetch(Jt("/open-in-app/open"),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({app:"explorer",path:ue})}).catch(()=>null);if(Nr&&Nr.ok)return}catch{}try{await st("/open-in-explorer",{method:"POST",body:JSON.stringify({path:ue,workspaceId:Ee.workspaceId})})}catch(Nr){console.warn("archive-manager: open in explorer failed",Nr)}})()}),be.parentNode?.insertBefore(Fe,be),be.parentNode?.insertBefore(Tt,be)}be.parentNode?.insertBefore(Ye,be),Q.set(_e,{workspaceId:Ee.workspaceId})}},"checkAndInject"),Re=!1,Oe=e(()=>{if(Re||C)return;Re=!0;let F=e(()=>{Re=!1,!C&&se()},"run");typeof requestAnimationFrame=="function"?requestAnimationFrame(F):setTimeout(F,16)},"scheduleInject"),We=new MutationObserver(F=>{qt(F,'[role="menu"]')&&Oe()});We.observe(document.body,{childList:!0,subtree:!0});let V=r.sessions.list?.subscribe?.(Te),X=r.workspaces.list?.subscribe?.(Te);return()=>{C=!0,document.removeEventListener("pointerdown",fe,!0),document.removeEventListener("click",fe,!0),We.disconnect(),V?.(),X?.(),Q.clear();for(let F of document.querySelectorAll('[data-dsham-archive-workspace="true"], [data-dsham-copy-workspace-path="true"], [data-dsham-open-explorer="true"]'))F.parentElement?.remove()}}e(pr,"setupWorkspaceMenuInjector");function rt(){if(typeof r.slots.entries!="function")return!1;if(r.slots.entries("sidebar.workspaces").some(C=>C.children?.[Z]!==void 0)||r.slots.entries("contextMenu.content").some(C=>C.children?.[Z]!==void 0))return!0;try{if(r.get("contextMenus")!==void 0&&r.slots.entries("contextMenu.content").length>0)return!0}catch{}return!1}e(rt,"hostSidebarDeclaresSessionMenu");let Mr,kt,Ct,At,Kr,Et,Er,wr=e(()=>{let d=rt()?"menu":"waiting";d!==Mr&&(Mr=d,d==="menu"&&(kt??=r.slots.inject(Z,()=>r.slots.register({name:Z,id:"archive-manager.delete-session",order:9999,locale:He,inject:e(()=>({}),"inject")},Ke)),Ct??=r.slots.inject(Z,()=>r.slots.register({name:Z,id:"archive-manager.favorite",order:1,locale:He,inject:e(()=>({favoriteRow:Cr}),"inject")},Br)),z()&&(At??=r.slots.inject(Z,()=>r.slots.register({name:Z,id:"archive-manager.move-session",order:480,locale:He,inject:e(()=>({}),"inject")},J))),Kr??=r.slots.inject("shell.overlay",()=>r.slots.register({name:"shell.overlay",id:"archive-manager.delete-session",locale:He,inject:e(()=>({t:r.locale.bind(He)}),"inject")},_r)),Et??=r.slots.inject("shell.overlay",()=>r.slots.register({name:"shell.overlay",id:"archive-manager.archive-workspace",locale:He,inject:e(()=>({t:r.locale.bind(He)}),"inject")},xt)),Er??=r.slots.inject("shell.overlay",()=>r.slots.register({name:"shell.overlay",id:"archive-manager.toast",locale:He,inject:e(()=>({}),"inject")},wt))))},"reconcileSidebar");wr();let Ue,qr,nr,zr=e(()=>{try{return typeof r.locale?.bind=="function"?r.locale.bind(He):d=>d}catch{return d=>d}},"getTranslator");function ht(d){let g,C,Q,ge,U,ie,Te,fe=e(()=>{ne=!1;try{U?.()}catch{}try{ie?.()}catch{}try{Te?.()}catch{}try{g?.()}catch{}try{C?.()}catch{}try{Q?.()}catch{}try{ge?.()}catch{}},"cleanup");try{try{g=r.slots.register({name:"contextMenu.icon",key:"archive-manager.explorer"},()=>(0,n.jsx)("svg",{width:14,height:14,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.3,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,n.jsx)("path",{d:"M1.5 3.5C1.5 2.94772 1.94772 2.5 2.5 2.5H6.5L8 4.5H13.5C14.0523 4.5 14.5 4.94772 14.5 5.5V12.5C14.5 13.0523 14.0523 13.5 13.5 13.5H2.5C1.94772 13.5 1.5 13.0523 1.5 12.5V3.5Z"}),(0,n.jsx)("path",{d:"M10 8.5L12 10.5L10 12.5"}),(0,n.jsx)("path",{d:"M6.5 10.5H12"})]})),C=r.slots.register({name:"contextMenu.icon",key:"archive-manager.star-fill"},()=>(0,n.jsx)("svg",{width:14,height:14,viewBox:"0 0 16 16",fill:"#e8b931",stroke:"#e8b931",strokeWidth:1.2,strokeLinejoin:"round",children:(0,n.jsx)("path",{d:A})})),Q=r.slots.register({name:"contextMenu.icon",key:"archive-manager.star-outline"},()=>(0,n.jsx)("svg",{width:14,height:14,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.3,strokeLinejoin:"round",children:(0,n.jsx)("path",{d:A})})),ge=r.slots.register({name:"contextMenu.icon",key:"archive-manager.workspace-archive"},()=>(0,n.jsx)("svg",{"data-dsham-archive-icon":"true",width:14,height:14,viewBox:"0 0 16 16",fill:"none",stroke:"currentColor",strokeWidth:1.3,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,n.jsx)("path",{d:"M13.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V4.5C1.5 5.05228 1.94772 5.5 2.5 5.5H13.5C14.0523 5.5 14.5 5.05228 14.5 4.5V3.5C14.5 2.94772 14.0523 2.5 13.5 2.5Z"}),(0,n.jsx)("path",{d:"M2.5 5.5V13.5C2.5 13.7652 2.60536 14.0196 2.79289 14.2071C2.98043 14.3946 3.23478 14.5 3.5 14.5H12.5C12.7652 14.5 13.0196 14.3946 13.2071 14.2071C13.3946 14.0196 13.5 13.7652 13.5 13.5V5.5"}),(0,n.jsx)("path",{d:"M6.5 9.5H9.5"})]}))}catch{}return U=d.register({id:"archive-manager.session-favorite",target:"session",order:1,observe:e(()=>[Cr,r.locale],"observe"),resolve:e(({sessionId:se})=>{let Re=Cr.getSnapshot(),Oe=Re.ready&&Re.ids.has(se);return[{id:"favorite",label:zr()(Oe?"organizer.unfavorite":"organizer.favorite"),icon:{key:Oe?"archive-manager.star-fill":"archive-manager.star-outline"},run:e(()=>{Cr.toggle(se)},"run")}]},"resolve")}),ie=d.register({id:"archive-manager.session-delete",target:"session",order:9999,observe:e(()=>[r.locale],"observe"),resolve:e(({sessionId:se,displayTitle:Re})=>[{id:"delete-session",label:zr()("menu.deleteSession"),icon:{key:"workspace.delete"},danger:!0,afterContent:!0,run:e(()=>{he({sessionId:se,title:Re||se})},"run")}],"resolve")}),Te=d.register({id:"archive-manager.workspace-actions",target:"workspace",order:250,observe:e(()=>[r.workspaces.list,r.sessions.list,r.locale],"observe"),resolve:e(({workspaceId:se,path:Re,displayTitle:Oe})=>{let V=(r.workspaces.list?.getSnapshot?.()?.items??[]).find(Ee=>Ee.workspaceId===se),X=r.sessions.list?.getSnapshot?.()?.byId??{},F=new Set(r.workspaces.list?.getSnapshot?.()?.archivedSessionIds??[]),we=(V?V.sessionIds.filter(Ee=>Ht(Ee,X,F)):[]).length,ce=zr(),Ie=Re??V?.path??V?.cwd,be=[];return Ie&&(be.push({id:"copy-workspace-path",label:ce("menu.copyWorkspacePath"),icon:{key:"workspace.copy"},run:e(()=>{yt(Ie).catch(()=>{})},"run")}),be.push({id:"open-in-explorer",label:ce("menu.openInExplorer"),icon:{key:"archive-manager.explorer"},run:e(()=>{(async()=>{try{let Ee=await fetch(Jt("/open-in-app/open"),{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({app:"explorer",path:Ie})}).catch(()=>null);if(Ee&&Ee.ok)return}catch{}try{await st("/open-in-explorer",{method:"POST",body:JSON.stringify({path:Ie,workspaceId:se})})}catch(Ee){console.warn("archive-manager: open in explorer failed",Ee)}})()},"run")})),be.push({id:"archive-workspace",label:ce("menu.archiveWorkspace"),icon:{key:"archive-manager.workspace-archive"},disabled:we===0,separatorBefore:!0,run:e(()=>{we!==0&&Pe({workspaceId:se,title:Oe||se,count:we})},"run")}),be},"resolve")}),ne=!0,fe}catch(se){console.warn("archive-manager: mount native context menus failed, falling back",se),fe();return}}e(ht,"mountNativeContextMenus");let tt=e(()=>{try{let d=(()=>{try{return r.get?.("contextMenus")??r.contextMenus}catch{return}})();if(d&&typeof d.register=="function"){if(qr!==void 0&&qr!==d){if(Ue){try{Ue()}catch{}Ue=void 0}qr=void 0}if(!Ue){let g=ht(d);if(g){if(Ue=g,qr=d,nr){try{nr()}catch{}nr=void 0}}else nr||(nr=pr(zr()))}}else{if(Ue){try{Ue()}catch{}Ue=void 0}qr=void 0,nr||(nr=pr(zr()))}}catch(d){console.warn("archive-manager: reconcile native context menu failed",d)}},"reconcileNativeContextMenu");tt(),Promise.resolve().then(()=>{try{tt()}catch{}}),r.effect(()=>Ds(),"archive-manager: sidebar row contextmenu trigger"),Os(r);let Ut=typeof r.on=="function"?r.on("slots/changed",d=>{if(!(d!=="sidebar.workspaces"&&d!=="contextMenu.content"&&d!=="contextMenu"))try{wr(),tt()}catch(g){console.warn("archive-manager: sidebar mode switch failed",g)}}):void 0;r.effect(()=>()=>{Ut?.();try{Ue?.()}catch{}Ue=void 0,qr=void 0;try{nr?.()}catch{}nr=void 0,kt?.(),Ct?.(),At?.(),Kr?.(),Et?.(),Er?.()},"archive-manager: sidebar mode");let Dr=e(()=>({archiveSessions:lt,archiveSession:e((d,g)=>r.workspaces.archiveSession(d,g),"archiveSession"),sessionStore:is(r.sessions.list),workspaceStore:is(r.workspaces.list),unarchiveSession:Ar,deleteSession:er,unarchiveSessions:vr,deleteArchivedSessions:Le,archivedSessionMetadata:E,openConversation:v,focusSessionWorkspace:x,viewState:i,favoriteSessions:Xe,setSessionFavorite:ct,favoriteSync:Cr,organizeBatch:sr,diagnoseOrphanSubagents:_,cleanOrphanSubagents:ee,diagnoseSessionCaches:L,rebuildSessionCaches:D,refreshCacheLists:h,searchSessionContent:de,searchArchivedContent:Ae,previewArchivedSession:gr,t:r.locale.bind(He)}),"buildArchivedSectionProps"),st=e(async(d,g)=>{let C=Jt(`/api/michengai/dsh-archive-manager${d}`),Q=Object.assign({"content-type":"application/json","x-michengai-archive-settings":"1"},g?.headers),ge=await fetch(C,Object.assign({},g,{headers:Q})),U=await ge.json();if(!ge.ok||!U||U.ok===!1)throw new Error((U&&typeof U=="object"&&typeof U.error=="string"?U.error:void 0)||`HTTP ${ge.status}`);return U},"callSettingsApi"),Tr=null,Pr=null,$r=!1,vt=e(({size:d=16})=>(0,n.jsx)("svg",{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 16 16",width:d,height:d,fill:"none",stroke:"currentColor",strokeWidth:1.3,strokeLinecap:"round",strokeLinejoin:"round",children:[(0,n.jsx)("path",{d:"M13.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V4.5C1.5 5.05228 1.94772 5.5 2.5 5.5H13.5C14.0523 5.5 14.5 5.05228 14.5 4.5V3.5C14.5 2.94772 14.0523 2.5 13.5 2.5Z"}),(0,n.jsx)("path",{d:"M2.5 5.5V13.5C2.5 13.7652 2.60536 14.0196 2.79289 14.2071C2.98043 14.3946 3.23478 14.5 3.5 14.5H12.5C12.7652 14.5 13.0196 14.3946 13.2071 14.2071C13.3946 14.0196 13.5 13.7652 13.5 13.5V5.5"}),(0,n.jsx)("path",{d:"M6.5 9.5H9.5"})]}),"ArchiveNavIcon"),Vt=e(()=>{if(!(!$r||Tr)&&!(Je&&!Je.isSettingsSectionEnabled())){try{let d=r.slots.register({name:"settings.section.icon",id:"archive-manager",locale:He},vt);Pr=typeof d=="function"?d:null}catch{Pr=null}try{let d=r.slots.register({name:"settings.section",id:"archive-manager",order:45,label:e(()=>r.locale.bind(He)("archived.badge"),"label"),icon:"archive",locale:He,inject:Dr},Nt);Tr=typeof d=="function"?d:()=>{}}catch(d){console.warn("archive-manager: register settings.section failed:",d),Tr=null}}},"mountSettingsSection"),Yr=e(()=>{if(Pr){try{Pr()}catch{}Pr=null}if(Tr){try{Tr()}catch{}Tr=null}},"unmountSettingsSection"),Gt=e(()=>{Je?.isSettingsSectionEnabled?.()??!0?Vt():Yr()},"syncSettingsSection");Je=Ss(r,{callApi:st,renderPanel:e(d=>(0,n.jsx)(Nt,Object.assign({},Dr(),d)),"renderPanel"),injectProps:Dr,ns:He,onSidebarFavoriteStarModeChange:e(d=>{typeof window<"u"&&window.dispatchEvent(new CustomEvent("dsham-favorite-star-toggle",{detail:{mode:d,enabled:d!=="none"}}))},"onSidebarFavoriteStarModeChange"),onSidebarFavoriteStarChange:e(d=>{typeof window<"u"&&window.dispatchEvent(new CustomEvent("dsham-favorite-star-toggle",{detail:{enabled:d}}))},"onSidebarFavoriteStarChange"),onLocationChange:e(()=>{Gt()},"onLocationChange")}),r.effect(()=>()=>{Je?.destroy(),Yr()},"archive-manager: sidebar entry"),r.slots.inject("settings.section",()=>{$r=!0;try{if(Je&&!Je.isSettingsSectionEnabled())return()=>{$r=!1,Yr()};try{let g=r.slots.register({name:"settings.section.icon",id:"archive-manager",locale:He},vt);Pr=typeof g=="function"?g:null}catch{Pr=null}let d=r.slots.register({name:"settings.section",id:"archive-manager",order:45,label:e(()=>r.locale.bind(He)("archived.badge"),"label"),icon:"archive",locale:He,inject:Dr},Nt);return Tr=typeof d=="function"?d:()=>{},()=>{$r=!1,Yr()}}catch(d){return console.warn("archive-manager: register settings.section failed:",d),()=>{$r=!1}}})}e(Da,"applyWorkspaceBrowser");async function Pa(r,s,i,u){try{await s(r)}catch(m){i(ua(m,u))}}return e(Pa,"forkWithFeedback"),o.__test={computeSubmenuPosition:an,mergeSubmenuMeasurement:on,movableWorkspaces:k,MoveSubmenu:cn,forkWithFeedback:Pa,hasNativeContextMenuService:b,favoritesOnlyVisibility:Cs,favoriteGroupPredicate:As,createFavoriteRowStore:zs,ONLY_ARCHIVED_TEXTS:hr,FOLLOW_GLOBAL_TEXTS:ot,unarchivedSessionIds:Gs,ArchiveSelectionToolbar:Bs,ArchivedSessionsSection:Nt,zh:Ys,en:Zs,ja:Qs,es:Xs,fr:en,de:rn,ru:Js,pt:tn,displayTitle:tr,isUnknownSessionError:Lt,deriveArchivedGroups:Ks,sortArchivedGroups:$s,deriveArchivedBatchIds:St,archivedSessionIdsInGroups:Ws,pruneArchivedSelection:Us,toggleArchivedSelection:as,archivedDeleteFeedback:Vs,isWorkspaceTaskCandidate:Ht,isWorkspaceDeleteMenuItem:ts,workspaceMenuTriggerFrom:Fs,findRowMenuButton:rs,isRowMenuButton:Ms,setupSidebarRowContextMenu:Ds,applySettingsNavIcon:Ns,restoreSettingsNavIcon:Ls,installSettingsNavIcon:Os,mutationTouches:qt,resolveRowHasStatus:Ze,activeSessionActivity:Bt,activeSessionRefusal:js,activeArchiveFromMessage:_s,archiveSessionsViaOfficial:os,unarchiveSessionsViaOfficial:nn,createUnarchiveSession:sn,bindObservable:is,ARCHIVE_MANAGER_REMOTE:dr,currentSessionId:Zt,setupSidebarEntry:Ss,ArchiveBundleConfigCard:ys,ArchiveBundleConfigCardWrapper:bs,setupWorkspaceFavoritesOnly:Es},o.apply=Ma,o.inject=_a,a.exports}e(fi,"startArchiveClient");

    return module.exports.startArchiveClient(require);
  
}
		var __archiveModule = null;
		try {
			__archiveModule = __archiveFactory(require);
		} catch (e) {
			console.error("[dshyes] archive factory failed:", e);
		}
		var __archiveInject = (__archiveModule && Array.isArray(__archiveModule.inject)) ? __archiveModule.inject : [];
		var __archiveApply = (__archiveModule && typeof __archiveModule.apply === "function") ? __archiveModule.apply : null;
		var _mergedInject = Array.from(new Set([...inject, ...__archiveInject]));

		/**
		* Register the dictionaries and the settings section.
		* @param ctx - browser plugin context.
		*/
		// dshyes voice-mic composer button (SDK, replaces tapIndex lib/voice-ui.js)
		var DSHYES_MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
		function dshyesPickMime() {
			for (var i = 0; i < DSHYES_MIME_CANDIDATES.length; i++) {
				if (window.MediaRecorder && MediaRecorder.isTypeSupported(DSHYES_MIME_CANDIDATES[i])) return DSHYES_MIME_CANDIDATES[i];
			}
			return "";
		}
		function dshyesBlobToB64(blob) {
			return new Promise(function (res, rej) {
				var r = new FileReader();
				r.onload = function () { res(String(r.result).split(",")[1]); };
				r.onerror = function (e) { rej(e); };
				r.readAsDataURL(blob);
			});
		}
		// VoiceMicButton: registered via ctx.slots to conversation.input.activity.
		// The slot system handles mount/unmount, session switching, and positioning.
		function VoiceMicButton(props) {
			var st = React.useState("idle");
			var status = st[0];
			var setStatus = st[1];
			var hov = React.useState(false);
			var hovered = hov[0];
			var setHovered = hov[1];
			var msg = React.useState("");
			var message = msg[0];
			var setMessage = msg[1];
			var recRef = React.useRef(null);
			var streamRef = React.useRef(null);
			var cfgRef = React.useRef(null);
			var cfgTimeRef = React.useRef(0);

			function setPlaceholder(text) {
				try {
					var ph = document.querySelector("[data-composer-placeholder]");
					if (ph) ph.textContent = text;
				} catch (e) {}
			}
			function insertText(text) {
				try {
					var ed = document.querySelector('[contenteditable="true"]');
					if (ed) {
						ed.focus();
						var range = document.createRange();
						range.selectNodeContents(ed);
						range.collapse(false);
						var sel = window.getSelection();
						sel.removeAllRanges();
						sel.addRange(range);
						document.execCommand("insertText", false, text);
					}
				} catch (e) {}
				setPlaceholder("");
			}
			async function loadCfg() {
				var now = Date.now();
				if (cfgRef.current && now - cfgTimeRef.current < 5000) return cfgRef.current;
				try {
					var r = await fetch("/dshyes/api/asr-settings");
					var cfg = await r.json();
					cfgRef.current = cfg;
					cfgTimeRef.current = now;
					return cfg;
				} catch (e) { return cfgRef.current; }
			}
			async function startRec() {
				var cfg = await loadCfg();
				if (!cfg || !cfg.url || !cfg.model) {
					setStatus("error"); setMessage("未配置模型");
					return;
				}
				try {
					var stream = await navigator.mediaDevices.getUserMedia({ audio: true });
					streamRef.current = stream;
					var mime = dshyesPickMime();
					var rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
					var chunks = [];
					rec.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
					rec.onstop = async function () {
						var blob = new Blob(chunks, { type: mime || "audio/webm" });
						stream.getTracks().forEach(function (t) { t.stop(); });
						streamRef.current = null;
						await transcribe(blob, cfg);
					};
					rec.start();
					recRef.current = rec;
					setStatus("recording");
					setPlaceholder("语音识别中...");
				} catch (e) {
					setStatus("error");
					setMessage("无法访问麦克风: " + (e && e.message || e));
				}
			}
			function stopRec() {
				setStatus("processing");
				if (recRef.current) { try { recRef.current.stop(); } catch (e) {} }
			}
			async function transcribe(blob, cfg) {
				try {
					var b64 = await dshyesBlobToB64(blob);
					var r = await fetch("/dshyes/api/asr", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ audio: b64, url: cfg.url, model: cfg.model, language: cfg.language })
					});
					var data = await r.json();
					if (data && data.text) {
						insertText(data.text);
						setStatus("idle"); setMessage("");
					} else {
						setStatus("error"); setMessage("识别失败");
					}
				} catch (e) {
					setStatus("error");
					setMessage("识别错误: " + (e && e.message || e));
				}
			}
			function handleClick() {
				if (status === "recording") stopRec();
				else if (status === "idle" || status === "error") startRec();
			}
			// Auto-reset error state after 3s
			React.useEffect(function () {
				if (status !== "error") return;
				var t = setTimeout(function () { setStatus("idle"); setMessage(""); }, 3000);
				return function () { clearTimeout(t); };
			}, [status]);
			React.useEffect(function () {
				return function () {
					if (streamRef.current) streamRef.current.getTracks().forEach(function (t) { t.stop(); });
				};
			}, []);

			var isRec = status === "recording";
			var bg = isRec ? "rgba(255,77,79,0.40)" : status === "processing" ? "rgba(255,170,0,0.40)" : "rgba(127,127,127,0.24)";
			var hoverBg = isRec ? "rgba(255,77,79,0.55)" : status === "processing" ? "rgba(255,170,0,0.55)" : "rgba(127,127,127,0.38)";
			var pill = (status === "recording" || status === "processing" || status === "error")
				? React.createElement("div", {
						style: {
							position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)",
							zIndex: 99999, padding: "6px 14px", borderRadius: 999,
							background: status === "error" ? "rgba(255,77,79,0.92)" : "rgba(0,0,0,0.72)",
							color: "#fff", fontSize: 13, whiteSpace: "nowrap"
						}
					}, status === "recording" ? "录音中，再点结束" : status === "processing" ? "识别中..." : message)
				: null;
			return React.createElement(React.Fragment, null,
				React.createElement("button", {
					type: "button",
					className: "dsrw-micBtn",
					"aria-label": "语音输入",
					onClick: handleClick,
					onMouseEnter: function () { setHovered(true); },
					onMouseLeave: function () { setHovered(false); },
					disabled: status === "processing",
					style: {
						width: 34, height: 34, borderRadius: "50%",
						border: "none",
						cursor: status === "processing" ? "default" : "pointer",
						background: hovered ? hoverBg : bg,
						display: "flex", alignItems: "center", justifyContent: "center",
						padding: 0, flexShrink: 0,
						transform: "translateY(-2px)",
						cornerStartStartShape: "superellipse(1)",
						cornerStartEndShape: "superellipse(1)",
						cornerEndStartShape: "superellipse(1)",
						cornerEndEndShape: "superellipse(1)"
					}
				}, isRec
					? React.createElement("svg", {
							width: 14, height: 14, viewBox: "0 0 24 24",
							fill: "#fff", stroke: "none"
						}, [
							React.createElement("rect", { key: "stop", x: 4, y: 4, width: 16, height: 16, rx: 3, ry: 3 })
						])
					: React.createElement("svg", {
							width: 18, height: 18, viewBox: "0 0 24 24",
							fill: "none", stroke: "#fff", strokeWidth: 2, strokeLinecap: "round"
						}, [
							React.createElement("path", { key: "a", d: "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" }),
							React.createElement("path", { key: "b", d: "M19 10v2a7 7 0 0 1-14 0v-2" }),
							React.createElement("line", { key: "c", x1: 12, y1: 19, x2: 12, y2: 23 })
						])),
				pill
			);
		}
		// ── dshyes pinch-guard: disable two-finger pinch-zoom on touch devices ──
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
		function initModelEditor() {
			var MK = "dshyes-enh";
			var configLoaded = false;
			var configMaxImages = 0;

			function $$(sel, root) {
				return Array.prototype.slice.call((root || document).querySelectorAll(sel));
			}

			function findImageCheckbox() {
				var labels = $$("label");
				for (var i = 0; i < labels.length; i++) {
					if (labels[i].textContent.trim() === "图片") {
						var cb = labels[i].querySelector("input[type='checkbox']");
						if (cb) return cb;
						var sib = labels[i].previousElementSibling;
						if (sib && sib.tagName === "INPUT" && sib.type === "checkbox") return sib;
					}
				}
				var cbs = $$("input[type='checkbox']");
				for (var j = 0; j < cbs.length; j++) {
					var lab = cbs[j].closest("label");
					if (lab && lab.textContent.trim() === "图片") return cbs[j];
				}
				return null;
			}

			function injectImageCount() {
				var imgCb = findImageCheckbox();
				if (!imgCb) return;
				var existing = document.querySelector("." + MK + "_imgCnt");
				if (existing) {
					var imgLabel = imgCb.closest("label");
					var nearCb = imgLabel && imgLabel.parentElement &&
						imgLabel.parentElement.contains(existing);
					if (nearCb) {
						var inp = existing.querySelector("." + MK + "_imgCntIn");
						if (inp) {
							existing.style.display = imgCb.checked ? "inline-flex" : "none";
							return;
						}
					}
					existing.remove();
				}
				var wrapper = document.createElement("div");
				wrapper.className = MK + "_imgCnt";
				wrapper.style.cssText =
					"display:inline-flex;align-items:center;gap:4px;margin-left:6px;vertical-align:middle;" +
					"pointer-events:auto;position:relative;z-index:10;";
				var span = document.createElement("span");
				span.textContent = "数量";
				span.style.cssText = "font-size:12px;color:#999;white-space:nowrap;";
				var input = document.createElement("input");
				input.type = "number";
				input.min = "1";
				input.step = "1";
				input.value = "50";
				input.className = MK + "_imgCntIn";
				input.style.cssText =
					"width:56px;padding:6px 6px;border:1px solid #ddd;border-radius:6px;font-size:16px;text-align:center;" +
					"pointer-events:auto;opacity:1;";
				wrapper.appendChild(span);
				wrapper.appendChild(input);
				var imgLabel = imgCb.closest("label");
				if (imgLabel && imgLabel.parentElement) {
					imgLabel.parentElement.insertBefore(wrapper, imgLabel.nextSibling);
				} else {
					imgCb.parentElement.appendChild(wrapper);
				}
				function sync() {
					wrapper.style.display = imgCb.checked ? "inline-flex" : "none";
				}
				imgCb.addEventListener("change", sync);
				sync();
			}

			function saveMaxImages(val) {
				fetch("/dshyes/api/settings/llm-pi-ai")
					.then(function (r) { return r.json(); })
					.then(function (d) {
						if (!d || !d.ok || !d.providers) return;
						var k = Object.keys(d.providers);
						if (k.length === 0) return;
						return new Promise(function (resolve) { setTimeout(resolve, 800); }).then(function () {
							return fetch("/dshyes/api/settings/llm-pi-ai", {
								method: "PUT",
								headers: { "Content-Type": "application/json" },
								body: JSON.stringify({ route: k[0], profile: { maxRequestImages: val } }),
							});
						});
					})
					.then(function (r) {
						if (r && r.ok) configMaxImages = val;
					})
					.catch(function (e) {
						console.warn("[dshyes] save maxRequestImages failed:", e);
					});
			}

			function probeInfo(baseURL) {
				return fetch("/dshyes/api/probe-model?url=" + encodeURIComponent(baseURL))
					.then(function (r) { return r.json(); })
					.then(function (d) { return (d && d.ok) ? d.info : null; })
					.catch(function () { return null; });
			}

			function getBaseURL() {
				return fetch("/dshyes/api/settings/llm-pi-ai")
					.then(function (r) { return r.json(); })
					.then(function (d) {
						if (d && d.providers) {
							var k = Object.keys(d.providers);
							if (k.length > 0) {
								var p = d.providers[k[0]];
								return { baseURL: p.baseURL || "", maxImages: p.maxRequestImages || 50 };
							}
						}
						return { baseURL: "", maxImages: 50 };
					})
					.catch(function () { return { baseURL: "", maxImages: 50 }; });
			}

			function applyProbe(container, info, maxImages) {
				var msgs = [];
				var imgCb = findImageCheckbox();
				if (imgCb) {
					var hasImg = !!info.has_image_understanding;
					if (imgCb.checked !== hasImg) {
						imgCb.checked = hasImg;
						imgCb.dispatchEvent(new Event("change", { bubbles: true }));
					}
					msgs.push("图片 " + (hasImg ? "✓" : "✗"));
				}
				var imgInput = document.querySelector("." + MK + "_imgCntIn");
				if (imgInput && hasImg && maxImages) {
					imgInput.value = String(maxImages);
					msgs.push("数量: " + maxImages);
				}
				var labels = $$("label, [class*='label']", container);
				for (var i = 0; i < labels.length; i++) {
					if (labels[i].textContent.indexOf("推理等级") !== -1) {
						var row = labels[i].parentElement;
						var toggle = row && row.querySelector("[role='switch'], input[type='checkbox'], button[class*='switch'], button[class*='toggle']");
						if (toggle) {
							var isOn = toggle.checked !== undefined ? toggle.checked :
								toggle.getAttribute("aria-checked") === "true";
							if (!isOn) {
								if (toggle.type === "checkbox") { toggle.checked = true; }
								else { toggle.click(); }
								toggle.dispatchEvent(new Event("change", { bubbles: true }));
							}
							msgs.push("推理 ✓");
						}
						break;
					}
				}
				return msgs;
			}

			function toast(msg) {
				var t = document.createElement("div");
				t.textContent = msg;
				t.style.cssText =
					"position:fixed;bottom:24px;left:50%;transform:translateX(-50%);" +
					"padding:10px 20px;border-radius:8px;background:#333;color:#fff;" +
					"font-size:14px;z-index:99999;box-shadow:0 4px 12px rgba(0,0,0,0.15);";
				document.body.appendChild(t);
				setTimeout(function () { t.remove(); }, 3000);
			}

			var patched = false;
			function patchFetchBtn() {
				if (patched) return;
				var btns = $$("button, [role='button']");
				for (var i = 0; i < btns.length; i++) {
					if (btns[i].textContent.trim().indexOf("获取可用模型") !== -1) {
						patched = true;
						btns[i].addEventListener("click", function () {
							setTimeout(function () {
								getBaseURL().then(function (cfg) {
									if (!cfg.baseURL) return;
									probeInfo(cfg.baseURL).then(function (info) {
										if (!info) return;
										var c = document.querySelector('[class*="ModelCard"], [class*="modelCard"], [class*="card"]');
										var msgs = applyProbe(c || document.body, info, cfg.maxImages);
										injectImageCount();
										var inp = document.querySelector("." + MK + "_imgCntIn");
										if (inp && cfg.maxImages) inp.value = String(cfg.maxImages);
										if (msgs.length) toast("已自动填充: " + msgs.join(", "));
									});
								});
							}, 600);
						}, true);
						return;
					}
				}
			}

			var timer = null;
			function tick() {
				var visible = false;
				var labels = $$("label, [class*='label']");
				for (var i = 0; i < labels.length; i++) {
					if (labels[i].textContent.indexOf("上下文窗口") !== -1) { visible = true; break; }
				}
				if (visible) {
					injectImageCount();
					var inp = document.querySelector("." + MK + "_imgCntIn");
					if (inp && !inp.dataset.filled && configLoaded && configMaxImages) {
						inp.value = String(configMaxImages);
						inp.dataset.filled = "1";
					}
				}
				patchFetchBtn();
			}

			function init() {
				fetch("/dshyes/api/settings/llm-pi-ai")
					.then(function (r) { return r.json(); })
					.then(function (d) {
						if (d && d.ok && d.providers) {
							var k = Object.keys(d.providers);
							if (k.length > 0) {
								configMaxImages = d.providers[k[0]].maxRequestImages || 0;
							}
						}
						configLoaded = true;
						var inp = document.querySelector("." + MK + "_imgCntIn");
						if (inp && configMaxImages) {
							inp.value = String(configMaxImages);
							inp.dataset.filled = "1";
						}
					})
					.catch(function () {
						configLoaded = true;
					});

				var observer = new MutationObserver(function () {
					if (timer) return;
					timer = setTimeout(function () { timer = null; tick(); }, 300);
				});
				observer.observe(document.body, { childList: true, subtree: true });

				document.addEventListener("click", function (e) {
					var target = e.target;
					if (!target) return;
					var btn = target;
					while (btn && btn !== document.body) {
						if (btn.tagName === "BUTTON") break;
						btn = btn.parentElement;
					}
					if (!btn || btn === document.body) return;
					var txt = (btn.textContent || "").trim();
					if (txt !== "保存" && txt !== "Save" && txt !== "Apply") return;
					var inp = document.querySelector("." + MK + "_imgCntIn");
					if (!inp) return;
					var val = parseInt(inp.value, 10);
					if (!val || val < 1) return;
					saveMaxImages(val);
				}, true);

				tick();
			}

			if (document.readyState === "loading") {
				document.addEventListener("DOMContentLoaded", init);
			} else {
				init();
			}
		}

		// ── dshyes mobile effects (adapted from dsh-web-mobile) ──

		// 1. Composer keyboard lift (iOS visualViewport)
		function initComposerKeyboardLift() {
			var ua = navigator.userAgent;
			var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
			if (!isIOS || !window.visualViewport) return;
			var cleanup = null;
			function findComposer() {
				return document.querySelector('[data-slot="conversation-input"]')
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

		// ===== Home Assistant feature (smarthome) =====
		// Browser half: renders the home-dashboard card into the conversation
		// when `ha_dashboard` runs. Loaded by the Web Client's module loader.
		// Ported from dsh-smarthome (MIT); duplicated literal between host and
		// client so neither side needs a runtime import of the other.
		const HA_DASHBOARD_KIND = "smarthome-dashboard";

		const HA_COLORS = {
			bg: "#12151a",
			card: "#16191e",
			border: "#262b33",
			text: "#e6e9ee",
			muted: "#8b93a1",
			on: "#6ee7b7",
			off: "#4a5160",
			accent: "#4d7cfe",
			warn: "#fbbf24",
			danger: "#f87171",
		};

		function haIconFor(entityId) {
			const domain = entityId.split(".")[0];
			if (domain === "light") return "💡";
			if (domain === "switch") return "🔌";
			if (domain === "climate") return "❄️";
			if (domain === "media_player") return "📺";
			if (domain === "binary_sensor") return entityId.includes("door") ? "🚪" : "📡";
			if (domain === "cover") return "🪟";
			if (domain === "fan") return "🌀";
			if (domain === "vacuum") return "🧹";
			if (domain === "lock") return "🔒";
			if (domain === "camera") return "📷";
			if (domain === "sensor") {
				if (entityId.includes("temp")) return "🌡️";
				if (entityId.includes("humid")) return "💧";
				if (entityId.includes("power") || entityId.includes("energy") || entityId.includes("watt")) return "⚡";
				return "📊";
			}
			return "🏠";
		}

		function haStateColor(state) {
			if (state === "on" || state === "home" || state === "detected") return HA_COLORS.on;
			if (state === "off" || state === "away" || state === "not_detected") return HA_COLORS.off;
			if (state === "unavailable" || state === "unknown") return HA_COLORS.danger;
			return HA_COLORS.accent;
		}

		function haShortTime(iso) {
			const d = new Date(iso);
			if (isNaN(d.getTime())) return "";
			return d.toLocaleTimeString("zh-CN", { hour12: false });
		}

		const HA_DOMAIN_TITLES = [
			["light.", "💡 灯光"],
			["switch.", "🔌 开关"],
			["sensor.", "📊 传感器"],
			["climate.", "❄️ 空调"],
			["media_player.", "📺 影音"],
			["binary_sensor.", "🚪 门窗"],
			["cover.", "🪟 窗帘"],
			["fan.", "🌀 风扇"],
			["vacuum.", "🧹 清洁"],
			["lock.", "🔒 门锁"],
		];

		function haGroupEntities(entities) {
			const groups = HA_DOMAIN_TITLES.map(([prefix, title]) => ({
				title,
				items: entities.filter((e) => e.entity_id.startsWith(prefix)),
			}));
			const others = entities.filter((e) => !HA_DOMAIN_TITLES.some(([prefix]) => e.entity_id.startsWith(prefix)));
			if (others.length > 0) groups.push({ title: "🏠 其他", items: others });
			return groups.filter((g) => g.items.length > 0);
		}

		function haEntityRow({ entity }) {
			const value = entity.state === "on" || entity.state === "off"
				? entity.state
				: `${entity.state}${entity.unit ? ` ${entity.unit}` : ""}`;
			return (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex", alignItems: "center", gap: 8,
					padding: "6px 10px", borderRadius: 8, background: HA_COLORS.card,
					border: `1px solid ${HA_COLORS.border}`,
				},
				children: [
					(0, react_jsx_runtime.jsx)("span", { style: { fontSize: 15 }, children: haIconFor(entity.entity_id) }),
					(0, react_jsx_runtime.jsx)("span", {
						style: { flex: 1, color: HA_COLORS.text, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
						children: entity.friendly_name || entity.entity_id,
					}),
					(0, react_jsx_runtime.jsxs)("span", { style: { display: "inline-flex", alignItems: "center", gap: 6 },
						children: [
							(0, react_jsx_runtime.jsx)("span", { style: { fontSize: 12, color: haStateColor(entity.state), fontWeight: 600 }, children: value }),
							(0, react_jsx_runtime.jsx)("span", { style: { width: 7, height: 7, borderRadius: "50%", background: haStateColor(entity.state) } }),
						],
					}),
				],
			});
		}

		function haDashboardView(props) {
			// The conversation.chat.node slot may pass either { node } or the view
			// node directly — handle both, never throw past the error boundary.
			try { console.log("[ha-dashboard] view called", JSON.stringify(props && props.node ? {kind: props.node.kind, hasData: !!props.node.data, dataKeys: props.node.data ? Object.keys(props.node.data) : null} : props)); } catch (e) {}
			const viewNode = props?.node ?? props;
			const snapshot = viewNode?.data?.snapshot ?? {};
			try { console.log("[ha-dashboard] snapshot:", JSON.stringify({entities: (snapshot.entities || []).length, scenes: (snapshot.scenes || []).length, events: (snapshot.events || []).length, generatedAt: snapshot.generatedAt, kind: snapshot.kind, keys: Object.keys(snapshot)})); } catch (e) {}
			try { console.log("[ha-dashboard] entering JSX build, keys:", JSON.stringify(Object.keys(snapshot)), "entities:", (snapshot.entities || []).length); } catch (e) {}
			const groups = haGroupEntities(snapshot.entities ?? []);
			const onCount = (snapshot.entities ?? []).filter((e) => e.state === "on").length;
			const recentEvents = (snapshot.events ?? []).slice(-5).reverse();
			try { console.log("[ha-dashboard] groups=", groups.length, "group0=", groups[0] ? groups[0].title + ":" + groups[0].items.length : "null", "onCount=", onCount, "recent=", recentEvents.length); } catch (e) {}
			const sceneElements = (snapshot.scenes ?? []).map((scene) =>
				(0, react_jsx_runtime.jsx)("span", {
					key: scene.entity_id,
					style: {
						fontSize: 12, color: HA_COLORS.text, background: HA_COLORS.card,
						border: `1px solid ${HA_COLORS.border}`, borderRadius: 99, padding: "3px 10px",
					},
					children: `🎬 ${scene.friendly_name}`,
				}),
			);
			const headerEl = (0, react_jsx_runtime.jsxs)("div", {
				style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 },
				children: [
					(0, react_jsx_runtime.jsx)("span", { style: { fontSize: 16 }, children: "🏠" }),
					(0, react_jsx_runtime.jsx)("span", { style: { color: HA_COLORS.text, fontWeight: 700, fontSize: 14, flex: 1 }, children: "家庭仪表盘" }),
					(0, react_jsx_runtime.jsx)("span", { style: { color: HA_COLORS.muted, fontSize: 11 }, children: `${(snapshot.entities ?? []).length} 个设备 · ${onCount} 在线 · ${haShortTime(snapshot.generatedAt)}` }),
				],
			});
			const groupElements = groups.map((group) =>
				(0, react_jsx_runtime.jsxs)("div", {
					key: group.title,
					style: { marginBottom: 8 },
					children: [
						(0, react_jsx_runtime.jsx)("div", { style: { color: HA_COLORS.muted, fontSize: 11, marginBottom: 4 }, children: group.title }),
						(0, react_jsx_runtime.jsxs)("div", {
							style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 },
							children: group.items.map((entity) => (0, react_jsx_runtime.jsx)(haEntityRow, { key: entity.entity_id, entity })),
						}),
					],
				}),
			);
			const eventElements = recentEvents.map((event, i) =>
				(0, react_jsx_runtime.jsxs)("div", {
					key: i,
					style: { color: HA_COLORS.muted, fontSize: 12, display: "flex", gap: 6 },
					children: [
						(0, react_jsx_runtime.jsx)("span", { children: haIconFor(event.entity_id) }),
						(0, react_jsx_runtime.jsxs)("span", { style: { flex: 1 },
							children: [
								`${event.entity_id}: ${event.old_state ?? "—"} → `,
								(0, react_jsx_runtime.jsx)("span", { style: { color: haStateColor(event.state) }, children: event.state }),
							],
						}),
						(0, react_jsx_runtime.jsx)("span", { children: haShortTime(event.last_changed) }),
					],
				}),
			);
			const result = (0, react_jsx_runtime.jsxs)("div", {
				style: {
					background: HA_COLORS.bg, border: `1px solid ${HA_COLORS.border}`, borderRadius: 12,
					padding: "12px 14px", maxWidth: 560, fontFamily: "system-ui, -apple-system, \"PingFang SC\", sans-serif",
				},
				children: [
					headerEl,
					...((snapshot.scenes ?? []).length > 0 ? [
						(0, react_jsx_runtime.jsxs)("div", {
							key: "scenes",
							style: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 },
							children: sceneElements,
						}),
					] : []),
					...groupElements,
					...(recentEvents.length > 0 ? [
						(0, react_jsx_runtime.jsxs)("div", {
							key: "events",
							style: { marginTop: 8, paddingTop: 8, borderTop: `1px solid ${HA_COLORS.border}` },
							children: [
								(0, react_jsx_runtime.jsx)("div", { style: { color: HA_COLORS.muted, fontSize: 11, marginBottom: 4 }, children: "🕐 最近变化" }),
								...eventElements,
							],
						}),
					] : []),
				],
			});
			try { console.log("[ha-dashboard] JSX returned, type:", result && typeof result, "typeClass:", result ? String(result.type || "undefined") : "null"); } catch (e) {}
			return result;
		}

		function haLocationOf(context) {
			return (context.start && context.start.location) || (context.matches && context.matches[0] && context.matches[0].location) || { kind: "unresolved" };
		}

		function haIsDashboardMeta(meta) {
			return typeof meta === "object" && meta !== null && meta.kind === HA_DASHBOARD_KIND;
		}

		// One dashboard call = one checkpoint event: ha_dashboard returns the WHOLE
		// snapshot in tool/result meta, so each event carries complete fallback state.
		const haDashboardDefinition = {
			kind: "smarthome-dashboard",
			target: "chat",
			match: (event) => {
				if (event.type !== "tool/result") return null;
				if (!haIsDashboardMeta(event.data.meta)) return null;
				const block = event.data.message.content[0];
				const callId = block !== undefined && block.type === "tool-result"
					? String(block.toolCallId)
					: String(event.seq);
				return { id: callId, role: "start", event };
			},
			start: (_context, match) => {
				if (match.event.type !== "tool/result" || !haIsDashboardMeta(match.event.data.meta)) {
					throw new Error("smarthome-dashboard requires a tool/result carrying dashboard meta");
				}
				return {
					turn: match.event.data.turn,
					step: match.event.data.step,
					snapshot: match.event.data.meta,
				};
			},
			update: (context) => context.state,
			publication: () => "immediate",
			buildViewNode: (context) => {
				if (context.state === undefined) return null;
				return {
					key: context.key,
					kind: "smarthome-dashboard",
					id: context.id,
					target: "chat",
					anchorSeq: (context.start && context.start.event && context.start.event.seq) ?? (context.matches && context.matches[0] && context.matches[0].event && context.matches[0].event.seq) ?? 0,
					location: haLocationOf(context),
					visibility: "visible",
					data: { snapshot: context.state.snapshot },
				};
			},
		};

		function initHaDashboard(ctx) {
			try { console.log("[ha-dashboard] init called; uiConversation=", !!ctx?.uiConversation, "events=", !!ctx?.uiConversation?.events, "register=", typeof ctx?.uiConversation?.events?.register, "slots=", !!ctx?.slots, "inject=", typeof ctx?.slots?.inject); } catch (e) {}
			const uiConversation = ctx.uiConversation;
			if (uiConversation && uiConversation.events && typeof uiConversation.events.register === "function") {
				uiConversation.events.register(haDashboardDefinition);
				try { console.log("[ha-dashboard] events.register OK"); } catch (e) {}
			} else {
				try { console.log("[ha-dashboard] events.register SKIPPED — uiConversation or events missing"); } catch (e) {}
			}
			ctx.slots.inject("conversation.chat.node", () => ctx.slots.register({
				name: "conversation.chat.node",
				key: "smarthome-dashboard",
			}, haDashboardView));
		}
		// ===== dshyes map tools — client half =====================================
		// Ported from dsh-map-tools v0.7.4 (client/client.js, hand-written lazy-CJS
		// bundle, no build step beyond concatenation). Source of truth for the
		// ported code:
		//   /home/wjw/.dsh/profiles/web/node_modules/dsh-map-tools/client/client.js
		// Adaptations (deliberate, everything else is byte-faithful):
		//   · config fetches go through the exact Connection Fetch route
		//     /api/dshyes.map.config (reachable from local AND remote entries)
		//     instead of the bundle's `request()` helper (→ /dshyes/api/map/config,
		//     webServer prefix table = local listener only, 401 on remote);
		//     the server summary uses dshyes flat keys
		//     (mapProvider / hasMapAmapKey / mapTimeoutMs / configPath).
		//   · the bundle/legacy settings-card seats (registerCard/registerOne) are
		//     dropped — dshyes registers its own `settings.section` instead.
		//   · the "打开配置文件" button is dropped (no ?open=true route in dshyes;
		//     the config file is the shared dshyes-general.json).
		//   · credit line names dshyes / github.com/wjwalpha/DshYes.
		//   · turn-tail registration id is 'dshyes-turn-routes' so it cannot
		//     collide with the old plugin's id while both bundles are loaded.
		//   · static-map image URL points at /api/dshyes.map.staticmap (exact
		//     Connection Fetch route: reachable from local AND remote entries).
		// Everything lives inside one IIFE so the bundle's shared factory scope
		// keeps zero new top-level names; only `__maptools` is exported to apply.
		var __maptools = (function () {
			// ---- settings card (dshyes conventions: request() + dict strings) ----
			var MAP_TIMEOUT_MIN_MS = 100
			var MAP_TIMEOUT_MAX_MS = 600000
			var MAP_DEFAULT_TIMEOUT_MS = 15000
			var AMAP_CONSOLE_URL = 'https://console.amap.com/dev/key/app'
			var DSHYES_REPO_URL = 'https://github.com/wjwalpha/DshYes'
			var MAP_BUNDLE = 'dshyes'
			/** Strict integer parse in range; returns null for anything else.
			 *  Same contract as the original: no silent coercion of bad input. */
			function parseTimeout(text) {
				if (!/^\d+$/.test(String(text))) return null
				var n = Number(text)
				return n >= MAP_TIMEOUT_MIN_MS && n <= MAP_TIMEOUT_MAX_MS ? n : null
			}
			/** Normalize the host summary into the shape the draft works with. */
			function effectiveConfig(summary) {
				return {
					provider: summary && summary.mapProvider === 'osm' ? 'osm' : 'amap',
					hasAmapKey: !!(summary && summary.hasMapAmapKey),
					timeoutMs: summary && typeof summary.mapTimeoutMs === 'number' && isFinite(summary.mapTimeoutMs)
						? summary.mapTimeoutMs
						: MAP_DEFAULT_TIMEOUT_MS,
					configPath: summary && typeof summary.configPath === 'string' ? summary.configPath : '',
				}
			}
			/** Seed a draft from the summary. The key input always starts blank. */
			function draftFrom(summary) {
				var config = effectiveConfig(summary)
				return { provider: config.provider, amapKey: '', timeoutMs: String(config.timeoutMs) }
			}
			/** A draft is saveable when the provider is known and the timeout parses. */
			function draftValid(draft) {
				return !!draft && (draft.provider === 'amap' || draft.provider === 'osm') && parseTimeout(draft.timeoutMs) !== null
			}
			/** Only the fields that actually changed ride the save request. */
			function configPatch(draft, summary) {
				var config = effectiveConfig(summary)
				var patch = {}
				if (!draft) return patch
				if (draft.provider !== config.provider) patch.provider = draft.provider
				if (typeof draft.amapKey === 'string' && draft.amapKey !== '') patch.amapKey = draft.amapKey
				var timeout = parseTimeout(draft.timeoutMs)
				if (timeout !== null && timeout !== config.timeoutMs) patch.timeoutMs = timeout
				return patch
			}
			function isDirty(draft, summary) {
				return Object.keys(configPatch(draft, summary)).length > 0
			}
			/** One-line status for the summary (null while loading). */
			function statusLine(summary, t) {
				if (!summary) return t('mapStatusLoading')
				var config = effectiveConfig(summary)
				if (config.provider === 'osm') return t('mapStatusOsm')
				return config.hasAmapKey ? t('mapStatusAmapKey') : t('mapStatusAmapNoKey')
			}
			/** Hide characters without a password field, so password managers
			 *  do not offer to store the key. `type="password"` is the fallback
			 *  where `text-security` is unsupported; `autoComplete:'off'` applies
			 *  either way. Returns the extra style, or null when the standard
			 *  password type must be used. */
			function maskStyle() {
				if (typeof CSS !== 'undefined' && 'textSecurity' in document.documentElement.style) {
					return { textSecurity: 'disc', WebkitTextSecurity: 'disc' }
				}
				return null
			}
			/** A thrown value as note text. */
			function describe(error) {
				var message = error !== null && error !== undefined && error.message !== undefined ? error.message : error
				return String(message)
			}
			/** 设置卡数据通道：exact Connection Fetch 路由（/api/dshyes.map.config），
			 *  本地与远程访问入口都经共享 Fetch handler 分发。旧 request() 走
			 *  /dshyes/api 前缀表（只挂本地监听器），远程入口 401 → 「无法读取地图配置」。 */
			function mapRequest(init) {
				return fetch('/api/dshyes.map.config', {
					cache: 'no-store',
					credentials: 'same-origin',
					...init,
				}).then(async function (response) {
					var body = await response.json().catch(function () { return null })
					if (!response.ok) {
						var err = body !== null && typeof body === 'object' && 'error' in body ? body.error : null
						throw new Error(typeof err === 'string' && err.length > 0 ? err : 'HTTP ' + response.status)
					}
					return body
				})
			}
			var mapApi = {
				mapLoad: async function () { return await mapRequest(); },
				mapSave: async function (patch) {
					return await mapRequest({
						method: 'POST',
						headers: { 'content-type': 'application/json' },
						body: JSON.stringify(patch),
					});
				},
			};
			/** The settings section (dshyes look: SettingsTab module classes + dict). */
			function MapSection(props) {
				var t = props.t
				var h = react.createElement
				var stateHook = react.useState({ status: 'loading', config: null, draft: null })
				var state = stateHook[0]
				var setState = stateHook[1]
				var noticeHook = react.useState(void 0)
				var notice = noticeHook[0]
				var setNotice = noticeHook[1]
				var savingHook = react.useState(false)
				var saving = savingHook[0]
				var setSaving = savingHook[1]
				react.useEffect(function () {
					var alive = true
					mapApi.mapLoad().then(function (summary) {
						if (alive) setState({ status: 'ready', config: summary, draft: draftFrom(summary) })
					}).catch(function (error) {
						if (!alive) return
						setState({ status: 'unavailable', config: null, draft: null })
						setNotice({ kind: 'error', text: t('mapLoadFailed', { error: describe(error) }) })
					})
					return function () { alive = false }
				}, [])
				async function save() {
					if (state.config === null || !draftValid(state.draft) || saving) return
					var patch = configPatch(state.draft, state.config)
					if (Object.keys(patch).length === 0) {
						// Nothing changed: saving stays idempotent instead of writing again.
						setNotice({ kind: 'ok', text: t('mapNoChanges') })
						return
					}
					setSaving(true)
					setNotice(void 0)
					try {
						// The host is the only authority on whether a write landed, so the
						// form re-seeds from its answer instead of promoting the draft; the
						// key input returns to blank because the key now lives in the file.
						var accepted = await mapApi.mapSave(patch)
						var merged = Object.assign({}, state.config, accepted)
						setState({ status: 'ready', config: merged, draft: draftFrom(merged) })
						setNotice({ kind: 'ok', text: t('mapSaved') })
					} catch (error) {
						// Keep every staged edit: a failed save is fixed in place.
						setNotice({ kind: 'error', text: t('mapSaveFailed', { error: describe(error) }) })
					} finally {
						setSaving(false)
					}
				}
				var ready = state.status === 'ready'
				var config = state.config
				var draft = state.draft
				var invalid = !draftValid(draft)
				// 无改动可存、有非法值不可存、正在存不可重复提交——按钮状态就是这三条。
				var blocked = !mapIsDirtySafe(draft, config) || invalid || saving
				var configEff = config ? effectiveConfig(config) : null
				var statusColor = configEff && configEff.provider === 'amap' && configEff.hasAmapKey
					? 'var(--dsw-alias-state-success-primary, #2e9e5b)'
					: 'var(--dsw-alias-label-secondary, GrayText)'
				var mask = maskStyle()
				var timeoutHint = invalid ? t('mapTimeoutHintInvalid') : t('mapTimeoutHint')
				var baseId = 'dshyes-map'
				function mergeDraft(next) {
					setState(Object.assign({}, state, { draft: Object.assign({}, state.draft, next) }))
				}
				if (state.status === 'unavailable') {
					return h('div', { className: SettingsTab_module_css_default.section },
						h('div', { className: SettingsTab_module_css_default.header },
							h('h3', { className: SettingsTab_module_css_default.title }, t('mapTitle')),
							h('p', { className: SettingsTab_module_css_default.subtitle }, t('mapSubtitle'))),
						h('p', { className: SettingsTab_module_css_default.noticeError, role: 'alert' }, t('mapUnavailable')),
						h('p', { className: SettingsTab_module_css_default.hint }, t('mapUnavailableHint')))
				}
				return h('div', { className: SettingsTab_module_css_default.section },
					h('div', { className: SettingsTab_module_css_default.header },
						h('h3', { className: SettingsTab_module_css_default.title }, t('mapTitle')),
						h('p', { className: SettingsTab_module_css_default.subtitle }, t('mapSubtitle'))),
					h('div', { className: SettingsTab_module_css_default.card },
						h('div', { style: { display: 'flex', alignItems: 'baseline', gap: '8px', fontSize: '13px', lineHeight: '18px' } },
							h('span', { style: { flex: 'none', minWidth: '56px', color: 'var(--dsw-alias-label-secondary, GrayText)' } }, t('mapStatusLabel')),
							h('span', { style: { minWidth: 0, color: statusColor, fontWeight: 500 } }, statusLine(config, t))),
						h('div', { className: SettingsTab_module_css_default.field },
							h('label', { className: SettingsTab_module_css_default.label, htmlFor: baseId + '-provider' }, t('mapProvider')),
							h('select', {
								id: baseId + '-provider',
								className: SettingsTab_module_css_default.input,
								value: draft ? draft.provider : 'amap',
								disabled: !ready || saving,
								onChange: function (event) { mergeDraft({ provider: event.target.value }) },
							}, [
								h('option', { key: 'amap', value: 'amap' }, t('mapProviderAmap')),
								h('option', { key: 'osm', value: 'osm' }, t('mapProviderOsm')),
							]),
							h('p', { className: SettingsTab_module_css_default.hint }, t('mapProviderHint'))),
						h('div', { className: SettingsTab_module_css_default.field },
							h('label', { className: SettingsTab_module_css_default.label, htmlFor: baseId + '-key' }, t('mapKeyLabel')),
							// 还没有 key 的人必须一眼看到"去哪拿"：一句引导 + 独立成行的链接。
							configEff && !configEff.hasAmapKey ? h('p', { className: SettingsTab_module_css_default.hint }, t('mapKeyNeeded')) : null,
							h('p', { className: SettingsTab_module_css_default.hint },
								h('a', {
									href: AMAP_CONSOLE_URL, target: '_blank', rel: 'noreferrer',
									style: { color: 'var(--dsw-alias-link, #4f8cff)', textDecoration: 'none' },
								}, configEff && configEff.hasAmapKey ? t('mapKeyLinkChange') : t('mapKeyLink'))),
							h('input', {
								id: baseId + '-key',
								type: mask === null ? 'password' : 'text',
								autoComplete: 'off',
								className: SettingsTab_module_css_default.input,
								style: mask === null ? void 0 : mask,
								value: draft ? draft.amapKey : '',
								placeholder: configEff && configEff.hasAmapKey ? t('mapKeyPlaceholderSet') : t('mapKeyPlaceholderNew'),
								disabled: !ready || saving,
								onChange: function (event) { mergeDraft({ amapKey: event.target.value }) },
							}),
							h('p', { className: SettingsTab_module_css_default.hint }, t('mapKeyHint'))),
						h('div', { className: SettingsTab_module_css_default.field },
							h('label', { className: SettingsTab_module_css_default.label, htmlFor: baseId + '-timeout' }, t('mapTimeoutLabel')),
							h('input', {
								id: baseId + '-timeout',
								inputMode: 'numeric',
								className: SettingsTab_module_css_default.input,
								style: invalid ? { borderColor: 'var(--dsw-alias-state-error-primary, #d9534f)' } : void 0,
								'aria-invalid': invalid ? 'true' : 'false',
								value: draft ? draft.timeoutMs : '',
								disabled: !ready || saving,
								onChange: function (event) { mergeDraft({ timeoutMs: event.target.value }) },
							}),
							h('p', { className: SettingsTab_module_css_default.hint }, timeoutHint))),
					h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } },
						h('button', { className: SettingsTab_module_css_default.primary, disabled: !ready || blocked, onClick: save },
							saving ? t('mapSaving') : t('mapSave'))),
					notice === void 0 ? null : h('p', {
						className: notice.kind === 'ok' ? SettingsTab_module_css_default.noticeOk : SettingsTab_module_css_default.noticeError,
						role: notice.kind === 'ok' ? 'status' : 'alert',
					}, notice.text))
			}
			/** isDirty guard: null config/draft must not throw while loading. */
			function mapIsDirtySafe(draft, summary) {
				if (!summary) return true
				return isDirty(draft, summary)
			}
			/** Settings nav icon (same contract as VoiceNavIcon: takes { size }). */
			function MapNavIcon(props) {
				var size = (props && props.size) || 14
				var h = react.createElement
				return h('svg', {
					width: size,
					height: size,
					viewBox: '0 0 16 16',
					fill: 'none',
					stroke: 'currentColor',
					strokeWidth: '1.3',
					strokeLinecap: 'round',
					strokeLinejoin: 'round',
					'aria-hidden': 'true',
				},
					h('path', { d: 'M8 14.5s4.8-4.3 4.8-8a4.8 4.8 0 1 0-9.6 0c0 3.7 4.8 8 4.8 8z' }),
					h('circle', { cx: '8', cy: '6.4', r: '1.7' }))
			}

			// ---- 路线卡片（方向 A / 第二档：自绘示意图，无底图、无外部网络） --------
			//
			// 数据来源：工具侧 output.presentationMeta 投影出的 tool/result.data.meta，
			// 客户端通过 block.meta 读到（内置 Web 客户端不消费 presentResult）。
			// 渲染入口：官方 keyed 槽位 tool.call.toolview，按线级工具名分派。
			// 认领 key 即接管该工具卡片的全部形态，所以运行中/成功/失败/无几何
			// 四种情况都在这里兜住。
			var ROUTE_TOOLS = {
				map_driving_route: { mode: 'car', label: '驾车' },
				map_transit_route: { mode: 'bus', label: '公交' },
				map_walking_route: { mode: 'walk', label: '步行' },
				map_bicycling_route: { mode: 'ride', label: '骑行' },
			}
			// 主题名都是宿主 ui-theme 令牌表里真实存在的别名（复核过运行中的
			// DeepSeek Harness），深浅色跟随主题。
			var TEXT = 'var(--dsw-alias-label-primary, inherit)'
			var CARD_BG = 'var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06))'
			var CARD_BORDER = 'var(--dsw-alias-border-l2, rgba(127,127,127,0.2))'
			var MUTED = 'var(--dsw-alias-label-secondary, rgba(127,127,127,0.9))'
			var ACCENT = 'var(--dsw-alias-link, #4f8cff)'
			var START_COLOR = '#22a06b'
			var END_COLOR = '#e05c5c'
			var MAP_BG = 'rgba(127,127,127,0.10)'
			/** 画布 viewBox 的单位宽度（只给自绘示意图用）。 */
			var MAP_W = 100
			/** viewBox 高度的宽松上下限（只挡病态输入，不做审美钳制）。 */
			var MAP_H_MIN = 8
			var MAP_H_MAX = 400
			/**
			 * 真地图画框的显示比例（高 / 宽）区间。真地图的留白是**真实地图
			 * 内容**，画框给大一点，路线反而更清楚：路线比例钳到 [0.42, 0.68]，
			 * 画框宽度吃满卡片（CSS aspectRatio），整条路线由高德按请求尺寸
			 * 自适应装进来。下限 0.42 特意抬高：真实路线常又长又扁，按真实
			 * 比例出图就是一条看不出是地图的窄条；抬高下限让画框变高——路线
			 * 本身的像素尺寸不变，多出来的是上下两边的地图上下文。
			 */
			var MAP_ASPECT_MIN = 0.42
			var MAP_ASPECT_MAX = 0.68
			/** 请求给高德的图片宽度（2x 出图，缩小显示更清晰）；高度按显示比例换算。 */
			var MAP_REQUEST_W = 1024
			var MAP_PAD = 7
			/** 底纹网格间距（px）——只有自绘兜底图用得到。 */
			var MAP_GRID_PX = 26
			/**
			 * 静态地图 URL 的版本号：宿主给图片回的是 `max-age=86400`，浏览器会
			 * 缓存一整天。改动出图逻辑时把它 +1，否则用户看到的还是缓存里的旧图。
			 */
			var MAP_URL_VERSION = 2
			/** 回合尾部最多逐条渲染几条路线（模型一轮可能发多条：主路线+探测/备选）。 */
			var MAX_TURN_ROUTES = 3
			/** 运行中的调用没有 `kind` 字段；已结算的结果节点有。 */
			function isRunning(block) {
				return !(block && typeof block === 'object' && 'kind' in block)
			}
			/** 解析调用参数（原始 JSON 串），失败返回 null。 */
			function parseArgsRaw(raw) {
				if (typeof raw !== 'string' || raw === '') return null
				try {
					var parsed = JSON.parse(raw)
					return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
				} catch (error) {
					return null
				}
			}
			/** 解析调用参数（从 block 里取原始 JSON 串）。 */
			function parseArgs(block) {
				if (!block || typeof block !== 'object') return null
				return parseArgsRaw(isRunning(block) ? block.argsRaw : (block.call && block.call.argsRaw))
			}
			/** 参数派的摘要文本："北京南站 → 首都机场"。 */
			function summaryOf(fromText, toText) {
				var from = typeof fromText === 'string' ? fromText : ''
				var to = typeof toText === 'string' ? toText : ''
				var text = from && to ? from + ' → ' + to : from || to
				return text.length > 60 ? text.slice(0, 59) + '…' : text
			}
			/** 已结算结果的文本内容（兜底卡片与错误态显示用）。 */
			function flattenContent(block) {
				if (!block || !Array.isArray(block.content)) return ''
				var parts = []
				for (var i = 0; i < block.content.length; i += 1) {
					var part = block.content[i]
					if (part && part.type === 'text' && typeof part.text === 'string') parts.push(part.text)
				}
				return parts.join('\n')
			}
			/** 失败原因的短文本。 */
			function errorText(block) {
				var text = flattenContent(block)
				if (text) return text
				if (block && block.error && typeof block.error === 'object') {
					var name = typeof block.error.name === 'string' ? block.error.name : ''
					var code = typeof block.error.code === 'string' ? block.error.code : ''
					if (name || code) return (name + (code ? ': ' + code : '')) || '调用失败'
				}
				return '调用失败'
			}
			/**
			 * 窄化持久化的卡片元数据。历史日志、手工改过的日志都会到这里，
			 * 任何不符预期都返回 null（由调用方退回文本卡片），不抛错。
			 */
			function routeMeta(meta) {
				if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return null
				if (meta.kind !== 'route' || meta.v !== 1) return null
				var line = []
				if (Array.isArray(meta.line)) {
					for (var i = 0; i < meta.line.length; i += 1) {
						var point = meta.line[i]
						if (!Array.isArray(point) || point.length < 2) continue
						var lng = Number(point[0])
						var lat = Number(point[1])
						if (!isFinite(lng) || !isFinite(lat)) continue
						line.push([lng, lat])
					}
				}
				return {
					provider: meta.provider === 'osrm' ? 'OSRM' : '高德',
					distanceM: typeof meta.distanceM === 'number' && isFinite(meta.distanceM) ? meta.distanceM : 0,
					durationS: typeof meta.durationS === 'number' && isFinite(meta.durationS) ? meta.durationS : 0,
					stepCount: typeof meta.stepCount === 'number' && isFinite(meta.stepCount) ? meta.stepCount : 0,
					alternatives: typeof meta.alternatives === 'number' && isFinite(meta.alternatives) ? meta.alternatives : 0,
					// 起点/终点的可读名称（坐标入参时由宿主反查得到）。
					fromName: typeof meta.fromName === 'string' ? meta.fromName : '',
					toName: typeof meta.toName === 'string' ? meta.toName : '',
					line: line,
				}
			}
			/** 一维取整到 0.1（压缩 SVG 里的数字串）。 */
			function round1(value) {
				return Math.round(value * 10) / 10
			}
			/**
			 * 端点标签的摆放：靠近右边缘就放到点的左侧，靠近下边缘就放到点的上方，
			 * 免得标签被画布裁掉。纯函数，可单测。
			 */
			function labelPlacement(point, width, height, fontSize) {
				var flipX = point[0] > width * 0.72
				var flipY = point[1] > height - fontSize * 1.2
				return {
					x: round1(flipX ? point[0] - 3 : point[0] + 3),
					y: round1(flipY ? point[1] - 2.5 : point[1] + fontSize * 0.95),
					anchor: flipX ? 'end' : 'start',
				}
			}
			/**
			 * 把经纬度路线投到 SVG 画布上。
			 *
			 * 等距近似（x 按纬度 cos 收缩）→ 等比缩放居中，保证路线不变形。
			 * **画布高度按路线长宽比推算**（钳制在 MAP_H_MIN..MAP_H_MAX），返回的
			 * `viewBox` 因此与路线形状同比例：组件只要设 `width:100%; height:auto`，
			 * 地图就不会是一大片空白里的一条细线。纯函数，可单测。
			 */
			function projectLine(line) {
				var n = line.length
				if (n === 0) return null
				var latSum = 0
				for (var i = 0; i < n; i += 1) latSum += line[i][1]
				var scaleX = Math.cos(((latSum / n) * Math.PI) / 180)
				if (!(scaleX > 0.01)) scaleX = 0.01
				var xs = []
				var ys = []
				for (var j = 0; j < n; j += 1) {
					xs.push(line[j][0] * scaleX)
					ys.push(-line[j][1])
				}
				var minX = Math.min.apply(null, xs)
				var maxX = Math.max.apply(null, xs)
				var minY = Math.min.apply(null, ys)
				var maxY = Math.max.apply(null, ys)
				var dx = maxX - minX
				var dy = maxY - minY
				if (dx < 1e-12 && dy < 1e-12) {
					// 所有点重合：给一个最小画布，中心一个点，避免除零。
					var mid = [MAP_W / 2, MAP_H_MIN / 2]
					return {
						viewBox: '0 0 ' + MAP_W + ' ' + MAP_H_MIN,
						width: MAP_W,
						height: MAP_H_MIN,
						points: mid[0] + ',' + mid[1],
						start: mid,
						end: mid,
					}
				}
				// viewBox 比例 = 路线外包框比例（不做审美钳制，否则路线会在框内
				// 再被 letterbox 一次，画出来就是"大空框里一条线"）。
				var height = dx < 1e-12 ? MAP_H_MAX : MAP_W * (dy / dx)
				if (!isFinite(height) || height < MAP_H_MIN) height = MAP_H_MIN
				if (height > MAP_H_MAX) height = MAP_H_MAX
				var innerW = Math.max(1, MAP_W - 2 * MAP_PAD)
				var innerH = Math.max(1, height - 2 * MAP_PAD)
				var scale = Math.min(
					dx < 1e-12 ? Infinity : innerW / dx,
					dy < 1e-12 ? Infinity : innerH / dy,
				)
				if (!isFinite(scale)) scale = 1
				var offsetX = (MAP_W - dx * scale) / 2
				var offsetY = (height - dy * scale) / 2
				var projected = []
				for (var k = 0; k < n; k += 1) {
					projected.push([
						round1((xs[k] - minX) * scale + offsetX),
						round1((ys[k] - minY) * scale + offsetY),
					])
				}
				var text = []
				for (var m = 0; m < projected.length; m += 1) text.push(projected[m][0] + ',' + projected[m][1])
				return {
					viewBox: '0 0 ' + MAP_W + ' ' + height,
					width: MAP_W,
					height: height,
					aspect: height / MAP_W,
					points: text.join(' '),
					start: projected[0],
					end: projected[projected.length - 1],
				}
			}
			/**
			 * 真地图画框：把路线比例钳到 MAP_ASPECT_MIN..MAP_ASPECT_MAX（**高 / 宽**）
			 * 后，换算出 CSS `aspect-ratio`（**宽 / 高**）与要请求的图片尺寸。
			 */
			function mapFrame(routeAspect) {
				var aspect = Number(routeAspect)
				if (!isFinite(aspect) || aspect <= 0) aspect = MAP_ASPECT_MIN
				if (aspect < MAP_ASPECT_MIN) aspect = MAP_ASPECT_MIN
				if (aspect > MAP_ASPECT_MAX) aspect = MAP_ASPECT_MAX
				var requestW = MAP_REQUEST_W
				var requestH = Math.max(64, Math.min(1024, Math.round(requestW * aspect)))
				return { cssAspect: requestW / requestH, requestW: requestW, requestH: requestH }
			}
			/** 等间隔抽稀（客户端侧），用于把折线塞进静态地图的 URL。 */
			function decimateLine(line, maxPoints) {
				if (!Array.isArray(line) || line.length <= maxPoints) return Array.isArray(line) ? line : []
				var out = []
				var step = (line.length - 1) / (maxPoints - 1)
				for (var i = 0; i < maxPoints; i += 1) out.push(line[Math.round(i * step)])
				return out
			}
			/**
			 * 向宿主路由要静态地图的 URL。真地图（含高德绘制的路线与起终点标注）
			 * 由**宿主**去取——key 不出服务端，浏览器只加载一张本地图片。宿主没配
			 * key、配额超限、或路由未加载时，图片加载失败 → 卡片自动退回自绘示意图。
			 * 走 /api 精确 Fetch 路由（非 webServer 前缀表）：本地与远程访问入口
			 * 都经共享 Fetch handler 分发这一通道。
			 */
			function staticMapUrl(line, frame) {
				var compact = decimateLine(line, 120).map(function (p) { return p[0] + ',' + p[1] }).join(';')
				return '/api/dshyes.map.staticmap?w=' + frame.requestW + '&h=' + frame.requestH
					+ '&v=' + MAP_URL_VERSION
					+ '&line=' + encodeURIComponent(compact)
			}
			/** 距离文案：>=1 公里用公里，否则用米。 */
			function formatDistance(meters) {
				if (!(meters > 0)) return ''
				return meters >= 1000 ? (meters / 1000).toFixed(1) + ' 公里' : Math.round(meters) + ' 米'
			}
			/** 耗时文案；为 0 时返回空串（高德公交不返回耗时）。 */
			function formatDuration(seconds) {
				if (!(seconds > 0)) return ''
				var mins = Math.round(seconds / 60)
				if (mins < 60) return '约 ' + mins + ' 分钟'
				return '约 ' + Math.floor(mins / 60) + ' 小时 ' + (mins % 60) + ' 分钟'
			}
			/**
			 * 高德 URI 深链（官方 uri.amap.com 协议）。callnative=0 让它走网页版，
			 * 避免在浏览器里尝试唤起客户端。
			 */
			function amapUri(mode, line, fromText, toText) {
				if (!Array.isArray(line) || line.length < 2) return null
				var from = line[0]
				var to = line[line.length - 1]
				var params = [
					'from=' + from[0] + ',' + from[1] + ',' + encodeURIComponent(fromText || '起点'),
					'to=' + to[0] + ',' + to[1] + ',' + encodeURIComponent(toText || '终点'),
					'mode=' + (mode || 'car'),
					'coordinate=gaode',
					'callnative=0',
					'src=dshyes',
				]
				return 'https://uri.amap.com/navigation?' + params.join('&')
			}
			function routeCardModel(block, toolName) {
				var tool = ROUTE_TOOLS[toolName] || { mode: 'car', label: '路线' }
				var args = parseArgs(block)
				var running = isRunning(block)
				var failed = !running && block.isError === true
				var meta = running ? null : routeMeta(block && block.meta)
				var line = meta && meta.line && meta.line.length >= 2 ? meta.line : null
				// 名称优先用 meta 里的（坐标入参时宿主反查出来的地名），其次才用参数原文。
				var fromText = (meta && meta.fromName) || (args && typeof args.origin === 'string' ? args.origin : '')
				var toText = (meta && meta.toName) || (args && typeof args.destination === 'string' ? args.destination : '')
				return {
					label: tool.label,
					mode: tool.mode,
					summary: summaryOf(fromText, toText),
					fromText: fromText,
					toText: toText,
					running: running,
					failed: failed,
					meta: meta,
					line: line,
					// 模型可见的结果文本：画了图之后仍然显示（可滚动），
					// 这样卡片不会把"分段指引"这份信息藏起来。
					resultText: running || failed ? '' : flattenContent(block),
					errorText: failed ? errorText(block) : '',
				}
			}
			/**
			 * 用"回合尾部"折叠出来的数据构造同一套卡片模型（回合尾部只有工具名/
			 * 调用参数/持久化 meta，没有 ToolCallBlock；归一成相同形状好复用）。
			 */
			function turnRouteModel(entry) {
				if (!entry) return null
				var meta = routeMeta(entry.meta)
				if (!meta) return null
				var tool = ROUTE_TOOLS[entry.toolName] || { mode: 'car', label: '路线' }
				var args = parseArgsRaw(entry.argsRaw)
				var fromText = meta.fromName || (args && typeof args.origin === 'string' ? args.origin : '')
				var toText = meta.toName || (args && typeof args.destination === 'string' ? args.destination : '')
				return {
					label: tool.label,
					mode: tool.mode,
					summary: summaryOf(fromText, toText),
					fromText: fromText,
					toText: toText,
					running: false,
					failed: false,
					meta: meta,
					line: meta.line && meta.line.length >= 2 ? meta.line : null,
					// 回合尾部拿不到模型可见文本（那是工具结果的 content）；不重复显示。
					resultText: '',
					errorText: '',
				}
			}
			/**
			 * 自绘示意图（无底图）：静态地图拿不到时的兜底，也是"没有 key"的用户
			 * 唯一能看到的图形。纯 SVG，不请求任何外部资源。
			 */
			function sketchSvg(h, projected) {
				var startLabel = labelPlacement(projected.start, projected.width, projected.height, 7)
				var endLabel = labelPlacement(projected.end, projected.width, projected.height, 7)
				// 先画一条更粗的半透明底线当"光晕"，路线在浅色/深色主题下都清晰。
				var shapes = [
					h('polyline', {
						key: 'halo',
						points: projected.points,
						fill: 'none',
						stroke: ACCENT,
						strokeOpacity: 0.22,
						strokeWidth: 3.2,
						strokeLinejoin: 'round',
						strokeLinecap: 'round',
					}),
					h('polyline', {
						key: 'line',
						points: projected.points,
						fill: 'none',
						stroke: ACCENT,
						strokeWidth: 1.3,
						strokeLinejoin: 'round',
						strokeLinecap: 'round',
					}),
					h('circle', { key: 'start', cx: projected.start[0], cy: projected.start[1], r: 2, fill: START_COLOR }),
					h('circle', { key: 'end', cx: projected.end[0], cy: projected.end[1], r: 2, fill: END_COLOR }),
					h('text', {
						key: 'startLabel',
						x: startLabel.x,
						y: startLabel.y,
						textAnchor: startLabel.anchor,
						fontSize: 7,
						fill: START_COLOR,
					}, '起'),
					h('text', {
						key: 'endLabel',
						x: endLabel.x,
						y: endLabel.y,
						textAnchor: endLabel.anchor,
						fontSize: 7,
						fill: END_COLOR,
					}, '终'),
				]
				return h('svg', {
					viewBox: projected.viewBox,
					preserveAspectRatio: 'xMidYMid meet',
					style: { display: 'block', width: '100%', height: '100%' },
					role: 'img',
					'aria-label': '路线示意图（非真实底图，仅示意走向）',
				}, shapes)
			}
			/**
			 * 卡片主体：地图/示意图 + 数据行 + 折叠的路书 + 深链。
			 *
			 * @param h - createElement。
			 * @param model - 卡片模型。
			 * @param opts.withMap - 是否渲染地图。过程区（"思考"块）传 false：
			 *   工具卡片会随过程反复重绘，在那里再拉一张大图既没必要、也和
			 *   回合尾部的卡片重复；地图只在"最终结果"处出现。
			 */
			function RouteBody(h, model, opts) {
				var withMap = !opts || opts.withMap !== false
				var rows = []
				var distance = formatDistance(model.meta.distanceM)
				var duration = formatDuration(model.meta.durationS)
				var stats = [distance, duration, model.meta.provider].filter(Boolean).join(' · ')
				if (model.meta.stepCount > 0) stats += ' · 共 ' + model.meta.stepCount + ' 步'
				if (model.meta.alternatives > 0) stats += ' · 另有 ' + model.meta.alternatives + ' 条备选'
				if (withMap && model.line) {
					var projected = projectLine(model.line)
					if (projected) {
						// 真地图画框：宽度吃满卡片（CSS aspectRatio 推高度），整条路线由
						// 高德按请求尺寸自适应装进来——比"按路线比例做小缩略图"大得多。
						var frame = mapFrame(projected.aspect)
						var content = model.imageFailed
							? sketchSvg(h, projected)
							: h('img', {
								src: staticMapUrl(model.line, frame),
								alt: '路线地图',
								onError: model.onImageError,
								style: { display: 'block', width: '100%', height: '100%', objectFit: 'cover' },
							})
						rows.push(h('div', {
							key: 'map',
							style: {
								margin: '0 0 8px',
								borderRadius: '6px',
								overflow: 'hidden',
								border: '1px solid ' + CARD_BORDER,
								// 真地图自带底图；自绘兜底图铺细网格，免得像"空框"。
								background: model.imageFailed
									? 'repeating-linear-gradient(0deg, rgba(127,127,127,0.13) 0 1px, transparent 1px '
										+ MAP_GRID_PX + 'px), repeating-linear-gradient(90deg, rgba(127,127,127,0.13) 0 1px, transparent 1px '
										+ MAP_GRID_PX + 'px), ' + MAP_BG
									: MAP_BG,
								width: '100%',
								// 与请求给高德的图片同比例 ⇒ 既不裁掉两端，也不留黑边。
								aspectRatio: String(frame.cssAspect),
							},
						}, content))
					}
				}
				if (stats) rows.push(h('div', { key: 'stats', style: { color: MUTED, fontSize: '12px' } }, stats))
				if (model.resultText) {
					// 路书默认折叠：以前它是个占半屏、带独立滚动条的大框，
					// 把卡片主体（图）挤成了配角。
					var lines = model.resultText.split('\n')
					var expanded = model.expanded === true
					var preview = expanded ? model.resultText : lines.slice(0, 3).join('\n')
					var hiddenCount = Math.max(0, lines.length - 3)
					rows.push(h('pre', {
						key: 'text',
						style: {
							margin: '6px 0 0',
							padding: '6px 8px',
							maxHeight: expanded ? '320px' : 'none',
							overflow: expanded ? 'auto' : 'hidden',
							whiteSpace: 'pre-wrap',
							borderRadius: '6px',
							background: 'rgba(127,127,127,0.08)',
							fontSize: '12px',
							lineHeight: '1.5',
							color: MUTED,
						},
					}, preview))
					if (hiddenCount > 0 || expanded) {
						rows.push(h('button', {
							key: 'toggle',
							type: 'button',
							onClick: model.onToggle,
							style: {
								marginTop: '4px',
								padding: '2px 8px',
								border: '1px solid ' + CARD_BORDER,
								borderRadius: '5px',
								background: 'none',
								color: MUTED,
								fontSize: '12px',
								cursor: 'pointer',
							},
						}, expanded ? '收起分段指引' : '展开分段指引（还有 ' + hiddenCount + ' 行）'))
					}
				}
				// 署名与「在高德打开 ↗」**同一行**：共用一个 flex 行、按基线对齐。
				var uri = amapUri(model.mode, model.line, model.fromText, model.toText)
				var withCredit = !!(opts && opts.credit === true)
				if (uri || withCredit) {
					var linkRow = []
					if (uri) {
						// 字号不在这里定：整行统一 12px（与上面的统计行同号），
						// 深链只负责颜色，否则同一行会明显不等大。
						linkRow.push(h('a', {
							key: 'amap',
							href: uri,
							target: '_blank',
							rel: 'noreferrer',
							style: { color: ACCENT, textDecoration: 'none' },
						}, '在高德打开 ↗'))
					}
					// 没有几何（老日志 / 高德公交无折线）时深链是空的，署名照样在。
					if (withCredit) linkRow = linkRow.concat(creditNodes(h))
					rows.push(h('div', {
						key: 'link',
						style: {
							marginTop: '8px',
							display: 'flex',
							alignItems: 'baseline',
							flexWrap: 'wrap',
							gap: '8px',
							// 这一行的唯一字号来源：深链与署名同号，差别只在颜色 / 字重。
							fontSize: '12px',
							lineHeight: '18px',
							color: MUTED,
						},
					}, linkRow))
				}
				return rows
			}
			/** 卡片组件：认领 key 后要覆盖运行中/成功/失败/无几何全部形态。 */
			function RouteCard(props) {
				var h = react.createElement
				var state = useCardState()
				var model = applyCardState(routeCardModel(props.block, props.toolName), state)
				var head = [model.label]
				if (model.summary) head.push(model.summary)
				var children = [
					h('div', {
						key: 'head',
						style: { fontSize: '12px', color: MUTED, marginBottom: '6px' },
					}, head.join(' · ')),
				]
				if (model.running) {
					children.push(h('div', { key: 'running', style: { fontSize: '12px', color: MUTED } }, '规划中…'))
				} else if (model.failed) {
					children.push(h('pre', {
						key: 'error',
						style: { margin: 0, whiteSpace: 'pre-wrap', fontSize: '12px', color: '#e05c5c' },
					}, model.errorText))
				} else if (model.line || model.meta) {
					// 过程区（工具卡片）**不渲染地图**：这里会随过程反复重绘，而且地图
					// 已经在回合尾部（最终结果处）给过了。过程区只做紧凑摘要 + 路书。
					children.push(h('div', { key: 'body' }, RouteBody(h, model, { withMap: false })))
				} else {
					children.push(h('pre', {
						key: 'plain',
						style: { margin: 0, whiteSpace: 'pre-wrap', fontSize: '12px', color: MUTED },
					}, model.resultText || '（无卡片数据）'))
				}
				return h('div', {
					style: {
						padding: '8px 10px',
						borderRadius: '8px',
						border: '1px solid ' + CARD_BORDER,
						background: CARD_BG,
					},
				}, children)
			}
			/** 注册四个路线工具的卡片；槽位声明未就绪时 inject 会排队等待。 */
			function registerRouteCards(scope) {
				if (!scope || !scope.slots || typeof scope.slots.inject !== 'function') return
				scope.slots.inject('tool.call.toolview', function* () {
					var names = Object.keys(ROUTE_TOOLS)
					for (var i = 0; i < names.length; i += 1) {
						yield scope.slots.register({ name: 'tool.call.toolview', key: names[i] }, RouteCard)
					}
				})
			}

			// ---- 回合尾部（"最终结果"处）的路线卡片 ------------------------------
			//
			// 工具卡片渲染在回合的**过程区**（"思考"块里，随时可能被折叠），所以只看
			// 最终答案的人看不到地图。这里按 ui-deliverables 的做法自己折叠本轮的
			// 路线结果（注册一个 conversation node definition），再注册到回合尾部的
			// 槽位 conversation.chat.turnTail —— 地图就会出现在收尾正文之后。
			//
			// 该槽位的**类型随宿主版本变过**：≤ 0.1.6-alpha.1 是 kind 'chain'
			//（必填 select，组件从 props.matched 取数）；≥ 0.1.6-alpha.2 是
			// kind 'list'（必填 id，不注入 matched，组件自推导）。下面读槽位声明
			// 决定注册形状，一份 bundle 同时吃两种宿主。
			/** 本轮路线的 Turn 级数据键（Definition 与选择器共用）。 */
			var ROUTE_TURN_KEY = 'map-routes'
			/** 回合尾部槽位名（0.1.6-alpha.2 起由链式改为列表式）。 */
			var TURN_TAIL_SLOT = 'conversation.chat.turnTail'
			/** 列表式槽位必填的注册 id：稳定、全局唯一；链式宿主上被忽略。
			 *  dshyes 专用 id：与旧插件并存期间不会撞车。 */
			var TURN_TAIL_ID = 'dshyes-turn-routes'
			/** 线级工具名是否是我们的路线工具。 */
			function isRouteTool(name) {
				return typeof name === 'string' && Object.prototype.hasOwnProperty.call(ROUTE_TOOLS, name)
			}
			/**
			 * 折叠"本轮成功的路线调用"：tool/call 记名字与参数，tool/result 里带
			 * `meta.kind === 'route'` 且不是失败结果时落一条。
			 * 只发布数据、不产生视图节点（没有 target），与 ui-deliverables 同构。
			 */
			function routeTurnDefinition() {
				return {
					kind: ROUTE_TURN_KEY,
					match: function (event) {
						if (!event || typeof event !== 'object') return null
						if (event.type === 'turn/start') return { id: String(event.data.turn), role: 'start' }
						if (event.type === 'tool/call') return { id: String(event.data.turn), role: 'update' }
						if (event.type === 'tool/result') return { id: String(event.data.turn), role: 'update' }
						// 只累加"带 turn 的事件"：user/message 没有 turn 字段，
						// 回合级累加器拿不到用户原话——这也是放弃"猜哪条是主路线"、
						// 改为把本轮所有路线都画出来的原因。
						return null
					},
					start: function (context, match) {
						return { turn: match.event.data.turn, calls: new Map(), routes: [] }
					},
					update: function (context, match) {
						var event = match.event
						var state = context.state
						if (event.type === 'tool/call') {
							var calls = new Map(state.calls)
							calls.set(String(event.data.callId), { name: event.data.name, argsRaw: event.data.arguments })
							return { turn: state.turn, calls: calls, routes: state.routes }
						}
						if (event.type !== 'tool/result') return state
						var message = event.data && event.data.message
						if (!message || message.isError === true) return state
						var meta = event.data.meta
						if (!meta || meta.kind !== 'route' || meta.v !== 1) return state
						var callId = String(message.source && message.source.callId)
						var call = state.calls.get(callId)
						if (!call || !isRouteTool(call.name)) return state
						var routes = state.routes.concat([{
							callId: callId,
							toolName: call.name,
							argsRaw: call.argsRaw,
							meta: meta,
							seq: event.seq,
						}])
						return { turn: state.turn, calls: state.calls, routes: routes }
					},
					buildLocationData: function (context, scope, previous) {
						if (scope !== 'turn' || !context.state) return null
						var state = context.state
						if (previous && previous.kind === 'turn' && previous.turn === state.turn
							&& previous.key === ROUTE_TURN_KEY && previous.value.routes === state.routes) return previous
						return { kind: 'turn', turn: state.turn, key: ROUTE_TURN_KEY, value: { routes: state.routes } }
					},
				}
			}
			/**
			 * 本轮"产出的文件"数量（ui-deliverables 的 Turn 数据，与本插件无关的
			 * 那个 key）。链式席位是单选：我们用更低的 priority（先试），本轮有
			 * 路线就由我们占用这一行——把文件数量带进卡片，免得信息彻底消失。
			 */
			function producedFileCount(owner, seq) {
				try {
					var data = owner && owner.turn && owner.turn.data && typeof owner.turn.data.get === 'function'
						? owner.turn.data.get('deliverables')
						: undefined
					var list = data && Array.isArray(data.produced) ? data.produced : []
					var count = 0
					for (var i = 0; i < list.length; i += 1) {
						if (typeof list[i].seq === 'number' && list[i].seq >= seq) continue
						count += 1
					}
					return count
				} catch (error) {
					// 别的插件的 Turn 数据可能是任何形状：读不到就当 0，绝不影响地图卡。
					return 0
				}
			}
			/** 本轮在收尾正文之前落定的路线（选择器：没有就放弃这个槽位）。 */
			function selectTurnRoutes(owner) {
				var data = owner && owner.turn && owner.turn.data && typeof owner.turn.data.get === 'function'
					? owner.turn.data.get(ROUTE_TURN_KEY)
					: undefined
				var all = data && Array.isArray(data.routes) ? data.routes : []
				var seq = typeof owner.seq === 'number' ? owner.seq : Number.POSITIVE_INFINITY
				var routes = []
				for (var i = 0; i < all.length; i += 1) {
					if (typeof all[i].seq === 'number' && all[i].seq > seq) continue
					routes.push(all[i])
				}
				if (routes.length === 0) return null
				// **不再挑"最后一条"**：模型常在同一轮里发多条路线调用（主路线 +
				// 若干探测，有些直接传坐标、反查出的地名与用户问的毫不相干）。
				// 任何"猜哪条是主路线"的启发式都试过并否掉了。现在按时间顺序全部
				// 交给卡片，由卡片逐条渲染——用户问的那条一定在里面。
				return { routes: routes, produced: producedFileCount(owner, seq) }
			}
			/**
			 * 卡片模型（纯函数、不碰 react）：收出本轮要渲染的路线数、产出文件数
			 * 与"是否挤掉了官方产出文件行"。两种槽位语义的**唯一适配点**：
			 *   · chain（≤ 0.1.6-alpha.1）：选择器结果当 props.matched 送进来；
			 *     单选举席，我们当选就挤掉了官方行 → displaced。
			 *   · list（≥ 0.1.6-alpha.2）：没有 matched，从 ownerProps（turn/seq）
			 *     自己推导；官方卡与我们同时出现，没有挤掉谁 → 不 displaced。
			 * @returns 模型对象；本轮没有可画的路线时返回 null（卡片整块不渲染）。
			 */
			function turnRouteCardModel(props) {
				var owner = props || {}
				var chainMatched = owner.matched && Array.isArray(owner.matched.routes) ? owner.matched : null
				var selected = chainMatched || selectTurnRoutes(owner)
				if (!selected) return null
				var routes = Array.isArray(selected.routes) ? selected.routes : []
				if (routes.length === 0) return null
				// 一轮里可能有多条路线，**逐条渲染**，每条都有自己的地图。
				var models = []
				for (var i = 0; i < routes.length && models.length < MAX_TURN_ROUTES; i += 1) {
					var model = turnRouteModel(routes[i])
					if (model) models.push(model)
				}
				if (models.length === 0) return null
				return {
					models: models,
					total: routes.length,
					produced: typeof selected.produced === 'number' ? selected.produced : 0,
					displaced: chainMatched !== null,
				}
			}
			/** 插件仓库：署名行给截图读者的唯一去处。 */
			var REPO_URL = DSHYES_REPO_URL
			/**
			 * 署名内容（包名 + GitHub 链接）：接在「在高德打开 ↗」**同一行的后面**。
			 * 存在的理由只有**截图传播**：地图卡会被截图转发，那张图里没有 README——
			 * 只有这行字能说明这张地图卡是谁画的。纯客户端渲染，不进模型上下文、
			 * 不占 token。字号由所在行统一给（12px），这里绝不自带 fontSize。
			 */
			function creditNodes(h) {
				return [
					h('span', { key: 'credit' },
						'本卡片由 DeepSeek Harness 插件 ',
						h('span', { key: 'name', style: { color: TEXT, fontWeight: 500 } }, MAP_BUNDLE),
						' 生成'),
					h('a', {
						key: 'repo',
						href: REPO_URL,
						target: '_blank',
						rel: 'noreferrer',
						style: { color: ACCENT, textDecoration: 'none' },
					}, 'GitHub ↗'),
				]
			}
			/**
			 * 回合尾部的路线卡片：本轮算了几条就逐条画（每条一张地图），
			 * 与工具卡片复用同一套 body 与降级逻辑。
			 */
			function TurnRouteCard(props) {
				var h = react.createElement
				var state = useCardState()
				// 图片失败状态按条目记录（{下标: true}）：一张卡里多条路线，
				// 哪张地图加载失败只让哪条退回自绘示意图，不连累其它条目。
				var fails = react.useState({})
				var card = turnRouteCardModel(props)
				if (!card) return null
				var models = card.models
				// 折叠状态挂第一条；图片失败逐条接线（覆盖 applyCardState 挂在
				// 第一条上的那份，保证 models[1+] 也有 onImageError 兜底）。
				applyCardState(models[0], state)
				for (var f = 0; f < models.length; f += 1) {
					models[f].imageFailed = fails[f] === true
					models[f].onImageError = markImageFailed(fails[1], f)
				}
				var children = []
				for (var k = 0; k < models.length; k += 1) {
					var head = []
					if (models.length > 1) head.push('第 ' + (k + 1) + '/' + models.length + ' 条')
					head.push(models[k].label)
					if (models[k].summary) head.push(models[k].summary)
					if (k > 0) {
						children.push(h('div', {
							key: 'sep' + k,
							style: { margin: '10px 0 6px', borderTop: '1px solid ' + CARD_BORDER },
						}))
					}
					children.push(h('div', {
						key: 'head' + k,
						style: { fontSize: '12px', color: MUTED, marginBottom: '6px' },
					}, head.join(' · ')))
					// 署名只接在**最后一条路线**的「在高德打开 ↗」后面（整张卡出现
					// 一次，不是每条路线一次）：重复 N 遍只会变成噪音。
					children.push(h('div', { key: 'body' + k }, RouteBody(h, models[k], { credit: k === models.length - 1 })))
				}
				if (card.total > MAX_TURN_ROUTES) {
					children.push(h('div', {
						key: 'more',
						style: { marginTop: '6px', fontSize: '12px', color: MUTED },
					}, '本轮共 ' + card.total + ' 条路线，这里显示前 ' + MAX_TURN_ROUTES + ' 条'))
				}
				if (card.displaced && card.produced > 0) {
					// 只在链式槽位下说这句：那是单选举席，我们把"本轮产出文件"那行
					// 挤掉了（代价），至少把数量交代清楚。列表式槽位下官方那行照常渲染。
					children.push(h('div', {
						key: 'produced',
						style: { marginTop: '6px', fontSize: '12px', color: MUTED },
					}, '本轮另有 ' + card.produced + ' 个产出文件（地图卡占用此行，文件见过程区）'))
				}
				return h('div', {
					style: {
						marginTop: '8px',
						padding: '8px 10px',
						borderRadius: '8px',
						border: '1px solid ' + CARD_BORDER,
						background: CARD_BG,
					},
				}, children)
			}
			/** 卡片的两处局部状态（折叠路书 / 静态地图是否加载失败）。 */
			function useCardState() {
				return { expanded: react.useState(false), imageFailed: react.useState(false) }
			}
			/** 把局部状态接到模型上（组件体里无条件调用，遵守 hooks 规则）。 */
			function applyCardState(model, state) {
				model.expanded = state.expanded[0]
				model.onToggle = function () { state.expanded[1](!state.expanded[0]) }
				model.imageFailed = state.imageFailed[0]
				// 静态地图加载失败（没 key / 配额超限 / 宿主无此路由）→ 退回自绘示意图。
				model.onImageError = function () { state.imageFailed[1](true) }
				return model
			}
			/** 回合卡逐条地图的失败标记：setFails 为函数式更新，返回该条目的 onError。 */
			function markImageFailed(setFails, idx) {
				return function () {
					setFails(function (prev) {
						if (prev[idx]) return prev
						var next = {}
						for (var key in prev) next[key] = prev[key]
						next[idx] = true
						return next
					})
				}
			}
			/**
			 * 读槽位当前的声明类型（`chain` / `list` / `single` / `keyed`）。
			 * **读声明**比猜版本号可靠——宿主小版本号无法枚举，同一份 bundle
			 * 却能靠它在两个宿主上都注册成功。
			 * @returns 类型字符串；读不到（老宿主无 spec()、槽位未声明、服务形状
			 * 变了）返回 undefined。
			 */
			function slotKind(scope, name) {
				try {
					var slots = scope && scope.slots
					if (!slots || typeof slots.spec !== 'function') return undefined
					var spec = slots.spec(name)
					return spec && typeof spec.kind === 'string' ? spec.kind : undefined
				} catch (error) {
					return undefined
				}
			}
			/** 列表式注册：`id` 必填、同 id 同 priority 唯一；组件自己推导数据。 */
			function registerTurnTailAsList(scope) {
				// priority -1：列表式按 priority 升序渲染，排到官方"本轮文件改动"卡
				// （默认 0）前面，地图卡仍然紧贴正文。
				return scope.slots.register({
					name: TURN_TAIL_SLOT,
					id: TURN_TAIL_ID,
					priority: -1,
				}, TurnRouteCard)
			}
			/** 链式注册：`select` 必填；框架把选择器结果作为 props.matched 送进组件。 */
			function registerTurnTailAsChain(scope) {
				// 回合尾部是**单选**链式槽位。ui-deliverables 在 web 组合里先注册，
				// 用更低的 priority 让我们**先试**：本轮有路线→我们当选并注明"另有
				// N 个产出文件"；没路线→返回 null 弃权，官方行照常渲染。
				return scope.slots.register({
					name: TURN_TAIL_SLOT,
					priority: -1,
					select: selectTurnRoutes,
				}, TurnRouteCard)
			}
			/**
			 * 按宿主**实际**的槽位类型注册回合尾部卡片。类型未知时按 list → chain
			 * 依次试：两者的校验都发生在写入账本之前，失败的尝试不留副作用。
			 */
			function registerTurnTail(scope) {
				var kind = slotKind(scope, TURN_TAIL_SLOT)
				if (kind === 'chain') return registerTurnTailAsChain(scope)
				if (kind === 'list') return registerTurnTailAsList(scope)
				try {
					return registerTurnTailAsList(scope)
				} catch (listError) {
					try {
						return registerTurnTailAsChain(scope)
					} catch (chainError) {
						// 两条路都堵上时把两个原因都带出来，别让回退把 list 的真实
						// 错误吞掉（例如同 id 同 priority 的重复注册，HMR 重载时最容易撞）。
						throw new Error('neither list nor chain registration worked — list: '
							+ listError + '; chain: ' + chainError)
					}
				}
			}
			/**
			 * 注册回合尾部的路线卡片。两处注册相互独立、各自兜错：回合折叠定义
			 * 失败不该影响工具卡片，反之亦然。
			 */
			function registerTurnRouteCard(ctx) {
				if (!ctx || typeof ctx.inject !== 'function') return
				ctx.inject(['uiConversation', 'slots'], function (scope) {
					try {
						var events = scope.uiConversation && scope.uiConversation.events
						if (events && typeof events.register === 'function') events.register(routeTurnDefinition())
					} catch (error) {
						console.error('[dshyes] route turn definition skipped: ' + error)
					}
					try {
						scope.slots.inject(TURN_TAIL_SLOT, function () {
							// 兜错**必须写在工厂体里**：`slots.inject()` 只登记这个工厂，
							// 它由框架在槽位声明之后调用，抛错发生在包住 inject 的
							// try/catch 之外——早先版本正是因此在控制台留下 page error。
							try {
								return registerTurnTail(scope)
							} catch (error) {
								console.error('[dshyes] route turn tail skipped: ' + error)
								return function () {}
							}
						})
					} catch (error) {
						console.error('[dshyes] route turn tail skipped: ' + error)
					}
				})
			}
			/** 服务器半的地图工具挂载入口（lib/host.js applyMapTools）。 */
			function initMapTools(ctx) {
				if (!ctx || typeof ctx.inject !== 'function') return
				ctx.inject(['slots'], function (scope) {
					try {
						registerRouteCards(scope)
					} catch (error) {
						console.error('[dshyes] route card skipped: ' + error)
					}
				})
				try {
					registerTurnRouteCard(ctx)
				} catch (error) {
					console.error('[dshyes] route turn tail skipped: ' + error)
				}
			}
			return {
				Section: MapSection,
				NavIcon: MapNavIcon,
				Api: mapApi,
				init: initMapTools,
				// 纯函数出口（dshyes 测试可直接验证发布字节里的同一份代码）。
				__pure: {
					parseTimeout: parseTimeout,
					effectiveConfig: effectiveConfig,
					draftFrom: draftFrom,
					draftValid: draftValid,
					configPatch: configPatch,
					isDirty: isDirty,
					statusLine: statusLine,
					projectLine: projectLine,
					mapFrame: mapFrame,
					labelPlacement: labelPlacement,
					decimateLine: decimateLine,
					staticMapUrl: staticMapUrl,
					formatDistance: formatDistance,
					formatDuration: formatDuration,
					amapUri: amapUri,
					routeMeta: routeMeta,
					routeCardModel: routeCardModel,
					turnRouteModel: turnRouteModel,
					turnRouteCardModel: turnRouteCardModel,
					routeTurnDefinition: routeTurnDefinition,
					selectTurnRoutes: selectTurnRoutes,
					slotKind: slotKind,
					MAX_TURN_ROUTES: MAX_TURN_ROUTES,
					ROUTE_TOOLS: ROUTE_TOOLS,
					TURN_TAIL_SLOT: TURN_TAIL_SLOT,
					TURN_TAIL_ID: TURN_TAIL_ID,
				},
			}
		})();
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