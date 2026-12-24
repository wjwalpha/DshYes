// Build lib/remote/client.js from the per-feature sources.
//
// The runtime plugin consumes a single self-contained ES module served to the
// browser shell: window.__ModuleLoader__.load({ id: "dshyes", factory: (require) => { ... } }).
//
// The sources live in one folder per feature under client/ — edit there, then
// run `node scripts/build-client.mjs` to regenerate the bundle. The concatenation
// order matters and is the order of PARTS in this file. The shell/ folder owns the
// wrapper (window.__ModuleLoader__.load ...) and the apply/ folder owns both
// the exports and the closing wrapper, so the output is always a valid module.
//
// Feature folders (nested):
//   shell/                  shared head/css/helpers (loader wrapper)
//   settings-access/        remote-access settings section
//   voice/                  voice input feature: section/ (VoiceSection+VoiceNavIcon) + mic/ (VoiceMicButton)
//   remote-nav/             remote-access nav icon
//   archive/                self-contained minified archive factory (do not re-read/re-write)
//   ui-optimization/        UI optimization features: pinch-guard, model-editor, keyboard, swipe, lightbox, session-menu, long-press-menu
//   apply/                  apply(), exports, closing wrapper
//   homeassistant/          Home Assistant integration (server tools + client dashboard)
//   maptools/               Amap/OSM map tools (ported from dsh-map-tools v0.7.4)
//
// The build overwrites the bundle unconditionally. If you edit lib/remote/client.js
// directly it will be silently replaced on the next build — make the change in
// client/ instead.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

// Bundle order — must match the original client.js byte order.
const PARTS = [
  "shell/index.js",
  "settings-access/index.js",
  "voice/section/index.js",
  "remote-nav/index.js",
  "archive/index.js",
  "voice/mic/index.js",
  "ui-optimization/pinch-guard/index.js",
  "ui-optimization/model-editor/index.js",
  "ui-optimization/keyboard/index.js",
  "ui-optimization/swipe/index.js",
  "ui-optimization/lightbox/index.js",
  "ui-optimization/session-menu/index.js",
  "ui-optimization/long-press-menu/index.js",
  "homeassistant/index.js",
  "maptools/index.js",
  "tmeet/index.js",
  "apply/index.js",
];

const clientPath = join(root, "lib", "remote", "client.js");

const parts = [];
for (const part of PARTS) {
  const file = join(root, "client", part);
  if (!existsSync(file)) {
    throw new Error(`missing client source: ${file}`);
  }
  parts.push(readFileSync(file, "utf8"));
}

const out = parts.join("");
writeFileSync(clientPath, out, "utf8");
console.log(`built ${clientPath} (${out.split("\n").length} lines from ${PARTS.length} parts)`);
