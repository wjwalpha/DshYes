import { existsSync, readFileSync, writeFileSync } from "node:fs";

/**
 * Parse the llm-pi-ai providers from the array-format cordis.patch.yml.
 * @param {string} yml
 * @returns {object} map of route → profile
 */
export function parsePiAiProviders(yml) {
  const lines = yml.split("\n");
  const providers = {};

  let inEntry = false; // inside a "- id: ..." entry
  let entryId = null;
  let inConfig = false;
  let inProviders = false;
  let currentRoute = null;
  let currentProfile = null;
  let inModels = false;
  let currentModel = null;
  let inModelField = null; // which model sub-field we're in (e.g. "input", "reasoningEfforts")

  for (const line of lines) {
    // New top-level array entry
    if (/^- id:\s*(\S+)/.test(line)) {
      // Save previous entry's last model + provider
      if (currentModel && currentProfile?.models) currentProfile.models.push(currentModel);
      if (currentRoute && currentProfile) providers[currentRoute] = currentProfile;
      currentRoute = null;
      currentProfile = null;
      inModels = false;
      currentModel = null;
      inModelField = null;

      const m = line.match(/^- id:\s*(\S+)/);
      entryId = m ? m[1] : null;
      inEntry = entryId === "llm-pi-ai";
      inConfig = false;
      inProviders = false;
      continue;
    }

    if (!inEntry) continue;

    // config: line (2-space indent under the entry)
    if (/^  config:\s*$/.test(line)) {
      inConfig = true;
      continue;
    }

    if (!inConfig) continue;

    // providers: line (4-space indent under config)
    if (/^    providers:\s*$/.test(line)) {
      inProviders = true;
      continue;
    }

    if (!inProviders) continue;

    // Provider route (6-space indent)
    const routeMatch = line.match(/^      ([a-z][a-z0-9-]*):\s*$/);
    if (routeMatch) {
      if (currentModel && currentProfile?.models) currentProfile.models.push(currentModel);
      if (currentRoute && currentProfile) providers[currentRoute] = currentProfile;
      currentRoute = routeMatch[1];
      currentProfile = {};
      inModels = false;
      currentModel = null;
      inModelField = null;
      continue;
    }

    if (!currentProfile) continue;

    // Provider field (8-space indent)
    const fieldMatch = line.match(/^        (\w+):\s*(.*)$/);
    if (fieldMatch) {
      const key = fieldMatch[1];
      const raw = fieldMatch[2].trim();

      // models: starts the models array
      if (key === "models" && raw === "") {
        if (currentModel) currentProfile.models.push(currentModel);
        inModels = true;
        currentProfile.models = currentProfile.models || [];
        currentModel = null;
        inModelField = null;
        continue;
      }

      if (currentModel && currentProfile.models) currentProfile.models.push(currentModel);
      inModels = false;
      currentModel = null;
      inModelField = null;

      // Parse scalar value
      let value = raw;
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      } else if (/^\d+$/.test(value)) {
        value = parseInt(value, 10);
      } else if (value === "true") {
        value = true;
      } else if (value === "false") {
        value = false;
      }
      currentProfile[key] = value;
      continue;
    }

    // Model item start (10-space indent, "- id: ...")
    if (inModels) {
      const modelStart = line.match(/^          - (\w+):\s*(.*)$/);
      if (modelStart) {
        // Save previous model
        if (currentModel && currentProfile.models) currentProfile.models.push(currentModel);
        currentModel = {};
        const key = modelStart[1];
        let value = modelStart[2].trim();
        if (/^\d+$/.test(value)) value = parseInt(value, 10);
        currentModel[key] = value;
        inModelField = null;
        continue;
      }

      // Model field (12-space indent)
      const modelField = line.match(/^            (\w+):\s*(.*)$/);
      if (modelField && currentModel) {
        const key = modelField[1];
        const raw = modelField[2].trim();

        // Empty value: could be an array (input:) or a nested object (reasoningEfforts:, compat:)
        if (raw === "") {
          currentModel[key] = []; // default to array; will be replaced if nested objects appear
          inModelField = key;
          continue;
        }

        // Scalar
        let value = raw;
        if (/^\d+$/.test(value)) value = parseInt(value, 10);
        else if (value === "true") value = true;
        else if (value === "false") value = false;
        currentModel[key] = value;
        inModelField = null;
        continue;
      }

      // Array item (14-space indent, "- text")
      const arrayItem = line.match(/^              - (.*)$/);
      if (arrayItem && inModelField && currentModel) {
        const arr = currentModel[inModelField];
        if (Array.isArray(arr)) {
          let v = arrayItem[1].trim();
          if (v.startsWith('"') || v.startsWith("'")) v = v.slice(1, -1);
          arr.push(v);
        }
        continue;
      }

      // Nested object item (14-space indent, "key: value") — reasoningEfforts, compat
      const nestedItem = line.match(/^              (\w+):\s*(.*)$/);
      if (nestedItem && inModelField && currentModel) {
        const parentKey = inModelField;
        if (Array.isArray(currentModel[parentKey])) currentModel[parentKey] = {};
        let value = nestedItem[2].trim();
        if (/^\d+$/.test(value)) value = parseInt(value, 10);
        else if (value === "true") value = true;
        else if (value === "false") value = false;
        currentModel[parentKey][nestedItem[1]] = value;
        continue;
      }
    }
  }

  // Save last
  if (currentModel && currentProfile?.models) currentProfile.models.push(currentModel);
  if (currentRoute && currentProfile) providers[currentRoute] = currentProfile;
  return providers;
}

