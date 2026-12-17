import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { readBody } from "../api/read-body.js";

export const ASR_SETTINGS_PATH = join(
  process.env.DSH_HOME || join(homedir(), ".dsh"),
  ".dshyes",
  "voice-asr.json",
);

/**
 * Normalize a user-supplied ASR base URL to the /v1 base.
 * The user types the address UP TO /v1 (e.g. http://127.0.0.1:30001/v1);
 * the server derives the concrete endpoints:
 *   models:        {base}/models
 *   transcribe:    {base}/audio/transcriptions
 * A full legacy transcription URL (…/v1/audio/transcriptions) is also accepted
 * and reduced to its /v1 base.
 */
export function asrBaseFromUrl(url) {
  try {
    const u = new URL(url);
    let p = u.pathname.replace(/\/+$/, ""); // strip trailing slashes
    p = p.replace(/\/audio\/transcriptions$/, ""); // legacy full URL
    if (!/\/v1$/.test(p)) p += "/v1";
    u.pathname = p;
    return u.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

/**
 * Read the current ASR config (persisted file only — NO defaults).
 * An empty url means voice input is not configured / disabled.
 */
export function readAsrConfig() {
  let cfg = { url: "", model: "", language: "" };
  if (existsSync(ASR_SETTINGS_PATH)) {
    try { cfg = { url: "", model: "", language: "", ...JSON.parse(readFileSync(ASR_SETTINGS_PATH, "utf8")) }; } catch {}
  }
  return cfg;
}

export const ASR_DEFAULTS = {
  url: "",
  model: "",
  language: "",
};

export const writeAsrConfig = (next) => {
  if (!existsSync(dirname(ASR_SETTINGS_PATH))) mkdirSync(dirname(ASR_SETTINGS_PATH), { recursive: true });
  writeFileSync(ASR_SETTINGS_PATH, JSON.stringify(next, null, 2));
};

export const clearAsrConfig = () => {
  try { unlinkSync(ASR_SETTINGS_PATH); } catch {}
};

/**
 * Strip MOSS json-mode diarization markers so a transcript reads as plain text.
 * Removes timestamp stamps ([0.03], [9.87]) and speaker tags ([S01], [S02]).
 * Only the plain `json` transcript format carries these; other formats pass through.
 */
export function cleanAsrText(text) {
  if (typeof text !== "string" || !text) return text;
  return text
    .replace(/\[(?:\d+(?:\.\d+)?|S\d+)\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** GET/PUT /dshyes/api/asr-settings — voice ASR config. */
export const createAsrSettingsHandler = () => async (req, res) => {
  try {
    if (req.method === "GET") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, ...readAsrConfig() }));
    } else if (req.method === "PUT") {
      const data = JSON.parse((await readBody(req)).toString("utf8"));
      const next = {
        url: String(data.url ?? "").trim(),
        model: String(data.model ?? "").trim(),
        language: String(data.language ?? "").trim(),
      };
      if (!next.url) {
        clearAsrConfig();
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ ok: true, cleared: true }));
        return;
      }
      writeAsrConfig(next);
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, ...next }));
    } else {
      res.writeHead(405, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "Method not allowed" }));
    }
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(err) }));
  }
};

/** GET /dshyes/api/asr-models — enumerate models exposed by the ASR server. */
export const createAsrModelsHandler = () => async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const explicit = url.searchParams.get("url");
  const addr = explicit || readAsrConfig().url;
  const base = addr ? asrBaseFromUrl(addr) : null;
  if (!base) {
    res.writeHead(400, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: explicit ? "invalid address" : "ASR not configured" }));
    return;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const r = await fetch(`${base}/models`, { signal: controller.signal });
    clearTimeout(timer);
    if (!r.ok) {
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: `upstream HTTP ${r.status}` }));
      return;
    }
    const data = await r.json().catch(() => ({}));
    const models = (data.data || []).map((m) => m.id).filter(Boolean);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, models }));
  } catch (err) {
    res.writeHead(502, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: String(err) }));
  }
};

/** POST /dshyes/api/asr — transcribe {audio: base64|webm, language?}. */
export const createAsrHandler = () => async (req, res) => {
  try {
    const data = JSON.parse((await readBody(req)).toString("utf8"));
    const cfg = readAsrConfig();
    const url = data.url || cfg.url;
    const model = data.model || cfg.model;
    const language = data.language || cfg.language || "";
    const base = url ? asrBaseFromUrl(url) : null;
    if (!base) {
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "ASR address is not configured" }));
      return;
    }
    if (!data.audio) {
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "missing audio" }));
      return;
    }
    const buf = Buffer.from(data.audio, "base64");
    // 转写格式：默认 json（对话输入走这条，清洗标记）；会议等场景可显式要 verbose_json/srt/vtt
    const responseFormat = String(data.responseFormat || "json");
    const fd = new FormData();
    fd.append("file", new Blob([buf], { type: "audio/webm" }), "recording.webm");
    fd.append("model", model || "");
    fd.append("response_format", responseFormat);
    if (language) fd.append("language", language);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    const r = await fetch(`${base}/audio/transcriptions`, { method: "POST", body: fd, signal: controller.signal });
    clearTimeout(timer);
    if (!r.ok) {
      const errText = await r.text().catch(() => "");
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: `cannot reach address: ${base} (HTTP ${r.status})`, detail: errText.slice(0, 300) }));
      return;
    }
    // 读取响应体：json/verbose_json 为对象，text/srt/vtt 为纯文本
    const body = await r.text().catch(() => "");
    let out = null;
    try { out = JSON.parse(body); } catch { out = null; }
    // 判断：仅当 json 转写格式才清洗 [时间]/[Sxx] 标记；其他格式原样返回
    const isJsonTranscript = out && typeof out === "object" && typeof out.text === "string";
    const text = isJsonTranscript
      ? (responseFormat === "json" ? cleanAsrText(out.text) : out.text)
      : body;
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, text }));
  } catch (err) {
    res.writeHead(502, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: String(err) }));
  }
};
