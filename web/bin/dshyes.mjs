#!/usr/bin/env node
/**
 * dshyes — DSH Web 常驻多设备服务管理器（npm 形式，模式参考 PiUI）。
 *
 * 一个包包含全部功能：
 *   1. systemd 服务托管（终端关闭不掉、崩溃自动拉起、开机自启）
 *   2. dsh 插件 bundle：远程页面 polyfill + LAN 面板 + 密码门远程入口
 *      （vendored dshyes：登录页、scrypt 认证、防爆破、设置页）
 *   3. Web UI 增强：右下角「📱 LAN」悬浮面板，显示入口 URL + 二维码，
 *      手机/其他设备扫码即连进同一 Web GUI（共享同一套会话）
 *
 * Usage:
 *   dshyes install [--port 3080] [--force]
 *   dshyes start | stop | restart | status
 *   dshyes uninstall   (prompts whether to also remove the dshyes plugin)
 *   dshyes tui [--session <id>]   (interactive terminal UI on top of localhost web)
 */

import { execSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";
import readline from "node:readline";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PACKAGE_DIR = resolve(__dirname, "..");

const SERVICE_NAME = "dshyes";
const SERVICE_FILE = join("/etc/systemd/system", `${SERVICE_NAME}.service`);
const PROFILE = "web";
const PACKAGE_NAME = "dshyes";
const DEFAULT_PORT = 3080;

// dshyes listener state (the password-gated off-machine entry).
const REMOTE_STATE_FILE = join(
  process.env.DSH_HOME || join(homedir(), ".dsh"),
  ".dshyes",
  "dshyes.json",
);

// dsh launcher: resolved from the common npm-global location, overridable.
const DSH_BIN =
  process.env.DSH_BIN || join(homedir(), ".npm-global", "bin", "dsh");

function sh(cmd, opts = {}) {
  try {
    return execSync(cmd, { encoding: "utf-8", stdio: "pipe", ...opts }).trim();
  } catch (e) {
    return { error: e.stderr?.trim() || e.message };
  }
}

function shOk(cmd, opts = {}) {
  const r = sh(cmd, opts);
  if (typeof r === "object" && r.error) {
    console.error(`✗ ${cmd}\n  ${r.error}`);
    process.exit(1);
  }
  return r;
}

/** Like shOk, but with inherited stdio so sudo's password prompt is interactive. */
function shInherit(cmd) {
  const res = spawnSync("bash", ["-c", cmd], { stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`✗ ${cmd}`);
    process.exit(res.status ?? 1);
  }
}

/** Known flags; `--port=<n>` style is accepted as well as `--port <n>`. */
const FLAG_VALUES = new Set(["--port", "--bind", "--session"]);
// `--unit-only` must land on opts.unitOnly: slicing the dashes off yields
// "unit-only", which no caller reads — that silently re-ran the whole install
// as root and died on `spawn pnpm ENOENT`.
const FLAG_BOOLEANS = new Map([["--force", "force"], ["--unit-only", "unitOnly"]]);
/** Flags the command dispatcher handles itself. */
const FLAG_PASSTHROUGH = new Set(["-h", "--help"]);

function parseArgs(argv) {
  const opts = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const eq = a.startsWith("-") ? a.indexOf("=") : -1;
    const name = eq > 0 ? a.slice(0, eq) : a;
    const inline = eq > 0 ? a.slice(eq + 1) : null;
    if (FLAG_PASSTHROUGH.has(a) || FLAG_VALUES.has(name) || FLAG_BOOLEANS.has(name)) {
      if (FLAG_PASSTHROUGH.has(a)) { opts._.push(a); continue; }
      // Booleans never consume the next argv slot: `--unit-only --force`
      // would otherwise swallow --force as a value.
      if (FLAG_BOOLEANS.has(name)) { opts[FLAG_BOOLEANS.get(name)] = true; continue; }
      // `--port 8998` and `--port=8998` mean the same thing.
      const value = inline !== null ? inline : argv[++i];
      if (value === undefined) {
        console.error(`✗ ${name} 缺少取值`);
        process.exit(1);
      } else opts[name.slice(2)] = value;
      continue;
    }
    // Anything dash-like that is not a known flag: refuse instead of
    // silently ignoring it (a pasted "—-port" fell back to the default
    // port and installed on 3080/3081 while the pilot asked for 8998).
    // Catch look-alike dashes too (pasted "—-port" uses U+2014 + hyphen).
    if (a.startsWith("-") || /[\u2010-\u2015\u2212]/.test(a.slice(0, 2))) {
      const bad = [...a].map((ch) => "U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")).join(" ");
      console.error(`✗ 未知参数: ${a}（${bad}）`);
      console.error(`  只认 ASCII 连字符 -，例如 --port 8998；全角/长破折号会失效。`);
      process.exit(1);
    }
    opts._.push(a);
  }
  return opts;
}

