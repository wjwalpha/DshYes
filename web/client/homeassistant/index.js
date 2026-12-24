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
