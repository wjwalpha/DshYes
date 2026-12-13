/**
 * dshyes 腾讯会议：宿主侧接线。
 *
 * 从 dsh-tencent-meeting 1.5.3 移植（原插件已随迁移卸载），三块注册：
 *  - 14 个 tm_* 工具（ctx.tools）
 *  - tm-* 技能（ctx.skills，随 prefs.outputSkills 开关）
 *  - /tmeet/api 面板路由（webServer，auth: 'required' 由宿主鉴权）
 *
 * 与原插件的差异：
 *  - 没有 cordis Config 行：默认值 + ~/.dsh/.dshyes/tmeet/config.json（config.js）；
 *  - 数据目录 ~/.dsh/plugin-data/dsh-tencent-meeting → ~/.dsh/.dshyes/tmeet；
 *  - 路由鉴权不再走 connection.requestRejection（新版 DSH 已移除），
 *    改用 webServer.register 的 auth: 'required'。
 */
import { registerTools } from './tools.js';
import { registerSkills } from './skills.js';
import { registerRoutes } from './routes.js';
import { readConfig, dailyCallBudget } from './config.js';
import { setDailyBudget } from './cli/exec.js';

export function applyTmeet(ctx) {
    // 用量闸门的上限来自配置：启动时同步一次（改配置重启生效）
    setDailyBudget(dailyCallBudget());
    // 工具：注册进 ctx.tools，随卸载一起反注册
    ctx.effect(() => registerTools(ctx, readConfig()), 'dshyes: tmeet tools');
    // 技能：同上
    ctx.effect(() => registerSkills(ctx), 'dshyes: tmeet skills');
    // HTTP：等 webServer 可用后挂 /tmeet/api 子树
    ctx.inject(['webServer'], (scoped) => {
        const dispose = registerRoutes({ ctx: scoped, getConfig: readConfig });
        scoped.effect(() => dispose, 'dshyes: tmeet routes');
    });
}