/** Seed the dshyes state file. Default bind is 127.0.0.1 (local only);
 *  --bind 0.0.0.0 opens all interfaces; --bind <ip> binds one specific IP.
 *  Idempotent: an existing state file's password is preserved. */
function seedRemoteState(port, bind) {
  const hosts = [bind || "127.0.0.1"];
  const stateDir = dirname(REMOTE_STATE_FILE);
  mkdirSync(stateDir, { recursive: true });
  if (existsSync(REMOTE_STATE_FILE)) {
    try {
      const existing = JSON.parse(readFileSync(REMOTE_STATE_FILE, "utf8"));
      const changed = existing.port !== port || JSON.stringify(existing.hosts) !== JSON.stringify(hosts);
      if (changed) {
        existing.port = port;
        existing.hosts = hosts;
        writeFileSync(REMOTE_STATE_FILE, JSON.stringify(existing, null, 2) + "\n");
        console.log(`✓ 远程入口更新: port=${port} hosts=${hosts[0]} → ${REMOTE_STATE_FILE}`);
      } else {
        console.log(`✓ 远程入口状态已存在，跳过播种: ${REMOTE_STATE_FILE}`);
      }
    } catch {
      console.log(`✓ 远程入口状态已存在，跳过播种: ${REMOTE_STATE_FILE}`);
    }
    return;
  }
  writeFileSync(
    REMOTE_STATE_FILE,
    JSON.stringify(
      { enabled: true, hosts, port, auth: null },
      null,
      2,
    ) + "\n",
  );
  console.log(`✓ 已播种远程入口状态（首次连接在设置页设密码）: ${REMOTE_STATE_FILE}`);
}

function profileDir() {
  return join(
    process.env.DSH_HOME || join(homedir(), ".dsh"),
    "profiles",
    PROFILE,
  );
}

function isPluginInProfile() {
  const pkgPath = join(profileDir(), "package.json");
  if (!existsSync(pkgPath)) return false;
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    return Boolean(pkg.dependencies && pkg.dependencies[PACKAGE_NAME]);
  } catch {
    return false;
  }
}

/** Stage 1: add THIS package (local path) to the web profile. No root needed. */
function installSelfPlugin() {
  if (isPluginInProfile()) {
    console.log(`✓ ${PACKAGE_NAME} 已在 web profile 中，跳过`);
    return;
  }
  console.log(`⏳ 安装本包到 web profile: ${PACKAGE_DIR}`);
  const r = sh(`"${DSH_BIN}" plugin --profile ${PROFILE} add "${PACKAGE_DIR}"`);
  if (typeof r === "object" && r.error) {
    console.error(`✗ 插件安装失败:\n  ${r.error}`);
    process.exit(1);
  }
  console.log(`✓ 已安装 ${PACKAGE_NAME}（密码门远程入口 + LAN 面板生效于下次启动）`);
}