/**
 * Write a provider profile to the llm-pi-ai entry in cordis.patch.yml.
 * Replaces the existing provider block or appends a new one.
 * @param {string} ymlPath
 * @param {object} profile - { route, api, baseURL, maxRequestImages, models, displayName, apiKeyEnv }
 */
export function writePiAiProvider(ymlPath, profile) {
  let yml = existsSync(ymlPath) ? readFileSync(ymlPath, "utf8") : "";
  const lines = yml.split("\n");

  const block = buildProviderYaml(profile);

  let result = replaceOrInsertProvider(lines, profile.route, block);
  writeFileSync(ymlPath, result.join("\n"));
}

/** Build a YAML block (array of lines) for a provider profile, matching the existing indent. */
export function buildProviderYaml(profile) {
  const lines = [];
  lines.push(`      ${profile.route}:`);
  if (profile.apiKeyEnv) lines.push(`        apiKeyEnv: ${profile.apiKeyEnv}`);
  if (profile.displayName) lines.push(`        displayName: "${profile.displayName}"`);
  lines.push(`        api: ${profile.api}`);
  lines.push(`        baseURL: ${profile.baseURL}`);
  if (profile.maxRequestImages) lines.push(`        maxRequestImages: ${profile.maxRequestImages}`);
  if (profile.models && profile.models.length > 0) {
    lines.push(`        models:`);
    for (const m of profile.models) {
      lines.push(`          - id: ${m.id}`);
      if (m.name) lines.push(`            name: ${m.name}`);
      if (m.input && m.input.length > 0) {
        lines.push(`            input:`);
        for (const i of m.input) lines.push(`              - ${i}`);
      }
      if (m.contextWindow) lines.push(`            contextWindow: ${m.contextWindow}`);
      if (m.maxTokens) lines.push(`            maxTokens: ${m.maxTokens}`);
      if (m.reasoningEfforts && Object.keys(m.reasoningEfforts).length > 0) {
        lines.push(`            reasoningEfforts:`);
        for (const [k, v] of Object.entries(m.reasoningEfforts)) {
          lines.push(`              ${k}: ${v}`);
        }
      }
      if (m.compat) {
        lines.push(`            compat:`);
        for (const [k, v] of Object.entries(m.compat)) {
          lines.push(`              ${k}: ${v}`);
        }
      }
    }
  }
  return lines;
}

