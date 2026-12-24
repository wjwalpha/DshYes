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
  // Cascade: when the model list changes, drop compaction modelPolicies
  // entries for models no longer listed — deleting a model otherwise leaves
  // an orphan headroom policy behind (it never matches again).
  if (Array.isArray(profile.models)) {
    try {
      let yml2 = result.join("\n");
      const keep = new Set(profile.models.map((m) => m && m.id).filter(Boolean));
      for (const entry of parseCompactionHeadroom(yml2).models) {
        if (entry.provider !== profile.route || !entry.model || keep.has(entry.model)) continue;
        yml2 = setCompactionModelHeadroom(yml2, entry.provider, entry.model, null);
      }
      result = yml2.split("\n");
    } catch { /* cleanup is best-effort; provider write must not fail */ }
  }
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

// ── compaction headroom: per-model headroomTokens in the NATIVE
//    compaction-basic (@deepseek-ai/dsh-compaction-basic) row. dsh 0.3 owns
//    compaction natively; the old third-party policy-engine plugin is dead.
//    Stored in cordis.patch.yml as config.modelPolicies[] entries:
//      modelPolicies:
//        - provider: <route>
//          model: <model id>
//          headroomTokens: <n>
//    The engine resolves modelPolicies over top-level defaults per field; an
//    absent entry inherits. The official default is 65536.

const COMPACTION_ENTRY = "compaction-basic";
const DEFAULT_HEADROOM_TOKENS = 65536;
const DEFAULT_THRESHOLD_RATIO = 0.8;

function _indent(line) {
  return line.length - line.trimStart().length;
}

function _unquote(s) {
  s = String(s).trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function _scalar(v) {
  const s = String(v).trim();
  return /^[\w.\-/:]+$/.test(s) ? s : JSON.stringify(s);
}

/** Line range [start, end) of the top-level `- id: <entryId>` array entry. */
function _entryRange(lines, entryId) {
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^- id:\s*"?([^\s"#]+)"?/);
    if (m && m[1] === entryId) { start = i; break; }
  }
  if (start === -1) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].startsWith("- ")) { end = i; break; }
  }
  return { start, end };
}

/** Index of the entry's own `  config:` line, or -1. */
function _configLine(lines, range) {
  for (let i = range.start; i < range.end; i++) {
    if (/^ {2}config:\s*$/.test(lines[i])) return i;
  }
  return -1;
}

/** Exclusive end of the config block: first line at indent < 4 (or entry end). */
function _configStop(lines, range, cfgLine) {
  let stop = cfgLine + 1;
  while (stop < range.end) {
    const line = lines[stop];
    if (line.trim() === "") { stop++; continue; }
    if (_indent(line) < 4) break;
    stop++;
  }
  while (stop > cfgLine + 1 && lines[stop - 1].trim() === "") stop--;
  return stop;
}

function _itemLines(provider, model, value, base) {
  const dash = " ".repeat(base);
  const key = " ".repeat(base + 2);
  const out = [dash + "- provider: " + _scalar(provider), key + "model: " + _scalar(model)];
  if (value !== null && value !== undefined) out.push(key + "headroomTokens: " + value);
  return out;
}

/**
 * Parse the compaction-basic config: { default, models[] }.
 * `default` is the top-level headroomTokens scalar (null when unset);
 * `models[]` mirrors config.modelPolicies[] entries.
 */
