# DshYes

DSH Web 常驻多设备服务管理器——**一个 npm 包，全部功能自包含，不依赖任何其它插件**。

npm 形式（`bin` 入口 + `install/start/stop/restart/status/uninstall` CLI + sudo re-exec 写 systemd unit + journal 日志）。

## 架构

```
外网 ──→ 穿透(<port>) ──→ 0.0.0.0:<port> (dshyes)
                              │
                              ├── 第一部分·网络层  ── 密码门 (scrypt + 登录页 + 防爆破)
                              │                     首次连接 → 设置页 (两次输入验证)
                              │                     服务生命周期 (systemd, RestartSec=5)
                              ▼
                         127.0.0.1:<port>+1 (DSH host, 仅 loopback)
                              │
                              ├── 第二部分·功能层  ── Home Assistant 工具 (14 个 ha_* + 审批门 + 仪表盘卡片)
                              │                     语音输入 (云端 ASR) / 模型编辑器 / 归档管理器
                              │                     会话管理 API / 通用设置 / 生图 / LAN 面板
                              │
                              └── 第三部分·页面优化层 ── pinch-guard / swipe / keyboard / lightbox
                                                          session-menu / LAN 面板 / polyfill
```

- **DSH host**：stock loopback 绑定（`127.0.0.1:<port>+1`），不暴露到网络
- **dshyes**：独立的上行监听器，密码门反向代理到 loopback
- **穿透**指向 `<port>` 端口即可全外网使用

## 第一部分 · 网络层

负责「远程入口」和「服务生命周期」。

### 远程入口（密码门）

- 登录页 + scrypt 认证 + 防爆破（per-client 5 次失败 / 60s → 60s 全局封禁）+ 内嵌设置页
- 首次连接引导：未设置密码 → 设置页（两次输入验证）→ 303 → 登录页 → 303 + 会话 cookie
- 内嵌设置页两大块：**通用配置** / **远程配置**，中间灰线分隔

### 服务与自启

- 终端关闭不掉、崩溃自动拉起（`Restart=always` + `RestartSec=5`）、开机自启
- 状态文件 `~/.dsh/.dshyes/dshyes.json`（0600，属主仅自己：`version` / `enabled` / `hosts` / `port` / `sessionDays` / `publicUrl` / `auth`）
- `dshyes install/start/stop/restart/status/uninstall` CLI

## 第二部分 · 功能层

在 DSH Web GUI 内扩展的具体能力。

### Home Assistant 集成

在 DSH 对话里直接让 agent 控制你的家庭自动化。

- **14 个工具**：`ha_health` / `ha_list_entities` / `ha_get_state` / `ha_history` / `ha_call_service` / `ha_list_areas` / `ha_list_devices` / `ha_events` / `ha_render_template` / `ha_list_scenes` / `ha_dashboard` / `ha_wait_for_state` / `ha_notify` / `ha_weather`
- **审批门**：`tools/pre-execute` 钩子——非 `ha_*` 直通；`ha_call_service` 按服务域白名单拦截；`ha_call_service` 与 `ha_render_template`（敏感工具）逐次审批
- **仪表盘**：call `ha_dashboard` 后在对话里渲染完整快照卡片（实体列表 + 场景 chips + 最近事件），不需要独立页面
- **配置**：通用配置区（dshyes 配置 → 通用配置）：`haEnabled` / `haBaseUrl` / `haToken` / `haRequireApproval` / `haAllowedDomains`，保存后立即生效

### 语音输入（云端 ASR）

- OpenAI 兼容接口的云端语音转文字
- 触发、录音预览、API 配置页（`client/voice/` + `lib/voice/`）
- 配置：`/dshyes/api/asr-settings`、`/dshyes/api/asr-models`、`/dshyes/api/asr`（POST）

### 模型配置编辑器

- Web UI 内编辑模型配置（partial-merge PUT 保存、sglang `supportsDeveloperRole` 兼容、服务端探测）

### 归档管理器

- 源自 `@michengai/dsh-archive-manager`：设置页 + 侧栏双入口
- 归档与恢复（单条 / 整工作区 / 跨项目批量 / 恢复）
- 全文检索与预览、收藏与闲置整理、侧栏快捷菜单、孤儿子代理清理与永久删除；8 国内置语言

### 局域网面板（LAN 面板）

- 当前入口 URL（点击复制）+ 二维码
- 注入 `crypto.randomUUID` polyfill（纯 HTTP 浏览器兼容）

### 会话管理 API

- `/dshyes/api/session/rename` — 重命名会话
- `/dshyes/api/session/export` — 导出（NDJSON）
- `/dshyes/api/session/delete` — 删除会话

### 通用设置（跨设备共享）

- `/dshyes/api/general` — Enter 键模式等通用配置，跨设备共享

### 生图（agent 调用，无 UI）

- `POST /dshyes/api/img-gen` — t2i/i2i，ComfyUI 后端，输出落盘
- `GET /dshyes/api/img-gen/file?name=<文件>` — 读取输出文件