/**
 * Replace or insert a provider block in the llm-pi-ai entry.
 * The provider block lives at 6-space indent (route) / 8-space (fields) /
 * 10-space (model items) / 12-space (model fields) / 14-space (array items).
 */
export function replaceOrInsertProvider(lines, route, newBlock) {
  // Find the llm-pi-ai entry
  let entryStart = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^- id:\s*llm-pi-ai\b/.test(lines[i])) {
      entryStart = i;
      break;
    }
  }

  if (entryStart === -1) {
    // No llm-pi-ai entry — append a new one at the end
    const entry = [
      "- id: llm-pi-ai",
      `  name: "@deepseek-ai/dsh-llm-pi-ai"`,
      "  config:",
      "    providers:",
      ...newBlock,
    ];
    return [...lines, ...entry];
  }

  // Find the existing provider block within this entry
  let providerStart = -1;
  let providerEnd = -1;

  // Walk forward from entryStart to find the route at 6-space indent
  for (let i = entryStart; i < lines.length; i++) {
    // End of this entry: next top-level "- id:" line
    if (i > entryStart && /^- id:\s*/.test(lines[i])) break;

    const m = lines[i].match(/^      ([a-z][a-z0-9-]*):\s*$/);
    if (m && m[1] === route) {
      providerStart = i;
      // Find end: next 6-space-indent route or end of entry
      for (let j = i + 1; j < lines.length; j++) {
        if (/^- id:\s*/.test(lines[j])) {
          providerEnd = j;
          break;
        }
        if (/^      [a-z][a-z0-9-]*:\s*$/.test(lines[j])) {
          providerEnd = j;
          break;
        }
      }
      if (providerEnd === -1) {
        // End of entry
        for (let j = i + 1; j < lines.length; j++) {
          if (/^- id:\s*/.test(lines[j])) {
            providerEnd = j;
            break;
          }
        }
        if (providerEnd === -1) providerEnd = lines.length;
      }
      break;
    }
  }

  if (providerStart !== -1) {
    // Replace existing
    return [...lines.slice(0, providerStart), ...newBlock, ...lines.slice(providerEnd)];
  }

  // Insert new: find the "    providers:" line and add after existing providers
  let insertAt = -1;
  for (let i = entryStart; i < lines.length; i++) {
    if (/^- id:\s*/.test(lines[i]) && i > entryStart) break; // end of entry
    if (/^    providers:\s*$/.test(lines[i])) {
      insertAt = i + 1;
      // Skip existing provider entries (6-space indent routes)
      while (insertAt < lines.length && /^      [a-z][a-z0-9-]*:\s*$/.test(lines[insertAt])) {
        // Find end of this provider
        let j = insertAt + 1;
        while (j < lines.length && !/^- id:\s*/.test(lines[j]) && !/^      [a-z][a-z0-9-]*:\s*$/.test(lines[j])) j++;
        insertAt = j;
      }
      break;
    }
  }

  if (insertAt === -1) {
    // No providers: line — add it after config:
    let configAt = -1;
    for (let i = entryStart; i < lines.length; i++) {
      if (/^- id:\s*/.test(lines[i]) && i > entryStart) break;
      if (/^  config:\s*$/.test(lines[i])) {
        configAt = i + 1;
        break;
      }
    }
    if (configAt === -1) configAt = entryStart + 3;
    lines.splice(configAt, 0, "    providers:");
    insertAt = configAt + 1;
  }

  return [...lines.slice(0, insertAt), ...newBlock, ...lines.slice(insertAt)];
}

// ─── API handlers (provider-editor feature) ────────────────────────────────

