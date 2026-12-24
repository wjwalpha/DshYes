		function initModelEditor() {
			var MK = "dshyes-enh";
			var configLoaded = false;
			var configMaxImages = 0;
			var headroomDefault = 65536;
			var headroomModels = [];
			var headroomLoaded = false;
			var headroomFetchedAt = 0;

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

			function eachImageCheckbox(fn) {
				var labels = $$("label");
				for (var i = 0; i < labels.length; i++) {
					if (labels[i].textContent.trim() !== "图片") continue;
					var cb = labels[i].querySelector("input[type='checkbox']");
					if (!cb) {
						var sib = labels[i].previousElementSibling;
						if (sib && sib.tagName === "INPUT" && sib.type === "checkbox") cb = sib;
					}
					if (cb) fn(cb);
				}
			}

			function injectImageCount() {
				// 每个展开的模型卡各注入一个「数量」，去重只看本行容器，不全局
				eachImageCheckbox(function (imgCb) {
					var imgLabel = imgCb.closest("label");
					var row = (imgLabel && imgLabel.parentElement) || imgCb.parentElement;
					var existing = row.querySelector("." + MK + "_imgCnt");
					if (existing) {
						var oldInp = existing.querySelector("." + MK + "_imgCntIn");
						if (oldInp) {
							existing.style.display = imgCb.checked ? "inline-flex" : "none";
							return;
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
					if (imgLabel) row.insertBefore(wrapper, imgLabel.nextSibling);
					else row.appendChild(wrapper);
					// maxRequestImages 是全局值：改一个「数量」镜像到其余
					input.addEventListener("input", function () {
						var all = $$("." + MK + "_imgCntIn");
						for (var k = 0; k < all.length; k++) {
							if (all[k] !== input) all[k].value = input.value;
						}
					});
					function sync() {
						wrapper.style.display = imgCb.checked ? "inline-flex" : "none";
					}
					imgCb.addEventListener("change", sync);
					sync();
				});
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

			// ── headroom (compaction headroomTokens) ──────────────────────
			function fetchHeadroom() {
				return fetch("/dshyes/api/settings/compaction-headroom")
					.then(function (r) { return r.json(); })
					.then(function (d) {
						if (d && d.ok) {
							headroomDefault = (typeof d.default === "number") ? d.default : 65536;
							headroomModels = d.models || [];
							headroomLoaded = true;
							headroomFetchedAt = Date.now();
						}
					})
					.catch(function () { /* keep defaults */ });
			}

			function lookupHeadroom(modelId) {
				if (!modelId) return null;
				for (var i = 0; i < headroomModels.length; i++) {
					if (headroomModels[i].model === modelId) return headroomModels[i].headroomTokens;
				}
				return null;
			}

			function findModelId(scope) {
				var root = scope || document;
				var labels = $$("label", root);
				for (var i = 0; i < labels.length; i++) {
					if ((labels[i].textContent || "").indexOf("模型 ID") !== -1) {
						var inp = labels[i].querySelector("input");
						if (inp && inp.value && inp.value.trim()) return inp.value.trim();
					}
				}
				// 展开态的 id 输入框没有可见 label 文本，只有 aria-label="模型 ID N"
				var inputs = $$("input[aria-label]", root);
				for (var j = 0; j < inputs.length; j++) {
					var al = inputs[j].getAttribute("aria-label") || "";
					if (al.indexOf("模型 ID") !== -1 && inputs[j].value && inputs[j].value.trim()) {
						return inputs[j].value.trim();
					}
				}
				var sum = root.querySelector("[class*='modelSummaryId']");
				if (sum && sum.textContent.trim()) return sum.textContent.trim();
				return "";
			}

			// 向上找到「恰好含一个最大输出 label」的祖先 = 一张展开的模型卡
			function cardScope(el) {
				var node = el;
				var best = null;
				while (node && node !== document.body) {
					var labs = $$("label", node);
					var count = 0;
					for (var i = 0; i < labs.length; i++) {
						if ((labs[i].textContent || "").indexOf("最大输出") !== -1) count++;
					}
					if (count === 1) best = node;
					else if (count > 1) break;
					node = node.parentElement;
				}
				return best || el;
			}

			function injectHeadroom() {
				// 遍历所有「最大输出」label：每张展开的卡各注入一个 headroom
				var labels = $$("label");
				for (var i = 0; i < labels.length; i++) {
					if ((labels[i].textContent || "").indexOf("最大输出") === -1) continue;
					var maxLab = labels[i];
					var container = maxLab.parentElement;
					if (!container) continue;
					var existing = container.querySelector("." + MK + "_headroom");
					if (existing) {
						var hrInp = existing.querySelector("." + MK + "_headroomIn");
						if (hrInp && headroomLoaded && !hrInp.dataset.userDirty) {
							var mid = findModelId(cardScope(maxLab)) || findModelId(document);
							hrInp.placeholder = String(headroomLoaded ? headroomDefault : 65536);
							if (mid) {
								var v = lookupHeadroom(mid);
								hrInp.value = v === null || v === undefined ? "" : String(v);
							}
						}
						continue;
					}
					var clone = maxLab.cloneNode(true);
					// 标记类必须在克隆体上，去重检查靠它找到已注入的字段
					clone.className = (clone.className ? clone.className + " " : "") + MK + "_headroom";
					var span = clone.querySelector("span");
					if (span) span.textContent = "headroom";
					var inp = clone.querySelector("input");
					if (!inp) continue;
					inp.className = (inp.className ? inp.className + " " : "") + MK + "_headroomIn";
					inp.value = "";
					inp.placeholder = String(headroomLoaded ? headroomDefault : 65536);
					inp.title = "压缩触发前为模型输出预留的 token 空间；留空 = 用默认值 " + (headroomLoaded ? headroomDefault : 65536);
					var mid0 = findModelId(cardScope(maxLab));
					var v0 = lookupHeadroom(mid0);
					inp.value = (v0 !== null && v0 !== undefined) ? String(v0) : "";
					inp.addEventListener("input", function () { inp.dataset.userDirty = "1"; });
					container.insertBefore(clone, maxLab.nextSibling);
					container.style.gridTemplateColumns = "repeat(3, minmax(0,1fr))";
					container.style.columnGap = "16px";
				}
			}

			function saveHeadroomFields() {
				var inputs = $$("." + MK + "_headroomIn");
				if (inputs.length === 0) return;
				for (var i = 0; i < inputs.length; i++) {
					(function (hrInp) {
						var row = cardScope(hrInp);
						var mid = findModelId(row) || findModelId(document);
						if (!mid) { toast("headroom 保存失败：找不到模型 ID"); return; }
						var raw = (hrInp.value || "").trim();
						var val = null;
						if (raw !== "") {
							val = parseInt(raw, 10);
							if (!isFinite(val) || val < 0) {
								toast("headroom 必须是非负整数（留空 = 默认）");
								return;
							}
						}
						fetch("/dshyes/api/settings/llm-pi-ai")
							.then(function (r) { return r.json(); })
							.then(function (d) {
								if (!d || !d.ok || !d.providers) throw new Error("no providers");
								var k = Object.keys(d.providers);
								if (k.length === 0) throw new Error("no routes");
								return new Promise(function (resolve) { setTimeout(resolve, 800); }).then(function () {
									return fetch("/dshyes/api/settings/compaction-headroom", {
										method: "PUT",
										headers: { "Content-Type": "application/json" },
										body: JSON.stringify({ provider: k[0], model: mid, headroomTokens: val }),
									});
								});
							})
							.then(function (r) { return r.json(); })
							.then(function (d) {
								if (d && d.ok) {
									hrInp.dataset.userDirty = "";
									// 立刻把已保存值写回输入框，不等下一次 tick
									hrInp.value = val === null ? "" : String(val);
									hrInp.placeholder = String(headroomDefault);
									fetchHeadroom().then(function () {
										toast((val === null ? "headroom 已清除" : "headroom 已保存: " + val) + "（重启 DSH 后生效）");
									});
								} else {
									toast("headroom 保存失败: " + ((d && d.error) || "?"));
								}
							})
							.catch(function (e) {
								toast("headroom 保存失败: " + e);
							});
					})(inputs[i]);
				}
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
				var imgInputs = $$("." + MK + "_imgCntIn");
				for (var q = 0; q < imgInputs.length; q++) {
					if (hasImg && maxImages) imgInputs[q].value = String(maxImages);
				}
				if (imgInputs.length && hasImg && maxImages) msgs.push("数量: " + maxImages);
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
										var inps = $$("." + MK + "_imgCntIn");
										for (var q = 0; q < inps.length; q++) {
											if (cfg.maxImages) inps[q].value = String(cfg.maxImages);
										}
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
					injectHeadroom();
					// 编辑器可见时，数据超过 5s 自动重取，保证重开页面/外部改动后显示新值
					if (headroomLoaded && Date.now() - headroomFetchedAt > 5000) fetchHeadroom();
					var inps = $$("." + MK + "_imgCntIn");
					for (var q = 0; q < inps.length; q++) {
						var inp = inps[q];
						if (!inp.dataset.filled && configLoaded && configMaxImages) {
							inp.value = String(configMaxImages);
							inp.dataset.filled = "1";
						}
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
						var inps = $$("." + MK + "_imgCntIn");
						for (var q = 0; q < inps.length; q++) {
							var inp = inps[q];
							if (configMaxImages) {
								inp.value = String(configMaxImages);
								inp.dataset.filled = "1";
							}
						}
					})
					.catch(function () {
						configLoaded = true;
					});
				fetchHeadroom();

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
					var imgInps = $$("." + MK + "_imgCntIn");
					for (var q = 0; q < imgInps.length; q++) {
						var val = parseInt(imgInps[q].value, 10);
						if (val && val >= 1) { saveMaxImages(val); break; }
					}
					saveHeadroomFields();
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