export function parseCompactionHeadroom(yml) {
  const lines = yml.split("\n");
  const out = { default: null, ratio: null, models: [] };
  const range = _entryRange(lines, COMPACTION_ENTRY);
  if (!range) return out;
  const cfgLine = _configLine(lines, range);
  if (cfgLine === -1) return out;
  const cfgStop = _configStop(lines, range, cfgLine);

  // Default layer: top-level scalar headroomTokens inside the config block.
  for (let i = cfgLine + 1; i < cfgStop; i++) {
    const m = lines[i].match(/^ {4}headroomTokens:\s*(\d+)\s*$/);
    if (m) { out.default = parseInt(m[1], 10); break; }
  }

  for (let i = cfgLine + 1; i < cfgStop; i++) {
    const m = lines[i].match(/^ {4}thresholdRatio:\s*([\d.]+)\s*$/);
    if (m) { out.ratio = parseFloat(m[1]); break; }
  }

  // modelPolicies section: exclusive end = next indent-4 key or cfgStop.
  let secStart = -1;
  for (let i = cfgLine + 1; i < cfgStop; i++) {
    if (/^ {4}modelPolicies:\s*$/.test(lines[i])) { secStart = i; break; }
  }
  if (secStart === -1) return out;
  let secStop = cfgStop;
  for (let i = secStart + 1; i < cfgStop; i++) {
    const line = lines[i];
    if (line.trim() === "") continue;
    if (_indent(line) === 4) { secStop = i; break; }
  }

  const items = [];
  let it = null;
  for (let i = secStart + 1; i < secStop; i++) {
    const line = lines[i];
    if (line.trim() === "") continue;
    if (/^ {6}-\s/.test(line)) {
      it = { lines: [line] };
      items.push(it);
      continue;
    }
    if (it) it.lines.push(line);
  }
  for (const item of items) {
    const get = (k) => {
      for (const l of item.lines) {
        const m = l.match(new RegExp("^ {6,12}(?:- )?" + k + ":\\s*(.+?)\\s*$"));
        if (m) return _unquote(m[1]);
      }
      return null;
    };
    const hr = get("headroomTokens");
    out.models.push({
      provider: get("provider"),
      model: get("model"),
      headroomTokens: hr !== null && /^\d+$/.test(hr) ? parseInt(hr, 10) : null,
    });
  }
  return out;
}

/**
 * Upsert (value !== null) or clear (value === null) the headroomTokens of one
 * modelPolicies[] entry. Other fields of a matched entry are preserved; an
 * entry that only carried provider/model is dropped when cleared.
 */
export function setCompactionModelHeadroom(yml, provider, model, value) {
  const lines = yml.split("\n");
  const range = _entryRange(lines, COMPACTION_ENTRY);
  if (!range) throw new Error("cordis.patch.yml has no entry: " + COMPACTION_ENTRY);
  const cfgLine = _configLine(lines, range);
  if (cfgLine === -1) {
    let anchor = range.start;
    for (let i = range.start; i < range.end; i++) {
      if (/^ {2}name:/.test(lines[i])) { anchor = i; break; }
    }
    const block = ["  config:", "    modelPolicies:"];
    if (value !== null && value !== undefined) block.push(..._itemLines(provider, model, value, 6));
    lines.splice(anchor + 1, 0, ...block);
    return lines.join("\n");
  }
  const cfgStop = _configStop(lines, range, cfgLine);

  let modStart = -1;
  for (let i = cfgLine + 1; i < cfgStop; i++) {
    if (/^ {4}modelPolicies:\s*$/.test(lines[i])) { modStart = i; break; }
  }
  if (modStart === -1) {
    if (value === null || value === undefined) return yml; // nothing to clear
    const block = ["    modelPolicies:"];
    if (value !== null && value !== undefined) block.push(..._itemLines(provider, model, value, 6));
    lines.splice(cfgLine + 1, 0, ...block);
    return lines.join("\n");
  }

  // Exclusive end of the modelPolicies section: next indent-4 key or cfgStop.
  let modStop = cfgStop;
  for (let i = modStart + 1; i < cfgStop; i++) {
    const line = lines[i];
    if (line.trim() === "") continue;
    if (_indent(line) === 4) { modStop = i; break; }
  }

  const items = [];
  let it = null;
  for (let i = modStart + 1; i < modStop; i++) {
    const line = lines[i];
    if (line.trim() === "") continue;
    if (/^ {6}-\s/.test(line)) {
      it = { start: i, end: i + 1, lines: [line] };
      items.push(it);
      continue;
    }
    if (it) { it.lines.push(line); it.end = i + 1; }
  }

  for (const item of items) {
    const get = (k) => {
      for (const l of item.lines) {
        const m = l.match(new RegExp("^ {6,12}(?:- )?" + k + ":\\s*(.+?)\\s*$"));
        if (m) return _unquote(m[1]);
      }
      return null;
    };
    if (get("provider") !== provider || get("model") !== model) continue;

    let newLines;
    if (value === null || value === undefined) {
      newLines = item.lines.filter((l) => !/^ {6,12}headroomTokens:/.test(l));
      const rest = newLines.filter((l) => !/^ {6,12}(?:- )?(provider|model):/.test(l));
      if (rest.length === 0) {
        // Entry carried nothing but route + headroom: drop it entirely.
        const out = [];
        for (let i = 0; i < lines.length; i++) {
          if (i >= item.start && i < item.end) { i = item.end - 1; continue; }
          out.push(lines[i]);
        }
        return out.join("\n");
      }
    } else {
      const hasH = item.lines.findIndex((l) => /^ {6,12}headroomTokens:/.test(l));
      if (hasH !== -1) {
        newLines = item.lines.slice();
        newLines[hasH] = "        headroomTokens: " + value;
      } else {
        newLines = item.lines.slice();
        newLines.splice(1, 0, "        headroomTokens: " + value);
      }
    }
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      if (i >= item.start && i < item.end) {
        out.push(...newLines);
        i = item.end - 1;
        continue;
      }
      out.push(lines[i]);
    }
    return out.join("\n");
  }

  // No matching entry: append one at the end of the models section.
  lines.splice(modStop, 0, ..._itemLines(provider, model, value, 6));
  return lines.join("\n");
}