import { existsSync as _existsSync, readFileSync as _readFileSync, mkdirSync as _mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { readBody } from "../api/read-body.js";

// Re-export deps that the module body uses (already imported at top for parse).
const _exists = _existsSync;
const _read = _readFileSync;

/**
 * GET /dshyes/api/settings → parse cordis.patch.yml, return { providers }.
 * PUT merges a single profile (partial update or full replace).
 */
export const createSettingsHandler = () => async (req, res) => {
  const dshHome = process.env.DSH_HOME || join(homedir(), ".dsh");
  const ymlPath = join(dshHome, "profiles", "web", "cordis.patch.yml");

  try {
    if (req.method === "GET") {
      if (!_exists(ymlPath)) {
        res.writeHead(404, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "cordis.patch.yml not found" }));
        return;
      }
      const yml = _read(ymlPath, "utf8");
      const providers = parsePiAiProviders(yml);
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, providers }));
    } else if (req.method === "PUT") {
      const body = await readBody(req);
      const data = JSON.parse(body.toString("utf8"));
      // Support both {route, profile: {...}} and flat {route, baseURL, ...}
      const profile = data.profile && data.route
        ? Object.assign({ route: data.route }, data.profile)
        : data;
      if (!profile.route) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "route is required" }));
        return;
      }
      if (!profile.baseURL) {
        // Partial update (e.g. model-editor's maxRequestImages): merge the
        // provided fields into the EXISTING entry at write time. A full
        // replace from the client's just-read snapshot clobbered the
        // native model page's concurrent save (same file, same entry) —
        // the user saw their save revert ("点保存无效").
        const ymlText = _exists(ymlPath) ? _read(ymlPath, "utf8") : "";
        const existing = (parsePiAiProviders(ymlText) || {})[profile.route];
        if (!existing) {
          res.writeHead(400, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "provider entry not found: " + profile.route + " (provide baseURL to create it)" }));
          return;
        }
        // Carry the route: writePiAiProvider/buildProviderYaml address the
        // block by profile.route.
        const merged = Object.assign({ route: profile.route }, existing);
        for (const k of Object.keys(profile)) {
          if (k !== "route") merged[k] = profile[k];
        }
        // Sync model-level compat.supportsDeveloperRole with the
        // reasoningEfforts the native save just flushed into the file.
        const models = Array.isArray(merged.models) ? merged.models : [];
        const anyReasoning = models.some(function (m) {
          return m && m.reasoningEfforts && typeof m.reasoningEfforts === "object" &&
            Object.keys(m.reasoningEfforts).length > 0;
        });
        for (const m of models) {
          if (!m) continue;
          if (anyReasoning) {
            m.compat = Object.assign({}, m.compat, { supportsDeveloperRole: false });
          } else if (m.compat) {
            delete m.compat.supportsDeveloperRole;
            if (Object.keys(m.compat).length === 0) delete m.compat;
          }
        }
        writePiAiProvider(ymlPath, merged);
      } else {
        writePiAiProvider(ymlPath, profile);
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, message: "Provider config written" }));
    } else {
      res.writeHead(405, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "Method not allowed" }));
    }
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(err) }));
  }
};

/** GET /dshyes/api/probe-model?url=<baseURL> → { ok, info }. Server-side stand-in for the browser-direct probe. */
export const createProbeModelHandler = () => async (req, res) => {
  try {
    const q = new URL(req.url, "http://x").searchParams;
    const url = (q.get("url") || "").trim();
    if (!url) {
      res.writeHead(400, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "url is required" }));
      return;
    }
    // Strip a trailing /v1 (and any trailing slash) to reach the server root.
    const root = url.replace(/\/+$/, "").replace(/\/v1$/i, "");
    let r;
    try {
      r = await fetch(root + "/get_model_info", { signal: AbortSignal.timeout(8000) });
    } catch {
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "cannot reach server: " + root }));
      return;
    }
    if (!r.ok) {
      res.writeHead(502, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: "server returned HTTP " + r.status + " at: " + root }));
      return;
    }
    const info = await r.json();
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, info }));
  } catch (err) {
    res.writeHead(502, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: String(err) }));
  }
};
