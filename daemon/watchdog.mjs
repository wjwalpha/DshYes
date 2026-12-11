#!/usr/bin/env node
// dshyes watchdog — dsh web 健康监视 + 卡死自动重启。
//
// 职责划分（本机架构）：
//   - 系统级 dshyes.service 负责跑 `dsh web --no-open --port <port>`，
//     Restart=on-failure 处理「进程退出」类的崩溃。
//   - 本 watchdog（用户级 dsh-watchdog.service）补上 systemd 做不到的：
//     HTTP 级健康检查，检测「进程活着但端口不应答」的假死，
//     连续失败达阈值后 SIGTERM（15s 不退则 SIGKILL）该进程，
//     由 dshyes.service 自动拉起。
//
// 安全约束：
//   - 启动后 GRACE_MS 内不做任何 kill（服务器可能正在启动）。
//   - 只在「进程存在 + 本地端口连续 FAIL_THRESHOLD 次不应答」时 kill；
//     进程已退出时什么都不做（那是 systemd 的职责）。
//   - kill 前确认 dshyes.service 处于 active（否则 kill 了没人拉起）。
//   - 远程入口（dshyes.json 的 port）单独探测：仅记日志告警，不触发 kill
//     （远程入口可被用户在设置里关闭，关闭后端口不该是 kill 理由）。
//
// 环境变量：
//   WATCHDOG_INTERVAL         探测间隔秒数（默认 30；测试可调小）
//   DSH_LOCAL_PORT            dsh web 本地端口（默认读 dshyes.json 的 port+1，回退 8999）
//   DSH_WEB_PORT              远程入口端口（默认读 dshyes.json 的 port，回退 8998）
//
// 端口约定（与 dshyes install --port 语义一致）：dshyes.json 的 port = 远程入口端口，
// 本地 dsh web = port + 1。两者都从配置推导，且每个探测周期重读配置——
// install --port 或设置页改端口后无需重启 watchdog，自动跟随。
//   DSHYES_HOME               dshyes 配置目录（默认 $HOME/.dsh/.dshyes）
//   WATCHDOG_LOG              日志文件（默认 $DSHYES_HOME/watchdog.log）
//   WATCHDOG_FAIL_THRESHOLD   连续失败多少次后 kill（默认 5）
//   WATCHDOG_GRACE_MS         启动宽限期毫秒（默认 180000）

