import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";

// ── ComfyUI helpers (img-gen backend; agent-invoked, no UI) ─────────────────

export const COMFYUI_URL = "http://127.0.0.1:8188";
export const COMFYUI_CONFIG = join(homedir(), ".llm", "comfyui", "active_model.json");
export const COMFYUI_OUTPUT = join(homedir(), ".llm", "comfyui", "output");

// ── Strata VRAM handoff (coexistence with ComfyUI; #533 vram-elastic) ────────
// strata's POST /v1/vram hands expert-cache VRAM back to other programs at
// runtime (no restart). Only strata running with vram_elastic exposes this
// route; sglang (and strata without elastic) returns 404, so a failed release
// is a no-op and generation proceeds directly — the feature self-disables.
export const STRATA_URL = "http://127.0.0.1:30000";
export const VRAM_RESERVE_MIB = 40000;

export async function vramRelease() {
  try {
    const res = await fetch(`${STRATA_URL}/v1/vram`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reserve_mib: VRAM_RESERVE_MIB }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return false;
    const j = await res.json().catch(() => null);
    return !!j && j.status === "ok";
  } catch {
    return false;
  }
}

export async function vramRestore() {
  try {
    await fetch(`${STRATA_URL}/v1/vram`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reserve_mib: null }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {}
}

export function buildT2iGraph(cfg, prompt, width, height, seed, steps, cfgVal) {
  return {
    "3": { class_type: "UNETLoader", inputs: { unet_name: cfg.unet, weight_dtype: "default" } },
    "4": { class_type: "CLIPLoader", inputs: { clip_name: cfg.clip, type: cfg.clip_type || "qwen_image" } },
    "5": { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["4", 0] } },
    "6": { class_type: "CLIPTextEncode", inputs: { text: "", clip: ["4", 0] } },
    "7": { class_type: "VAELoader", inputs: { vae_name: cfg.vae } },
    "8": { class_type: "EmptyLatentImage", inputs: { width, height, batch_size: 1 } },
    "9": {
      class_type: "KSampler",
      inputs: {
        model: ["3", 0],
        seed: seed === -1 ? Math.floor(Math.random() * 2 ** 32) : seed,
        steps: steps ?? cfg.steps ?? 25,
        cfg: cfgVal ?? cfg.cfg ?? 1.0,
        sampler_name: cfg.sampler || "euler",
        scheduler: cfg.scheduler || "simple",
        denoise: 1.0,
        positive: ["5", 0],
        negative: ["6", 0],
        latent_image: ["8", 0],
      },
    },
    "10": { class_type: "VAEDecode", inputs: { samples: ["9", 0], vae: ["7", 0] } },
    "11": { class_type: "SaveImage", inputs: { filename_prefix: "dshyes", images: ["10", 0] } },
  };
}

export function buildI2iGraph(cfg, i2i, prompt, refName, width, height, seed, steps, cfgVal, denoise) {
  return {
    "3": { class_type: "UNETLoader", inputs: { unet_name: i2i.unet, weight_dtype: "fp8_e4m3fn" } },
    "4": { class_type: "CLIPLoader", inputs: { clip_name: i2i.clip, type: i2i.clip_type || "qwen_image" } },
    "5": { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["4", 0] } },
    "6": { class_type: "LoadImage", inputs: { image: refName } },
    "7": {
      class_type: "TextEncodeQwenImageEdit",
      inputs: { clip: ["4", 0], vae: ["5", 0], prompt, image: ["6", 0] },
    },
    "8": { class_type: "CLIPTextEncode", inputs: { text: "None", clip: ["4", 0] } },
    "9": { class_type: "EmptyLatentImage", inputs: { width, height, batch_size: 1 } },
    "10": {
      class_type: "KSampler",
      inputs: {
        model: ["3", 0],
        seed: seed === -1 ? Math.floor(Math.random() * 2 ** 32) : seed,
        steps: steps ?? i2i.steps ?? 20,
        cfg: cfgVal ?? i2i.cfg ?? 1.0,
        sampler_name: "euler",
        scheduler: "simple",
        denoise: denoise ?? 1.0,
        positive: ["7", 0],
        negative: ["8", 0],
        latent_image: ["9", 0],
      },
    },
    "11": { class_type: "VAEDecode", inputs: { samples: ["10", 0], vae: ["7", 0] } },
    "12": { class_type: "SaveImage", inputs: { filename_prefix: "dshyes_i2i", images: ["11", 0] } },
  };
}

export async function pollForImages(promptId, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, 3000));
    try {
      const res = await fetch(`${COMFYUI_URL}/history/${promptId}`);
      if (!res.ok) continue;
      const data = await res.json();
      const entry = data[promptId];
      if (!entry || !entry.outputs) continue;
      const images = [];
      for (const nodeOut of Object.values(entry.outputs)) {
        if (nodeOut.images) {
          for (const img of nodeOut.images) {
            images.push(img);
          }
        }
      }
      if (images.length > 0) return images;
    } catch {}
  }
  return null;
}

