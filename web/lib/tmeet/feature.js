/**
 * 腾讯会议功能总开关。
 *
 * 标记放在 ~/.dsh/.dshyes/dshyes-general.json 的 tmeetEnabled 键（默认开启），
 * 刻意放在 tmeet 数据目录之外：关闭功能时数据目录整个删掉，标记得活下来。
 * 关闭动作（purgeTmeetData）：停事件总线 → 退出 CLI 登录 → 删数据目录，
 * 全部 best-effort，失败原因带回给界面，不抛异常。
 */
import fs from 'node:fs';
import nodePath from 'node:path';
import { GENERAL_SETTINGS_PATH, readGeneralSettings } from '../settings/index.js';
import { tmeetDir } from './config.js';
import { logout } from './services/auth.js';
import { stopEventConsumers } from './services/events.js';

/** 功能是否开启；键缺失 = 开启（兼容旧安装）。 */
export function isFeatureEnabled() {
    return readGeneralSettings().tmeetEnabled !== false;
}

/** 写开关并返回新值。 */
export function setFeatureEnabled(on) {
    let raw = {};
    try {
        raw = JSON.parse(fs.readFileSync(GENERAL_SETTINGS_PATH, 'utf8'));
    }
    catch {
        /* 缺失或损坏 → 从零开始合并 */
    }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw))
        raw = {};
    raw.tmeetEnabled = on === true;
    fs.mkdirSync(nodePath.dirname(GENERAL_SETTINGS_PATH), { recursive: true });
    fs.writeFileSync(GENERAL_SETTINGS_PATH, JSON.stringify(raw, null, 2));
    return raw.tmeetEnabled;
}

/**
 * 关闭功能时的清理：停事件消费与 bus、退出腾讯会议登录（与终端共用，一起退）、
 * 删整个数据目录（config/store/prefs/缓存/会话工作区都在里面）。
 * 返回失败原因列表；空数组 = 清干净了。
 */
export async function purgeTmeetData(binary, timeoutMs) {
    const notes = [];
    try {
        await stopEventConsumers();
    }
    catch (e) {
        notes.push(`事件总线停止失败：${e.message}`);
    }
    try {
        const r = await logout({ binary, timeoutMs, confirm: true });
        if (!r.ok)
            notes.push(`退出登录失败：${r.message}`);
    }
    catch (e) {
        notes.push(`退出登录失败：${e.message}`);
    }
    try {
        fs.rmSync(tmeetDir(), { recursive: true, force: true });
    }
    catch (e) {
        notes.push(`删除数据目录失败：${e.message}`);
    }
    return notes;
}
