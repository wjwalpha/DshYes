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

			// 识别: fetch the model name via the address — verifies the address
			// is correct and fills the model field. No audio involved.
			// 测试: the real audio test (see probe below) — record 3s, transcribe.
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
