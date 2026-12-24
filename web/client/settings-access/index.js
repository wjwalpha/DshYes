		/** Render the remote Web UI settings page. */
		function RemoteAccessSection({ t, load, configure, setPassword, generalLoad, generalSave }) {
			const baseId = (0, react.useId)();
			const [enterSends, setEnterSends] = (0, react.useState)(false);
			const [archiveWs, setArchiveWs] = (0, react.useState)(true);
			const [archNotice, setArchNotice] = (0, react.useState)("");
			const [generalReady, setGeneralReady] = (0, react.useState)(false);
			const [haEnabled, setHaEnabled] = (0, react.useState)(false);
			const [haBaseUrl, setHaBaseUrl] = (0, react.useState)("");
			const [haToken, setHaToken] = (0, react.useState)("");
			const [haRequireApproval, setHaRequireApproval] = (0, react.useState)(true);
			const [haAllowedDomains, setHaAllowedDomains] = (0, react.useState)("");
			const [haConfigured, setHaConfigured] = (0, react.useState)(false);
			const [tmEnabled, setTmEnabled] = (0, react.useState)(true);
			const [tmReady, setTmReady] = (0, react.useState)(false);
			const [tmConfirm, setTmConfirm] = (0, react.useState)(false);
			const [tmBusy, setTmBusy] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				let live = true;
				generalLoad().then((v) => {
					if (live) {
						setEnterSends(v.enterSends === true);
						setArchiveWs(v.archiveWorkspaceEnabled !== false);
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
			// 腾讯会议功能总开关：状态在宿主侧（/tmeet/api/feature），这里只管显示与切换
			(0, react.useEffect)(() => {
				let live = true;
				fetch("/tmeet/api/feature", { cache: "no-store", credentials: "same-origin" }).then((r) => (r.ok ? r.json() : null)).then((v) => {
					if (live && v && typeof v.enabled === "boolean") {
						setTmEnabled(v.enabled);
						setTmReady(true);
					}
				}, () => void 0);
				return () => { live = false; };
			}, []);
			const tmSet = (next) => {
				setTmBusy(true);
				return fetch("/tmeet/api/feature", {
					method: "POST",
					cache: "no-store",
					credentials: "same-origin",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ enabled: next })
				}).then((r) => {
					if (!r.ok) throw new Error(`HTTP ${r.status}`);
					return r.json();
				}).then((v) => {
					const en = v && v.enabled === true;
					setTmEnabled(en);
					// tmeet 客户端监听这个事件决定挂/卸设置页与面板
					try {
						window.dispatchEvent(new CustomEvent("dshyes-tmeet-feature", { detail: { enabled: en } }));
					} catch {}
					return en;
				}, () => false).finally(() => setTmBusy(false));
			};
			const toggleTm = () => {
				if (tmBusy || !tmReady) return;
				if (tmEnabled) {
					setTmConfirm(true);
					return;
				}
				tmSet(true);
			};
			const confirmTmOff = () => {
				if (tmBusy) return;
				tmSet(false).then((en) => {
					if (en === false) setTmConfirm(false);
				}, () => void 0);
			};
			const toggleEnter = () => {
				const next = !enterSends;
				setEnterSends(next); // optimistic; the keydown handler reads window.__dshyesEnterSends live
				window.__dshyesEnterSends = next;
				generalSave({ enterSends: next }).then((v) => {
					if (v && v.ok) setEnterSends(v.enterSends === true);
				}, () => void 0);
			};
			const toggleArchiveWs = () => {
				const next = !archiveWs;
				setArchiveWs(next);
				generalSave({ archiveWorkspaceEnabled: next }).then((v) => {
					if (v && v.ok) {
						setArchiveWs(v.archiveWorkspaceEnabled !== false);
						setArchNotice(t("archiveWsSaved"));
					} else {
						setArchiveWs(!next);
					}
				}, () => {
					setArchiveWs(!next);
					setArchNotice("");
				});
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
			const [ratio, setRatio] = (0, react.useState)("");
			const [ratioDefault, setRatioDefault] = (0, react.useState)(80);
			const [ratioReady, setRatioReady] = (0, react.useState)(false);
			const [ratioNotice, setRatioNotice] = (0, react.useState)(void 0);
			(0, react.useEffect)(() => {
				let live = true;
				fetch("/dshyes/api/settings/compaction-headroom").then((r) => r.json()).then((d) => {
					if (!live) return;
					if (typeof d.ratio === "number") setRatio(String(Math.round(d.ratio * 100)));
					if (typeof d.ratioDefault === "number") setRatioDefault(Math.round(d.ratioDefault * 100));
					setRatioReady(true);
				}, () => {
					if (live) setRatioReady(true);
				});
				return () => {
					live = false;
				};
			}, []);
			const saveRatio = () => {
				const raw = String(ratio).trim();
				const pv = Number(raw);
				if (!raw || !Number.isFinite(pv) || pv < 1 || pv > 99 || Math.floor(pv) !== pv) {
					setRatioNotice({ kind: "error", text: t("compactionRatioInvalid") });
					return;
				}
				setBusy("ratio");
				setRatioNotice(void 0);
				fetch("/dshyes/api/settings/compaction-headroom", {
					method: "PUT",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ thresholdRatio: pv / 100 })
				}).then((r) => r.json()).then((d) => {
					if (d && d.ok === true) {
						if (typeof d.thresholdRatio === "number") setRatio(String(Math.round(d.thresholdRatio * 100)));
						setRatioNotice({ kind: "ok", text: t("saved") + "，重启 DSH 后生效" });
					} else {
						setRatioNotice({ kind: "error", text: t("requestFailed", { error: (d && d.error) || "" }) });
					}
				}, () => {
					setRatioNotice({ kind: "error", text: t("requestFailed", { error: "" }) });
				}).finally(() => {
					setBusy(void 0);
				});
			};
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
						"aria-labelledby": `${baseId}-compactionRatio`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
								className: SettingsTab_module_css_default.cardTitle,
								id: `${baseId}-compactionRatio`,
								children: t("compactionRatioTitle")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: SettingsTab_module_css_default.statusRow,
								children: t("compactionRatioHint")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.field,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
										className: SettingsTab_module_css_default.label,
										htmlFor: `${baseId}-compactionRatioInput`,
										children: t("compactionRatioLabel")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										id: `${baseId}-compactionRatioInput`,
										className: SettingsTab_module_css_default.input,
										type: "number",
										min: "1",
										max: "99",
										step: "1",
										placeholder: String(ratioDefault),
										"aria-label": t("compactionRatioTitle"),
										disabled: !ratioReady,
										value: ratio,
										onChange: (event) => setRatio(event.target.value)
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								className: SettingsTab_module_css_default.primary,
								disabled: !ratioReady || busy === "ratio",
								onClick: saveRatio,
								type: "button",
								children: busy === "ratio" ? t("saving") : t("save")
							}),
							ratioNotice === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: ratioNotice.kind === "ok" ? SettingsTab_module_css_default.noticeOk : SettingsTab_module_css_default.noticeError,
								role: ratioNotice.kind === "ok" ? "status" : "alert",
								children: ratioNotice.text
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: SettingsTab_module_css_default.card,
						"aria-labelledby": `${baseId}-enter`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.cardTitleRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
										className: SettingsTab_module_css_default.cardTitle,
										id: `${baseId}-enter`,
										children: t("enterKeyTitle")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: enterSends ? SettingsTab_module_css_default.badgeOn : SettingsTab_module_css_default.badgeOff,
										children: enterSends ? t("badgeOn") : t("badgeOff")
									})
								]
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
						"aria-labelledby": `${baseId}-archivews`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.cardTitleRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
										className: SettingsTab_module_css_default.cardTitle,
										id: `${baseId}-archivews`,
										children: t("archiveWsTitle")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: archiveWs ? SettingsTab_module_css_default.badgeOn : SettingsTab_module_css_default.badgeOff,
										children: archiveWs ? t("badgeOn") : t("badgeOff")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: SettingsTab_module_css_default.statusRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										children: t("archiveWsHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										role: "switch",
										"aria-checked": archiveWs,
										"aria-label": t("archiveWsTitle"),
										className: SettingsTab_module_css_default.switch,
										disabled: !generalReady,
										onClick: toggleArchiveWs,
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: SettingsTab_module_css_default.switchKnob,
											"aria-hidden": "true"
										})
									})
								]
							}),
							archNotice ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: SettingsTab_module_css_default.noticeOk,
								role: "status",
								children: archNotice
							}) : null
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: SettingsTab_module_css_default.card,
						"aria-labelledby": `${baseId}-tmeet`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.cardTitleRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h4", {
										className: SettingsTab_module_css_default.cardTitle,
										id: `${baseId}-tmeet`,
										children: t("tmeetFeatureTitle")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: tmEnabled ? SettingsTab_module_css_default.badgeOn : SettingsTab_module_css_default.badgeOff,
										children: tmEnabled ? t("tmeetFeatureOn") : t("tmeetFeatureOff")
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: SettingsTab_module_css_default.statusRow,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										children: t("tmeetFeatureHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										"aria-checked": tmEnabled,
										"aria-label": t("tmeetFeatureEnabled"),
										className: SettingsTab_module_css_default.switch,
										disabled: tmBusy || !tmReady,
										onClick: toggleTm,
										role: "switch",
										type: "button",
										children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: SettingsTab_module_css_default.switchKnob,
											"aria-hidden": "true"
										})
									})
								]
							}),
							tmConfirm ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SettingsTab_module_css_default.statusWarn,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: SettingsTab_module_css_default.hint,
										children: t("tmeetFeatureConfirmDesc")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: SettingsTab_module_css_default.passwordRow,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												className: SettingsTab_module_css_default.primary,
												disabled: tmBusy,
												onClick: confirmTmOff,
												type: "button",
												children: tmBusy ? t("saving") : t("tmeetFeatureConfirm")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												className: SettingsTab_module_css_default.secondary,
												disabled: tmBusy,
												onClick: () => setTmConfirm(false),
												type: "button",
												children: t("tmeetFeatureCancel")
											})
										]
									})
								]
							}) : null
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
