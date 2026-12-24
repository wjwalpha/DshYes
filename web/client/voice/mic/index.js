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