export async function uploadReferenceImage(imagePath) {
  // Copy image into the ComfyUI container's input directory
  const { execSync } = await import("node:child_process");
  const containerInput = "/opt/ComfyUI/input/";
  const filename = basename(imagePath);
  try {
    execSync(`docker cp ${JSON.stringify(imagePath)} comfyui:${containerInput}${JSON.stringify(filename)}`, { timeout: 10000 });
  } catch {
    // Fallback: write directly if volume-mounted
    const hostInput = join(COMFYUI_OUTPUT, "upload");
    if (!existsSync(hostInput)) mkdirSync(hostInput, { recursive: true });
    copyFileSync(imagePath, join(hostInput, filename));
  }
  return filename;
}

// ── /dshyes/api/img-gen handler ────────────────────────────────────────────
import { readBody } from "../api/read-body.js";

export const createImgGenHandler = () => async (req, res) => {
  try {
    const alive = await fetch(COMFYUI_URL + "/system_stats", { signal: AbortSignal.timeout(3000) })
      .then((r) => r.ok)
      .catch(() => false);
    if (!alive) {
      res.writeHead(503, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "ComfyUI not running", available: false }));
      return;
    }

    if (req.method === "GET" && req.url.includes("/file?")) {
      const name = new URL(req.url, "http://localhost").searchParams.get("name");
      if (!name || name.includes("..")) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid filename" }));
        return;
      }
      const filePath = join(COMFYUI_OUTPUT, name);
      if (!existsSync(filePath)) {
        res.writeHead(404, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "File not found" }));
        return;
      }
      res.writeHead(200, { "content-type": "image/png" });
      res.end(readFileSync(filePath));
      return;
    }

    if (req.method === "GET") {
      let config = null;
      try { config = JSON.parse(readFileSync(COMFYUI_CONFIG, "utf8")); } catch {}
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: true, available: true, config }));
      return;
    }

    if (req.method === "POST") {
      const body = await readBody(req);
      const params = JSON.parse(body.toString("utf8"));
      const prompt = params.prompt;
      if (!prompt) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "prompt is required" }));
        return;
      }

      let cfg;
      try {
        cfg = JSON.parse(readFileSync(COMFYUI_CONFIG, "utf8"));
      } catch {
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "active_model.json not found" }));
        return;
      }

      const width = params.width || 1024;
      const height = params.height || 1024;
      const seed = params.seed ?? -1;
      const isI2I = !!params.image;

      let graph;
      if (isI2I) {
        const i2i = cfg.i2i_model;
        if (!i2i) {
          res.writeHead(400, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "No i2i_model configured" }));
          return;
        }
        const refName = await uploadReferenceImage(params.image);
        graph = buildI2iGraph(cfg, i2i, prompt, refName, width, height, seed, params.steps, params.cfg, params.denoise);
      } else {
        graph = buildT2iGraph(cfg, prompt, width, height, seed, params.steps, params.cfg);
      }

      // Coexistence: hand VRAM back to ComfyUI, then take it back.
      const released = await vramRelease();
      try {
        const submitRes = await fetch(COMFYUI_URL + "/prompt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: graph }),
        });
        if (!submitRes.ok) {
          const errText = await submitRes.text();
          res.writeHead(500, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "ComfyUI submit failed", detail: errText }));
          return;
        }
        const promptId = (await submitRes.json()).prompt_id;
        const images = await pollForImages(promptId, 300000);
        if (!images || images.length === 0) {
          res.writeHead(504, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "No images generated" }));
          return;
        }

        const imgRes = await fetch(`${COMFYUI_URL}/view?filename=${images[0].filename}&subfolder=${images[0].subfolder || ""}&type=${images[0].type || "output"}`);
        if (!imgRes.ok) {
          res.writeHead(500, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "Failed to download image" }));
          return;
        }
        const imgBuf = Buffer.from(await imgRes.arrayBuffer());

        if (!existsSync(COMFYUI_OUTPUT)) mkdirSync(COMFYUI_OUTPUT, { recursive: true });
        const outPath = join(COMFYUI_OUTPUT, `${params.filename || "imggen"}_${Date.now()}.png`);
        writeFileSync(outPath, imgBuf);

        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({
          ok: true,
          path: outPath,
          relativePath: `/dshyes/api/img-gen/file?name=${basename(outPath)}`,
          model: isI2I ? cfg.i2i_model?.model : cfg.model,
          seed: seed === -1 ? "random" : seed,
          promptId,
          vramHandoff: released,
        }));
      } finally {
        if (released) await vramRestore();
      }
      return;
    }

    res.writeHead(405, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "Method not allowed" }));
  } catch (err) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(err) }));
  }
};
