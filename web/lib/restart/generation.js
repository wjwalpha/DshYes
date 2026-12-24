/**
 * 宿主「代」标识：进程启动时生成一次，重启即变。
 * 注入页面的自检脚本与 /dshyes/api/host-generation 端点都读它——
 * 两者同进程，永远同步。
 */
export const HOST_GENERATION = `${process.pid}:${Date.now()}`;