/** Ask a y/n question on a TTY. Defaults to "no" when non-interactive. */
function promptYesNo(question) {
  return new Promise((resolve) => {
    if (!process.stdin.isTTY) {
      console.log(`ℹ 非交互终端，无法提示，跳过（默认不卸载插件）`);
      return resolve(false);
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (ans) => {
      rl.close();
      resolve(/^y(es)?$/i.test(ans.trim()));
    });
  });
}

function removeSelfPlugin() {
  if (!isPluginInProfile()) return;
  console.log(`⏳ 从 web profile 移除 ${PACKAGE_NAME} ...`);
  const r = sh(`"${DSH_BIN}" plugin --profile ${PROFILE} remove ${PACKAGE_NAME}`);
  if (typeof r === "object" && r.error) {
    console.error(`✗ 插件移除失败:\n  ${r.error}`);
    process.exit(1);
  }
  console.log(`✓ 已移除 ${PACKAGE_NAME}`);
}

function buildUnit(hostPort) {
  const user = process.env.SUDO_USER || homedir().split("/").pop();
  const home = process.env.DSHYES_HOME || homedir();
  // Web log lives next to dshyes.json. home() inside the sudo re-exec
  // resolves to /root, but home here already came from DSHYES_HOME — the
  // original user's home (e.g. /home/wjw) — so the log path is right.
  const webLogFile = join(home, ".dsh", ".dshyes", "web.log");
  // DSH host binds loopback on hostPort; the dshyes remote listener
  // (state file) owns the external port.
  const content = `[Unit]
 Description=DSH Web Server
 After=network.target

 [Service]
 Type=simple
 User=${user}
 WorkingDirectory=${home}
 Environment=HOME=${home}
 ExecStart=${DSH_BIN} web --no-open --port ${hostPort}
 Restart=on-failure
 RestartSec=5
 StandardOutput=append:${webLogFile}
 StandardError=append:${webLogFile}

 [Install]
 WantedBy=multi-user.target
 `;
  return content;
}

function portInUse(port) {
  const r = sh(`ss -tln 2>/dev/null | awk 'NR>1{print $4}' | grep -E "[:.]${port}$"`);
  return typeof r === "string" && r.length > 0;
}

/** PIDs of the processes listening on `port` (empty when free). */
function pidsOnPort(port) {
  const r = sh(`ss -tlnp 2>/dev/null | grep -E "[:.]${port}\\b"`);
  if (typeof r !== "string") return [];
  return [...new Set(r.matchAll(/pid=(\d+)/g).map((m) => m[1]))];
}