import { readFileSync, writeFileSync, appendFileSync, statSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { request } from "node:http";

const HOME = process.env.HOME || "/root";
const DSHYES_HOME = process.env.DSHYES_HOME || join(HOME, ".dsh", ".dshyes");
const LOG_FILE = process.env.WATCHDOG_LOG || join(DSHYES_HOME, "watchdog.log");
// 端口每轮从配置现读（readDshyesJson 是函数声明，提升可用）。env 覆盖仍最优先（测试/特殊部署）。
function resolvePorts() {
	const cfg = readDshyesJson();
	const cfgPort = Number.isInteger(cfg.port) && cfg.port > 0 ? cfg.port : 0;
	return {
		localPort: Number(process.env.DSH_LOCAL_PORT || (cfgPort > 0 ? cfgPort + 1 : 8999)),
		remotePort: Number(process.env.DSH_WEB_PORT || (cfgPort > 0 ? cfgPort : 8998)),
		remoteEnabled: cfg.enabled !== false,
	};
}
const INTERVAL_MS = Math.max(5, Number(process.env.WATCHDOG_INTERVAL || 30)) * 1000;
const FAIL_THRESHOLD = Math.max(2, Number(process.env.WATCHDOG_FAIL_THRESHOLD || 5));
const GRACE_MS = Number(process.env.WATCHDOG_GRACE_MS || 180000);
const KILL_WAIT_MS = 15000;

function log(msg) {
	const line = `${new Date().toISOString()} ${msg}\n`;
	try {
		if (existsSync(LOG_FILE) && statSync(LOG_FILE).size > 256 * 1024) {
			// 超过 256KB 时保留尾部 64KB，防止日志无限增长。
			const buf = readFileSync(LOG_FILE);
			writeFileSync(LOG_FILE, buf.subarray(buf.length - 64 * 1024));
		}
		appendFileSync(LOG_FILE, line);
	} catch { /* 日志失败不影响监视本身 */ }
	console.log(line.trimEnd());
}

function readDshyesJson() {
	try {
		return JSON.parse(readFileSync(join(DSHYES_HOME, "dshyes.json"), "utf8"));
	} catch { return {}; }
}

// 探测端口：任何 HTTP 应答（含 302/401）都算活着；5s 超时算失败。
function probePort(port) {
	return new Promise((resolve) => {
		const req = request(
			{ host: "127.0.0.1", port, path: "/", method: "GET", timeout: 5000 },
			(res) => { res.resume(); resolve(true); }
		);
		req.on("timeout", () => { req.destroy(); resolve(false); });
		req.on("error", () => resolve(false));
		req.end();
	});
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

// 扫描 /proc 找 dsh web 主进程（cmdline 形如 node /path/bin/dsh web --no-open ...）。
function findDshWebPid() {
	const self = process.pid;
	let entries;
	try { entries = readdirSync("/proc"); } catch { return null; }
	for (const entry of entries) {
		const pid = Number(entry);
		if (!Number.isInteger(pid) || pid <= 0 || pid === self) continue;
		try {
			const cmd = readFileSync(`/proc/${pid}/cmdline`, "utf8").split("\0").filter(Boolean).join(" ");
			if (/(^|\/)dsh(\.js)?\s+web(\s|$)/.test(cmd)) return pid;
		} catch { /* 进程可能刚好退出 */ }
	}
	return null;
}

function systemctl(args) {
	try {
		return execFileSync("systemctl", args, {
			encoding: "utf8", stdio: ["ignore", "pipe", "ignore"]
		}).trim();
	} catch { return ""; }
}

function dshyesServiceActive() {
	return systemctl(["is-active", "dshyes"]) === "active";
}

// kill 目标优先取 dshyes.service 的 MainPID（systemd 权威），扫描只作兜底。
function dshyesMainPid() {
	const pid = Number(systemctl(["show", "dshyes", "-p", "MainPID", "--value"]));
	return Number.isInteger(pid) && pid > 0 ? pid : null;
}

let consecutiveFailures = 0;
let lastHealthy = null; // null=未知 true=健康 false=不健康（状态翻转时记日志）

async function checkOnce(ports) {
	const { localPort, remotePort, remoteEnabled } = ports;
	const localOk = await probePort(localPort);
	const remoteOk = remoteEnabled ? await probePort(remotePort) : null;

	if (localOk) {
		if (lastHealthy !== true) {
			log(`healthy: local ${localPort} responding` + (remoteEnabled ? `, remote ${remotePort} ${remoteOk ? "responding" : "NOT responding"}` : ""));
		}
		if (remoteEnabled && !remoteOk) {
			log(`warn: dsh web 本地端口正常但远程入口 ${remotePort} 不应答（插件问题？仅告警，不触发 kill）`);
		}
		consecutiveFailures = 0;
		lastHealthy = true;
		return;
	}

	consecutiveFailures += 1;
	if (lastHealthy !== false) {
		log(`unhealthy: local ${localPort} 无应答（连续第 ${consecutiveFailures}/${FAIL_THRESHOLD} 次）` + (remoteEnabled ? `, remote ${remotePort} ${remoteOk ? "仍在应答——异常组合" : "也无应答"}）` : ""));
	}
	lastHealthy = false;

	if (consecutiveFailures < FAIL_THRESHOLD) return;

	const pid = dshyesMainPid() || findDshWebPid();
	if (pid === null) {
		// 进程已退出：systemd dshyes.service 的 Restart=on-failure 负责拉起。
		log(`action: dsh web 进程不存在，交由 dshyes.service 重启（is-active=${dshyesServiceActive()}）；重置计数`);
		consecutiveFailures = 0;
		return;
	}
	if (!dshyesServiceActive()) {
		log(`action-skip: dsh web (pid ${pid}) 假死但 dshyes.service 不在运行，kill 后不会有人拉起——请检查系统服务`);
		return;
	}
	log(`action: dsh web (pid ${pid}) 假死 ${consecutiveFailures} 次探测无应答，SIGTERM`);
	try { process.kill(pid, "SIGTERM"); }
	catch (e) { log(`action-error: SIGTERM 失败: ${e.message}`); return; }
	// 等 KILL_WAIT_MS 让进程退出（systemd 会在 RestartSec 后拉起）；不退则 SIGKILL。
	const deadline = Date.now() + KILL_WAIT_MS;
	let gone = false;
	while (Date.now() < deadline) {
		await sleep(1000);
		try { process.kill(pid, 0); } catch { gone = true; break; } // 进程已消失
	}
	if (!gone) {
		try { process.kill(pid, "SIGKILL"); log(`action: pid ${pid} 未响应 SIGTERM，已 SIGKILL`); }
		catch { log(`action: pid ${pid} 已消失（SIGKILL 前退出）`); }
	}
	consecutiveFailures = 0;
	lastHealthy = null;
}

const bootPorts = resolvePorts();
log(`watchdog started: pid=${process.pid} local=${bootPorts.localPort} remote=${bootPorts.remotePort}(enabled=${bootPorts.remoteEnabled}) interval=${INTERVAL_MS / 1000}s threshold=${FAIL_THRESHOLD} grace=${GRACE_MS / 1000}s`);

const startedAt = Date.now();
for (;;) {
	await sleep(INTERVAL_MS);
	try {
		const ports = resolvePorts(); // 每轮现读配置：install --port / 设置页改端口后自动跟随，无需重启
		if (Date.now() - startedAt < GRACE_MS) {
			// 宽限期内只探测记录，不采取任何动作（避免误杀正在启动的服务器）。
			const ok = await probePort(ports.localPort);
			if (!ok && lastHealthy !== false) { log(`grace: local ${ports.localPort} 暂未应答（宽限期内不动作）`); lastHealthy = false; }
			else if (ok && lastHealthy !== true) { lastHealthy = true; consecutiveFailures = 0; }
			continue;
		}
		await checkOnce(ports);
	} catch (e) {
		log(`check-error: ${e && e.message ? e.message : String(e)}`);
	}
}