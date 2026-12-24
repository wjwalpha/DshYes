/**
 * dshyes sessions API — rename / export / delete / file-content.
 *
 * Session storage lives under ~/.dsh/sessions/<group>/<session>/.
 * Pure vanilla JS. Handlers are exact-path handlers for /dshyes/api/*.
 */

import { existsSync, readFileSync, writeFileSync, readdirSync, statSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

import { readBody } from "../api/read-body.js";

const MIME_BY_EXT = {
  js: "text/javascript", ts: "text/typescript", json: "application/json", md: "text/markdown",
  txt: "text/plain", html: "text/html", css: "text/css", py: "text/x-python",
  mjs: "text/javascript", yml: "text/yaml", yaml: "text/yaml",
};

/** Walk every group dir and return the one that contains `sess`. */
function findSessionDir(sessionsDir, sessionId) {
  const prefix = sessionId.startsWith("session-") ? sessionId : "session-" + sessionId;
  for (const group of readdirSync(sessionsDir)) {
    const groupDir = join(sessionsDir, group);
    try {
      if (!statSync(groupDir).isDirectory()) continue;
    } catch {
      continue;
    }
    for (const sess of readdirSync(groupDir)) {
      if (sess.startsWith(prefix)) {
        return join(groupDir, sess);
      }
    }
  }
  return null;
}

/** GET /dshyes/api/file-content?path=... — serve a file (home/tmp only). */
export const createFileContentHandler = () => async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const filePath = url.searchParams.get("path");
    if (!filePath) { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "missing path" })); return; }
    const resolved = resolve(filePath);
    const home = process.env.HOME || "/home/wjw";
    if (!resolved.startsWith(home) && !resolved.startsWith("/tmp")) {
      res.writeHead(403, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "forbidden path" }));
      return;
    }
    const data = readFileSync(resolved);
    const ext = resolved.split(".").pop()?.toLowerCase() || "";
    const mime = MIME_BY_EXT[ext] || "application/octet-stream";
    res.writeHead(200, { "content-type": mime, "content-length": data.length });
    res.end(data);
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: err.message }));
  }
};

/** POST /dshyes/api/session/rename { sessionId, name } — rewrite session-meta.json. */
export const createSessionRenameHandler = () => async (req, res) => {
  try {
    const body = JSON.parse(await readBody(req));
    const { sessionId, name } = body;
    if (!sessionId || !name) { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "missing sessionId or name" })); return; }
    const sessionsDir = join(homedir(), ".dsh", "sessions");
    if (!existsSync(sessionsDir)) { res.writeHead(404, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "no sessions dir" })); return; }
    const found = findSessionDir(sessionsDir, sessionId);
    let changed = false;
    if (found) {
      const metaFile = join(found, "session-meta.json");
      if (existsSync(metaFile)) {
        const meta = JSON.parse(readFileSync(metaFile, "utf8"));
        meta.name = name;
        writeFileSync(metaFile, JSON.stringify(meta, null, 2));
      }
      changed = true;
    }
    res.writeHead(changed ? 200 : 404, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: changed }));
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: err.message }));
  }
};

/** GET /dshyes/api/session/export?sessionId=... — download the session as JSONL. */
export const createSessionExportHandler = () => async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const sessionId = url.searchParams.get("sessionId");
    if (!sessionId) { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "missing sessionId" })); return; }
    const sessionsDir = join(homedir(), ".dsh", "sessions");
    const found = findSessionDir(sessionsDir, sessionId);
    if (!found) { res.writeHead(404, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "session not found" })); return; }
    const zstdFile = join(found, "session.v4.jsonl.zstd");
    const jsonlFile = join(found, "session.v4.jsonl");
    let data;
    if (existsSync(zstdFile)) {
      data = execFileSync("zstd", ["-dc", zstdFile], { maxBuffer: 64 * 1024 * 1024 });
    } else if (existsSync(jsonlFile)) {
      data = readFileSync(jsonlFile);
    } else {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "no session data file" }));
      return;
    }
    res.writeHead(200, { "content-type": "application/x-ndjson", "content-disposition": `attachment; filename="session-${sessionId}.jsonl"` });
    res.end(data);
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: err.message }));
  }
};

/** POST /dshyes/api/session/delete { sessionId } — delete the session dir. */
export const createSessionDeleteHandler = () => async (req, res) => {
  try {
    const body = JSON.parse(await readBody(req).then((b) => b.toString("utf8")));
    const { sessionId } = body;
    if (!sessionId) { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "missing sessionId" })); return; }
    const sessionsDir = join(homedir(), ".dsh", "sessions");
    const found = findSessionDir(sessionsDir, sessionId);
    if (!found) { res.writeHead(404, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "session not found" })); return; }
    rmSync(found, { recursive: true, force: true });
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: err.message }));
  }
};