## 第三部分 · 页面优化层

UI 体验与移动端适配（统一放在 `client/ui-optimization/`）。

| 功能 | 实现 |
|---|---|
| 页面兼容修复 | `lib/host.js`（`webServer.tapIndex` 注入 crypto.randomUUID polyfill） |
| 手机 / LAN 适配 | pinch-guard 禁双指缩放 |
| 手机侧栏 | 滑动手势（右滑打开 / 左滑关闭） |
| 手机 / 触控 | + 按钮键盘 guard（点击 + 不弹 IME，菜单依然一键弹出） |
| 手机侧栏 | 删除弹窗正确置顶（`[data-shell-overlay]` z-index 80） |

## 安装

```sh
npm install https://github.com/wjwalpha/DshYes/releases/download/v0.1.0/dshyes-0.1.0.tgz
```

- 或从 Release 页下载 tarball 后本地 `npm install ./dshyes-0.1.0.tgz`
- 最新版本请见 <https://github.com/wjwalpha/DshYes/releases>

---

## 使用

```sh
dshyes install [--port <n>] [--bind <ip>] [--force]
dshyes start | stop | restart | status
dshyes uninstall
dshyes tui [--session <id>]   # 终端 UI：对话、切换模型、斜杠命令
```

- `dshyes uninstall` 会先交互式询问是否同时卸载 dshyes 插件；答「y」时执行 `dsh plugin --profile web remove dshyes`，答「n」则保留插件。非交互终端下插件移除默认跳过。

### `dshyes tui` — 终端 UI

`dshyes tui` 启动一个本地终端 UI，作为 ~/.npm-global/bin/dsh 进程的**客户端**，复用 systemd 上跑的 web 服务：

- 读取 `.dshyes/web.log` 中最近的 `dsh web: <url>?token=<token>` 行拿 token
- 通过 `GET /connect?token=...&interactions=none` 拿 signed API cookie
- 通过 `POST /api/session/list` / `session/prompt` / `session/events` / `session/selectModel` 等驱动对话

支持：会话列表（`/sessions`）、对话（自由文本输入，排队模式）、模型切换（`/model`）、重命名会话（`/title`）、查看帮助（`/help`）等。
不启动自己的 host / profile——纯本地客户端。

- `--port <n>`　远程入口端口（默认 3080）；本地 host 自动用 `<n>+1`
- `--bind <ip>`　远程入口绑定地址（默认 `127.0.0.1` 仅本机；`0.0.0.0` 全部；或具体 IP）
- `--force`　　　　端口被占用时杀死旧 `dsh web` 进程并硬启动

## 首次连接流程

未设置密码时访问入口地址 → 设置页 → 两次输入验证 → 303 → 登录页 →
登录 → 303 + 会话 cookie → 进入同一 Web GUI（共享同一套会话）。

## 安装做了什么

1. **用户权限阶段**：写 / 校验 `~/.dsh/.dshyes/dshyes.json`（仅属主）
2. **sudo 无头阶段**：校验 3080 端口未被占用 → 写 systemd unit → daemon-reload → 设置开机自启

## 生成的 unit / 状态文件

- Unit：`/etc/systemd/system/dshyes.service`（`Restart=always` + `RestartSec=5` + enabled）
- 状态文件：`~/.dsh/.dshyes/dshyes.json`（0600，属主仅自己）
  - `version`、`enabled`、`hosts`、`port`、`sessionDays`、`publicUrl`、`auth`

## 配置文件位置

dshyes 服务会在 `~/.dsh/` 下创建 `.dshyes/` 目录，所有 dshyes 相关配置文件都存放在这个目录下：

- `.dshyes/dshyes.json` — 远程入口状态（hosts / port / sessionDays / publicUrl / auth），0600 权限
- `.dshyes/voice-asr.json` — 云端 ASR 配置（url / model / language）
- `.dshyes/dshyes-general.json` — 跨设备通用设置（如 Enter 键模式、Home Assistant 配置：`haEnabled` / `haBaseUrl` / `haToken` / `haRequireApproval` / `haAllowedDomains`）
- `.dshyes/dshyes.log` — 服务日志
- `.dshyes/web.log` — dsh web 启动日志：含 `dsh web: <url>?token=<token>` 行（每次 dsh web 启动追加），dshyes tui 据此拿 session token

`~/.dsh/` 根目录中不再放置任何 dshyes 相关文件。

## 安全

- scrypt 16B 盐值 / 64B key + `timingSafeEqual` 校验
- HMAC 签名的会话 cookie（30 天有效）
- 防爆破：per-client 5 次失败 / 60s → 60s 全局封禁
- loopback bind + 0600 权限
- 验证注入使用 marker（`<!-- dshyes-inject -->`），二次注入幂等

## 源码结构

源码目录组织（顶层目录、14 个客户端 feature 目录、server 端点清单、构建/验证流程、新增功能规范）见 [`STRUCTURE.md`](STRUCTURE.md)。

## 许可

[MIT](LICENSE)
