/**
 * Home Assistant client (REST + WebSocket) — ported from
 * dsh-smarthome (MIT). Dependency-free: plain JSON over fetch.
 */

export class HomeAssistantError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "HomeAssistantError";
    this.status = status;
  }
}

export class HomeAssistantClient {
  constructor(baseUrl, token, timeoutMs = 15000, resolveToken) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.token = token;
    this.timeoutMs = timeoutMs;
    this.resolveToken = resolveToken;
  }

  get configured() {
    return this.token.length > 0 || this.resolveToken !== undefined;
  }

  async tokenFor() {
    if (this.resolveToken) return (await this.resolveToken()) ?? "";
    return this.token;
  }

  async request(path, init = {}, read = "json") {
    const token = await this.tokenFor();
    if (!token) {
      throw new HomeAssistantError(
        "dsh-smarthome is not configured: no Home Assistant token. " +
          "Set `haToken` in the dshyes general settings (or `tokenEnv`), then restart dsh."
      );
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          ...init.headers,
        },
        signal: controller.signal,
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        const detail = body ? `: ${body.slice(0, 300)}` : "";
        throw new HomeAssistantError(
          `Home Assistant ${res.status} ${res.statusText}${detail}`,
          res.status
        );
      }
      if (read === "text") return await res.text();
      return await res.json();
    } catch (err) {
      if (err instanceof HomeAssistantError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new HomeAssistantError(
          `Home Assistant request timed out after ${this.timeoutMs}ms: ${path}`
        );
      }
      throw new HomeAssistantError(
        `Home Assistant request failed: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /** `GET /api/` — Home Assistant answers `{"message":"API running."}` when reachable. */
  async health() {
    const body = await this.request("/api/");
    if (typeof body === "string") return body;
    if (body && typeof body === "object") {
      const message = body.message;
      if (typeof message === "string") return message;
    }
    return JSON.stringify(body);
  }

  /** `GET /api/config` — instance name, version, timezone, unit system. */
  getConfig() {
    return this.request("/api/config");
  }

  /** `GET /api/states` — every entity state. */
  getStates() {
    return this.request("/api/states");
  }

  /** `GET /api/states/<entity_id>` — one entity state. */
  getState(entityId) {
    return this.request(`/api/states/${encodeURIComponent(entityId)}`);
  }

  /**
   * `POST /api/services/<domain>/<service>`.
   * `target` (entity_id / area_id / device_id) and `data` merge into one body.
   */
  callService(domain, service, target, data) {
    return this.request(`/api/services/${encodeURIComponent(domain)}/${encodeURIComponent(service)}`, {
      method: "POST",
      body: JSON.stringify({ ...target, ...data }),
    });
  }

  /** `GET /api/history/period/<start>` — one array of state timelines per entity. */
  async getHistory(options = {}) {
    const start = options.start ?? new Date(Date.now() - 3600_000).toISOString();
    const query = new URLSearchParams();
    if (options.end) query.set("end", options.end);
    if (options.entityId) query.set("filter_entity_id", options.entityId);
    query.set("minimal_response", "");
    const qs = query.toString();
    const path = `/api/history/period/${encodeURIComponent(start)}${qs ? `?${qs}` : ""}`;
    return this.request(path);
  }

  /** `POST /api/template` — Jinja2 rendering; response is plain text, not JSON. */
  renderTemplate(template) {
    return this.request("/api/template", {
      method: "POST",
      body: JSON.stringify({ template }),
    }, "text");
  }
}

export class HomeAssistantWsClient {
  constructor(baseUrl, token, options, resolveToken) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.token = token;
    this.options = options;
    this.resolveToken = resolveToken;
    this.socket = null;
    this.pending = new Map();
    this.nextId = 1;
    this.disposed = false;
    this.reconnectDelay = 1000;
    this.reconnectTimer = null;
    this.status = "disconnected";
    this.events = [];
  }

  async tokenFor() {
    if (this.resolveToken) return (await this.resolveToken()) ?? "";
    return this.token;
  }

  /** Open the socket (no-op when disabled or unavailable). */
  async start() {
    if (this.disposed) return;
    if (!this.options.enabled) {
      this.status = "disconnected";
      return;
    }
    if (typeof WebSocket === "undefined") {
      this.status = "unavailable";
      return;
    }
    if (this.socket && this.socket.readyState < 2) return; // already open/connecting

    const token = await this.tokenFor();
    const wsUrl = `${this.baseUrl.replace(/^http/, "ws")}/api/websocket`;
    const socket = new WebSocket(wsUrl);
    this.socket = socket;
    this.status = "connecting";

    socket.addEventListener("open", () => {
      socket.send(JSON.stringify({ type: "auth", access_token: token }));
    });
    socket.addEventListener("message", (event) => {
      this.onMessage(event.data, token);
    });
    socket.addEventListener("close", () => {
      if (this.socket === socket) this.socket = null;
      if (this.status !== "unavailable") this.status = "disconnected";
      // Fail pending requests fast instead of leaving them to their 8s timeout:
      // a dropped connection cannot answer them.
      for (const pending of this.pending.values()) {
        clearTimeout(pending.timer);
        pending.reject(new HomeAssistantError("Home Assistant WebSocket connection closed"));
      }
      this.pending.clear();
      this.scheduleReconnect();
    });
    socket.addEventListener("error", () => {
      // 'close' follows; nothing to do here.
    });
  }

  onMessage(raw, token) {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    if (msg.type === "auth_required") {
      this.socket?.send(JSON.stringify({ type: "auth", access_token: token }));
      return;
    }
    if (msg.type === "auth_ok") {
      this.status = "connected";
      this.reconnectDelay = 1000;
      this.socket?.send(JSON.stringify({ id: this.nextId++, type: "subscribe_events", event_type: "state_changed" }));
      return;
    }
    if (msg.type === "auth_invalid" || msg.type === "auth_failed") {
      this.status = "disconnected";
      return;
    }
    if (msg.type === "pong") return;
    if (msg.type === "ping") {
      this.socket?.send(JSON.stringify({ type: "pong" }));
      return;
    }
    if (msg.type === "event") {
      if (msg.event?.event_type === "state_changed") {
        const data = msg.event.data ?? {};
        const entityId = typeof data.entity_id === "string" ? data.entity_id : "";
        const newState = data.new_state;
        const oldState = data.old_state;
        if (entityId && newState?.state != null) {
          const change = {
            entity_id: entityId,
            state: newState.state,
            old_state: oldState?.state ?? null,
            last_changed: newState.last_changed ?? new Date().toISOString(),
          };
          this.events.push(change);
          if (this.events.length > this.options.bufferSize) this.events.shift();
          this.options.onEvent?.(change);
        }
      }
      return;
    }
    // Request/response correlation (e.g. config/area_registry/list).
    if (typeof msg.id === "number") {
      const pending = this.pending.get(msg.id);
      if (pending) {
        this.pending.delete(msg.id);
        clearTimeout(pending.timer);
        if (msg.success) pending.resolve(msg.result);
        else pending.reject(new HomeAssistantError(`Home Assistant WebSocket error: ${JSON.stringify(msg.result)}`));
      }
    }
  }

  scheduleReconnect() {
    if (this.disposed || this.reconnectTimer || !this.options.enabled) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.disposed) return;
      void this.start();
    }, this.reconnectDelay);
    this.reconnectDelay = Math.min(this.reconnectDelay * 2, 30000);
  }

  /** Query the area registry over the socket (HA WebSocket API). */
  listAreas() {
    return this.request("config/area_registry/list");
  }

  /** Query the device registry over the socket (HA WebSocket API). */
  async listDevices() {
    const devices = await this.request("config/device_registry/list");
    return devices.map((d) => ({
      id: d.id,
      name: d.name_by_user ?? d.name ?? d.id,
      ...(d.area_id ? { area_id: d.area_id } : {}),
    }));
  }

  request(type, timeoutMs = 8000) {
    if (this.status === "unavailable") {
      return Promise.reject(new HomeAssistantError(
        "dsh-smarthome: WebSocket is unavailable in this Node runtime (needs the built-in WebSocket, Node ≥ 22)."
      ));
    }
    if (this.status !== "connected" || !this.socket || this.socket.readyState !== 1) {
      return Promise.reject(new HomeAssistantError(
        "dsh-smarthome: WebSocket is not connected to Home Assistant (is it running? check ha_health)."
      ));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new HomeAssistantError(`Home Assistant WebSocket request "${type}" timed out after ${timeoutMs}ms`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.socket?.send(JSON.stringify({ id, type }));
    });
  }

  /** Close the socket and stop reconnecting. */
  dispose() {
    this.disposed = true;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(new HomeAssistantError("dsh-smarthome: WebSocket disposed"));
    }
    this.pending.clear();
    if (this.socket) this.socket.close();
    this.socket = null;
  }
}