function cmdInstall(opts) {
  const port = Number(opts.port || DEFAULT_PORT);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    console.error(`✗ 无效端口: ${opts.port} (--port)`);
    process.exit(1);
  }
  const hostPort = port + 1;
  if (hostPort > 65535) {
    console.error(`✗ 本地端口 ${hostPort}（${port}+1）超出范围`);
    process.exit(1);
  }

  if (!existsSync(DSH_BIN)) {
    console.error(`✗ 找不到 dsh 可执行文件: ${DSH_BIN}`);
    console.error(`  可用 DSH_BIN=/path/to/dsh 覆盖。`);
    process.exit(1);
  }

  const bind = opts.bind || "127.0.0.1";
  console.log(`\n🔧 dshyes install`);
  console.log(`   Binary:   ${DSH_BIN}`);
  console.log(`   远程入口: ${bind}:${port}（密码门，首连在设置页设密码）`);
  console.log(`   本地 host: 127.0.0.1:${hostPort}（自动 ${port}+1）`);

  // Seed the dshyes state file (user context; idempotent).
  if (!opts.unitOnly) seedRemoteState(port, bind);

  // Fail fast if either port is taken.
  if (!opts.unitOnly && (portInUse(port) || portInUse(hostPort))) {
    const taken = [port, hostPort].filter(portInUse);
    console.log(`\n⚠  端口 ${taken.join(", ")} 已被占用。`);
    if (!opts.force) {
      console.log(`   先停止旧进程（找到 PID 后 kill），或加 --force 继续。`);
      process.exit(1);
    }
    console.log(`   --force: 继续。将自动停止占用端口的 dsh web 旧进程并硬启动。`);
  }

  // Stage 1 (user context): this package itself into the web profile.
  if (!opts.unitOnly) installSelfPlugin();

  // Stage 2 (root context): the systemd unit (same sudo re-exec as piui).
  // The re-exec runs as root, where homedir() is /root; carry the
  // user-context values (dsh binary path, original home) through sudo.
  if (typeof process.getuid === "function" && process.getuid() !== 0) {
    const args = ["install", "--port", String(port), "--unit-only"];
    if (opts.force) args.push("--force");
    const res = spawnSync(
      "sudo",
      [
        `DSH_BIN=${DSH_BIN}`,
        `DSHYES_HOME=${homedir()}`,
        process.execPath,
        __filename,
        ...args,
      ],
      { stdio: "inherit" },
    );
    process.exit(res.status ?? 1);
  }

  writeFileSync(SERVICE_FILE, buildUnit(hostPort), "utf8");
  console.log(`\n✓ 写入 ${SERVICE_FILE}`);

  shOk(`systemctl daemon-reload`);
  shOk(`systemctl enable ${SERVICE_NAME}.service`);
  console.log(`✓ 已启用（开机自启）`);

  // Start immediately. Re-check both ports — state may have changed
  // since the user-stage check.
  for (const p of [port, hostPort]) {
    if (!portInUse(p)) continue;
    const pids = pidsOnPort(p);
    const killable = opts.force
      ? pids.filter((pid) => {
          const cmd = sh(`ps -p ${pid} -o args= 2>/dev/null`);
          return typeof cmd === "string" && /dsh( |\t)+(web|yes)|dshyes/.test(cmd);
        })
      : [];
    if (killable.length < pids.length) {
      console.log(`\n⚠  端口 ${p} 上有非 dsh 进程（pid ${pids.join(", ")}），不动它。`);
      console.log(`   手动停掉后: dshyes start`);
      return;
    }
    if (killable.length) {
      for (const pid of killable) {
        shOk(`kill ${pid}`);
        console.log(`✓ 已停止旧进程 ${pid}`);
      }
      shOk(`sleep 1`);
    }
  }
  shOk(`systemctl start ${SERVICE_NAME}.service`);
  console.log(`✓ 已启动`);
  console.log(`   外网/局域网入口: http://<你的IP>:${port}（首次连接在设置页设密码）`);
  console.log(`   本机直连:        http://127.0.0.1:${hostPort}`);
}

async function cmdUninstall() {
  if (typeof process.getuid === "function" && process.getuid() !== 0) {
    // Plugin removal must run in USER context (the sudo re-exec below runs
    // as root). Prompt first; only remove when the user says yes.
    if (isPluginInProfile()) {
      console.log(`\n⚠ dshyes 插件仍在 web profile 中。`);
      const wantRemove = await promptYesNo(`❓ 是否同时卸载 dshyes 插件? [y/N] `);
      if (wantRemove) {
        removeSelfPlugin();
      } else {
        console.log(`✓ 保留 ${PACKAGE_NAME} 插件`);
      }
    }
    const res = spawnSync(
      "sudo",
      [
        `DSH_BIN=${DSH_BIN}`,
        `DSHYES_HOME=${homedir()}`,
        process.execPath,
        __filename,
        "uninstall",
      ],
      { stdio: "inherit" },
    );
    process.exit(res.status ?? 1);
  }
  shOk(`systemctl disable --now ${SERVICE_NAME}.service 2>/dev/null || true`);
  if (existsSync(SERVICE_FILE)) rmSync(SERVICE_FILE);
  shOk(`systemctl daemon-reload`);
  console.log(`✓ 已卸载 ${SERVICE_NAME}.service`);
  console.log(`ℹ dshyes 插件状态由上方用户态提示决定（可保留或移除，请看 sudo 前的输出）。`);
}

