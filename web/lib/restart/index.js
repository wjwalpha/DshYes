/**
 * dshyes restart — GUI「重启服务」按钮的 host 半边。
 *
 * POST /dshyes/api/restart 等效终端里 `dshyes restart`（systemctl restart
 * dshyes.service），但主路径不需要 sudo 密码：
 *
 *   本进程就是 dshyes.service 的 MainPID，且 unit 配了自动拉起
 *   （Restart=on-failure / on-abnormal / always / on-watchdog / on-abort，
 *   `dshyes install` 生成的 unit 正是 Restart=on-failure）→ 先回 200，
 *   300ms 后 process.exit(42)，systemd 按 RestartSec 重新拉起。零配置。
 *
 *   否则回退 `sudo -n /usr/bin/systemctl restart dshyes.service`
 *   （需要一次性 root 授权 NOPASSWD；wjw 的 sudo 默认要密码）。再失败 →
 *   503，带一条可复制的 sudoers 配置命令。
 *
 * CSRF：只收 POST + 自定义头 x-dshyes-restart: 1。跨源站点发不出这个头
 * （浏览器强制 CORS 预检，本服务从不回 OPTIONS allow-headers），远程入口
 * 的代理转发也已显式带上它（lib/remote/host.js）。
 *
 * 客户端半边（menu-inject.js）由 injectRestartScript() 内联进 index.html：
 * 账号菜单里插「重启服务」项，点击后全屏遮罩 + 轮询首页直到服务回来再
 * location.reload()。
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { userInfo } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import { HOST_GENERATION } from "./generation.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** index.html 注入标记，兼作幂等哨兵。 */
export const RESTART_MARKER = "<!--dshyes-restart-->";
/** 代际自检脚本的注入标记，兼作幂等哨兵。 */
export const GENERATION_MARKER = "<!--dshyes-generation-check-->";

const SERVICE_NAME = "dshyes.service";
const SYSTEMCTL = "/usr/bin/systemctl";
/** 这些 Restart 策略下进程非零退出会被 systemd 拉起，自退出才安全。 */
const AUTO_RESTART_POLICIES = new Set(["on-failure", "on-abnormal", "always", "on-watchdog", "on-abort"]);
/** 非零退出码：配合 Restart=on-failure；42 不与常规错误码撞车，日志里一眼可辨。 */
const EXIT_CODE = 42;
/** 等响应头刷进 TCP 再退。 */
const FLUSH_MS = 300;

function systemctlShow(prop) {
  try {
    return execFileSync(SYSTEMCTL, ["show", SERVICE_NAME, "-p", prop, "--value"], {
      encoding: "utf8",
      timeout: 3000,
    }).trim();
  } catch {
    return "";
  }
}

function sudoRestart() {
  try {
    const r = spawnSync("sudo", ["-n", SYSTEMCTL, "restart", SERVICE_NAME], {
      timeout: 20000,
      encoding: "utf8",
    });
    if (r.status === 0) return { ok: true, detail: "" };
    const detail = (r.stderr || "").trim() || (r.status === null ? "sudo timed out" : `sudo exit ${r.status}`);
    return { ok: false, detail };
  } catch (err) {
    return { ok: false, detail: String(err && err.message ? err.message : err) };
  }
}

function setupCommand() {
  let user = "";
  try { user = userInfo().username; } catch {}
  if (!user) user = process.env.SUDO_USER || process.env.USER || "<user>";
  return `sudo sh -c 'echo "${user} ALL=(root) NOPASSWD: ${SYSTEMCTL} restart ${SERVICE_NAME}" > /etc/sudoers.d/dshyes-restart && chmod 440 /etc/sudoers.d/dshyes-restart'`;
}

/**
 * 重启 API handler。deps 全部可注入（单测用）：
 *   show(prop) → string；sudoRestart() → {ok, detail}；
 *   exit(code)；delay(ms, fn)；pid() → number。
 */
export function createRestartHandler(deps = {}) {
  const show = deps.show || systemctlShow;
  const sudo = deps.sudoRestart || sudoRestart;
  const exit = deps.exit || ((code) => process.exit(code));
  const delay = deps.delay || ((ms, fn) => setTimeout(fn, ms));
  const pid = deps.pid || (() => process.pid);

  return async function restartHandler(request, response) {
    const json = (status, obj) => {
      try {
        response.writeHead(status, { "content-type": "application/json" });
        response.end(JSON.stringify(obj));
      } catch {}
    };
    if (request.method !== "POST") {
      return json(405, { ok: false, error: "method not allowed, use POST" });
    }
    if (request.headers["x-dshyes-restart"] !== "1") {
      return json(403, { ok: false, error: "missing x-dshyes-restart header" });
    }
    const mainPid = show("MainPID");
    if (!mainPid || mainPid === "0") {
      return json(409, {
        ok: false,
        error: `${SERVICE_NAME} 不在运行或非 systemd 托管，无法从这里重启`,
      });
    }
    const policy = show("Restart");
    console.log(`[dshyes] restart requested via GUI (MainPID=${mainPid}, self=${pid()}, policy=${policy || "no"})`);
    if (String(pid()) === mainPid && AUTO_RESTART_POLICIES.has(policy)) {
      json(200, { ok: true, mode: "self-exit", hint: `systemd 将在数秒内重新拉起 ${SERVICE_NAME}` });
      delay(FLUSH_MS, () => exit(EXIT_CODE));
      return;
    }
    const r = sudo();
    if (r.ok) {
      json(200, { ok: true, mode: "systemctl" });
      return;
    }
    json(503, {
      ok: false,
      error: "免密重启不可用：当前进程不是 systemd 主进程，或单元不会自动拉起，sudo 回退也未配置",
      detail: r.detail,
      setup: setupCommand(),
    });
  };
}

/**
 * 把重启客户端脚本内联进 index.html 的 <head>。找不到 <head> 时原样返回
 * （调用方容忍无注入）。重复注入由 RESTART_MARKER 幂等挡住。
 */
export function injectRestartScript(html) {
	if (typeof html !== "string" || html.includes(RESTART_MARKER)) return html;
	const at = html.indexOf("<head>");
	if (at === -1) return html;
	const script = readFileSync(join(__dirname, "menu-inject.js"), "utf8");
	return html.slice(0, at + "<head>".length) + RESTART_MARKER + `<script>${script}</script>` + html.slice(at + "<head>".length);
}

/**
 * 把代际自检脚本内联进 index.html 的 <head>。找不到 <head> 时原样返回
 * （调用方容忍无注入）。重复注入由 GENERATION_MARKER 幂等挡住。
 */
export function injectGenerationScript(html) {
	if (typeof html !== "string" || html.includes(GENERATION_MARKER)) return html;
	const at = html.indexOf("<head>");
	if (at === -1) return html;
	const script = readFileSync(join(__dirname, "generation-check.js"), "utf8")
		.replaceAll("__DSHYES_GEN__", HOST_GENERATION);
	return html.slice(0, at + "<head>".length) + GENERATION_MARKER + `<script>${script}</script>` + html.slice(at + "<head>".length);
}