/**
 * GET  /dshyes/api/settings/compaction-headroom → { ok, default, models[] }
 * PUT  /dshyes/api/settings/compaction-headroom  { provider, model, headroomTokens }
 *      headroomTokens may be null/"" to clear the per-model override.
 */
async function handleCompactionHeadroom(req, res, ymlPath) {
  const send = (code, obj) => {
    res.writeHead(code, { "content-type": "application/json" });
    res.end(JSON.stringify(obj));
  };

  if (req.method === "GET") {
    if (!_exists(ymlPath)) {
      send(200, { ok: true, default: DEFAULT_HEADROOM_TOKENS, models: [] });
      return;
    }
    const yml = _read(ymlPath, "utf8");
    const info = parseCompactionHeadroom(yml);
    send(200, {
      ok: true,
      default: info.default === null ? DEFAULT_HEADROOM_TOKENS : info.default,
      ratio: info.ratio,
      ratioDefault: DEFAULT_THRESHOLD_RATIO,
      models: info.models,
    });
    return;
  }

  if (req.method === "PUT") {
    const body = await readBody(req);
    const data = JSON.parse(body.toString("utf8"));
    const provider = (data.provider || "").trim();
    const model = (data.model || "").trim();
    let value = data.headroomTokens;
    if (value === null || value === undefined || value === "") {
      value = null;
    } else {
      value = Math.floor(Number(value));
      if (!Number.isFinite(value) || value < 0) {
        send(400, { ok: false, error: "headroomTokens must be a non-negative integer (or null to clear)" });
        return;
      }
    }
    let ratio = data.thresholdRatio;
    if (ratio === undefined || ratio === null || ratio === "") {
      ratio = null;
    } else {
      ratio = Number(ratio);
      if (!Number.isFinite(ratio) || ratio <= 0 || ratio >= 1) {
        send(400, { ok: false, error: "thresholdRatio must be a number in (0, 1)" });
        return;
      }
    }
    if (value === null && ratio === null && (!provider || !model)) {
      send(400, { ok: false, error: "nothing to save" });
      return;
    }
    if (value !== null && (!provider || !model)) {
      send(400, { ok: false, error: "provider and model are required" });
      return;
    }
    if (!_exists(ymlPath)) {
      send(404, { ok: false, error: "cordis.patch.yml not found" });
      return;
    }
    let yml = _read(ymlPath, "utf8");
    if (ratio !== null) yml = setCompactionThresholdRatio(yml, ratio);
    if (value !== null) yml = setCompactionModelHeadroom(yml, provider, model, value);
    const out = syncEmbeddedCompactionConfig(yml);
    writeFileSync(ymlPath, out, "utf8");
    send(200, { ok: true, provider, model, headroomTokens: value, thresholdRatio: ratio });
    return;
  }

  send(405, { ok: false, error: "method not allowed" });
}