function cmdSimple(action) {
  // start/stop/restart need root (this box's polkit asks interactively);
  // same sudo pattern as piui. status is read-only and must NOT go through
  // shOk: an inactive unit exits 3, which is information, not failure.
  const map = {
    start: `sudo systemctl start ${SERVICE_NAME}.service`,
    stop: `sudo systemctl stop ${SERVICE_NAME}.service`,
    restart: `sudo systemctl restart ${SERVICE_NAME}.service`,
    status: `systemctl status ${SERVICE_NAME}.service --no-pager`,
  };
  const cmd = map[action];
  if (!cmd) {
    console.error(`✗ 未知操作: ${action}`);
    process.exit(1);
  }
  if (action === "status") {
    // systemctl status exit codes: 0 = active, 3 = inactive (information,
    // not failure), 4 = unit does not exist.
    try {
      const out = execSync(`${cmd} 2>&1`, {
        encoding: "utf8",
        stdio: "pipe",
      });
      console.log(out.trim());
    } catch (e) {
      if (e.status === 4) {
        console.error(`❌ 服务未安装: ${SERVICE_NAME}.service`);
        process.exit(1);
      }
      console.log(String(e.stdout || e.message || "").trim());
      process.exit(e.status === 3 ? 0 : 1);
    }
    return;
  }
  shInherit(cmd);
}

const opts = parseArgs(process.argv.slice(2));
const cmd = opts._[0];

switch (cmd) {
  case "install":
    cmdInstall(opts);
    break;
  case "uninstall":
    await cmdUninstall();
    break;
  case "tui": {
    const { runApp } = await import("../lib/tui/App.mjs");
    await runApp({ sessionId: opts.session });
    break;
  }
  case "start":
  case "stop":
  case "restart":
  case "status":
    cmdSimple(cmd);
    break;
  case "-h":
  case "--help":
  case undefined:
    console.log(`dshyes — DSH Web 常驻多设备服务（npm 形式，全部功能自包含）

Usage:
  dshyes install [--port ${DEFAULT_PORT}] [--bind <ip>] [--force]
      --port <n>   远程入口端口（默认 ${DEFAULT_PORT}）；本地 host 自动用 <n>+1
      --bind <ip>  远程入口绑定地址（默认 127.0.0.1 仅本机；0.0.0.0 全部；或具体 IP）
      --force      端口被占用时杀死旧 dsh web 进程并硬启动
  dshyes start | stop | restart | status
  dshyes uninstall
      — 交互式提问是否同时卸载 dshyes 插件（dsh plugin --profile web remove dshyes）
  dshyes tui [--session <id>]
      — 启动终端 UI（TUI）：连接到 localhost 上的 web 服务，支持对话、切换模型、斜杠命令
      — 不启动自己的 host/profile；复用 systemd 服务上的 web 进程

功能（全部在本包内，无需其它插件）:
  • systemd 服务: 终端关闭不掉 / 崩溃自动拉起 / 开机自启
  • 密码门远程入口: <bind>:<port>，登录页 + scrypt 认证 +
    防爆破 + 内嵌设置页；首次连接引导设置密码（两次输入验证）
  • 远程页面 polyfill（纯 HTTP 下 randomUUID 修复）
  • Web UI「📱 LAN」面板: 入口 URL + 二维码，多设备扫码共享会话
  • 穿透指向 <port> 端口即可全外网使用

状态文件: ${REMOTE_STATE_FILE}
Unit file:  ${SERVICE_FILE}
Binary:     ${DSH_BIN}`);
    process.exit(cmd && cmd !== "-h" && cmd !== "--help" ? 1 : 0);
  default:
    console.error(`✗ 未知命令: ${cmd}（-h 查看帮助）`);
    process.exit(1);
}
