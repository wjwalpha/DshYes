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
