/**
 * tmeet 部署配置（原 dsh-tencent-meeting 的 cordis Config 行）。
 *
 * dshyes 没有每插件 Config 行，这里直接用默认值；要改就写
 * $DSH_HOME/.dshyes/tmeet/config.json（JSON 对象，未知字段忽略），重启生效。
 * 字段语义与原插件 Config 一致：
 *  - tmeetBinary:      腾讯会议组件路径，留空自动查找
 *  - cliVersion:       期望的组件版本
 *  - requestTimeoutMs: 单条命令超时（毫秒）
 *  - listCacheTtlMs:   会议列表快照有效期（毫秒）
 *  - dailyCallBudget:  本地粗略计数的单位（只计数不拦截，满了自动清零）
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EXPECTED_VERSION } from './cli/locate.js';

const DEFAULTS = {
    tmeetBinary: '',
    cliVersion: EXPECTED_VERSION,
    requestTimeoutMs: 20000,
    listCacheTtlMs: 600000,
    dailyCallBudget: 60
};

function dshHome() {
    const explicit = String(process.env.DSH_HOME || '').trim();
    if (explicit)
        return explicit;
    return path.join(os.homedir(), '.dsh');
}

export function tmeetDir() {
    return path.join(dshHome(), '.dshyes', 'tmeet');
}

function configFile() {
    return path.join(tmeetDir(), 'config.json');
}

/** 读原始配置对象；文件缺失/损坏/不是对象时返回 {}（全部走默认值）。 */
export function readRawConfig() {
    try {
        const raw = JSON.parse(fs.readFileSync(configFile(), 'utf8'));
        if (raw && typeof raw === 'object' && !Array.isArray(raw))
            return raw;
    }
    catch {
        /* 缺失或损坏 → 默认值 */
    }
    return {};
}

/** 工具/路由用的视图：{ binary, timeoutMs, expectedVersion }。 */
export function readConfig() {
    const raw = readRawConfig();
    const timeoutMs = Number(raw.requestTimeoutMs);
    return {
        binary: typeof raw.tmeetBinary === 'string' ? raw.tmeetBinary : DEFAULTS.tmeetBinary,
        timeoutMs: Number.isFinite(timeoutMs) && timeoutMs > 0 ? timeoutMs : DEFAULTS.requestTimeoutMs,
        expectedVersion: typeof raw.cliVersion === 'string' && raw.cliVersion.trim() ? raw.cliVersion.trim() : DEFAULTS.cliVersion
    };
}

/** 每日调用预算（只计数不拦截）；非法值回落默认。 */
export function dailyCallBudget() {
    const v = Number(readRawConfig().dailyCallBudget);
    return Number.isFinite(v) && v >= 0 ? v : DEFAULTS.dailyCallBudget;
}