/**
 * Set the top-level thresholdRatio scalar (fraction of the context window
 * that triggers compaction). Throws when the value is outside (0, 1).
 */
export function setCompactionThresholdRatio(yml, ratio) {
  if (!Number.isFinite(ratio) || ratio <= 0 || ratio >= 1) {
    throw new Error("thresholdRatio must be a number in (0, 1)");
  }
  const lines = yml.split("\n");
  const range = _entryRange(lines, COMPACTION_ENTRY);
  if (!range) throw new Error("cordis.patch.yml has no entry: " + COMPACTION_ENTRY);
  const cfgLine = _configLine(lines, range);
  if (cfgLine === -1) {
    let anchor = range.start;
    for (let i = range.start; i < range.end; i++) {
      if (/^ {2}name:/.test(lines[i])) { anchor = i; break; }
    }
    lines.splice(anchor + 1, 0, "  config:", "    thresholdRatio: " + ratio);
    return lines.join("\n");
  }
  const cfgStop = _configStop(lines, range, cfgLine);
  const text = "    thresholdRatio: " + ratio;
  for (let i = cfgLine + 1; i < cfgStop; i++) {
    if (/^ {4}thresholdRatio:\s*\S+/.test(lines[i])) { lines[i] = text; return lines.join("\n"); }
  }
  lines.splice(cfgLine + 1, 0, text);
  return lines.join("\n");
}

// The preset-embedded copy of the compaction engine (preset-standard etc.)
// is what agent sessions actually resolve; id-patches can never reach it.
// dshyes keeps the two in sync: a GUI save rewrites the top-level entry,
// then mirrors its config into the block between the dshyes-embed-start /
// dshyes-embed-end markers of the preset override. No-op without markers.
const EMBED_START = "dshyes-embed-start";
const EMBED_END = "dshyes-embed-end";

export function syncEmbeddedCompactionConfig(yml) {
  const lines = yml.split("\n");
  const range = _entryRange(lines, COMPACTION_ENTRY);
  if (!range) return yml;
  const cfgLine = _configLine(lines, range);
  if (cfgLine === -1) return yml;
  const cfgStop = _configStop(lines, range, cfgLine);
  let mStart = -1;
  let mEnd = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(EMBED_START)) mStart = i;
    else if (lines[i].includes(EMBED_END)) mEnd = i;
  }
  if (mStart === -1 || mEnd === -1 || mEnd <= mStart) return yml;
  const block = [" ".repeat(12) + "config: # " + EMBED_START];
  for (let i = cfgLine + 1; i < cfgStop; i++) {
    const line = lines[i];
    block.push(line.trim() === "" ? "" : " ".repeat(10) + line);
  }
  block.push(" ".repeat(12) + "# " + EMBED_END);
  return lines.slice(0, mStart).concat(block, lines.slice(mEnd + 1)).join("\n");
}

/**
 * GET /dshyes/api/settings → parse cordis.patch.yml, return { providers }.
 * PUT merges a single profile (partial update or full replace).
 */
export const createSettingsHandler = () => async (req, res) => {
  const dshHome = process.env.DSH_HOME || join(homedir(), ".dsh");
  const ymlPath = join(dshHome, "profiles", "web", "cordis.patch.yml");

  try {
    // Sub-route: /dshyes/api/settings/compaction-headroom
    const subPath = new URL(req.url, "http://x").pathname
      .replace(/^\/dshyes\/api\/settings\/?/, "")
      .replace(/\/+$/, "");
    if (subPath === "compaction-headroom") {
      await handleCompactionHeadroom(req, res, ymlPath);
      return;
    }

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
