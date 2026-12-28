# DshYes

DSH Web 的常驻多设备服务——**一个 npm 包，全部功能自包含，不依赖任何其它插件**。

对外是密码门 + systemd 常驻的远程入口；对 DSH Web GUI 是 Home Assistant、语音、生图等功能扩展；另带一个全功能终端 TUI（`dshyes tui`）。

> 架构与源码组织见 [STRUCTURE.md](STRUCTURE.md)；开发中遇到的问题与解法见 [NOTICE.md](NOTICE.md)。

## 功能一览

### 网络层 · 远程入口

- **密码门**：登录页 + scrypt 认证 + 防爆破（per-client 5 次失败 / 60s → 60s 全局封禁）；首次连接引导设置密码（两次输入验证）
- **服务生命周期**：systemd 常驻（`Restart=always` + `RestartSec=5`，开机自启），CLI `dshyes install / start / stop / restart / status / uninstall`
- **LAN 面板**：当前入口 URL（点击复制）+ 二维码
- **通用设置**：跨设备共享配置（Enter 键模式等）

### 功能层 · DSH Web GUI 扩展

- **Home Assistant 集成**：14 个 `ha_*` 工具（实体 / 状态 / 历史 / 服务调用 / 区域 / 设备 / 模板 / 场景 / 仪表盘 / 等待状态 / 通知 / 天气…），`ha_call_service` 按服务域白名单拦截 + 敏感工具逐次审批，`ha_dashboard` 对话内渲染仪表盘卡片
- **语音输入**：云端 ASR（OpenAI 兼容接口），input 区录音按钮 + 设置页
- **地图工具**：高德 / OSM 双源地图与路线规划——驾车·公交·步行·骑行路线卡（静态地图图片 + 高德深链 + 分段指引）、地理编码 / 反地理编码 / POI 搜索；设置页一键配置，Key 只存服务端、浏览器只见"已配置"状态
- **模型配置编辑器**：Web UI 内编辑模型配置（partial-merge 保存、sglang `supportsDeveloperRole` 兼容、服务端探测）；按模型显示 / 保存 headroom（压缩前预留输出空间，未配置 = 默认 65536）
- **上下文压缩配置**：设置页通用配置「压缩比例」卡片（全局触发比例，灰字默认 80，保存结果显示在卡片上）；保存后服务端把配置镜像进 preset 内嵌的 compaction-basic 块（幂等）；保存 + 重启 dsh web 后生效
- **归档管理器**：设置页 + 侧栏双入口；归档与恢复（单条 / 整工作区 / 跨项目批量）、全文检索与预览、收藏与闲置整理、孤儿子代理清理；8 国内置语言
- **会话管理**：重命名 / 导出（NDJSON）/ 删除
- **重启服务**：账号菜单（登录旁）「重启服务」项——等效终端 `dshyes restart` 但免密码：进程自己就是 `dshyes.service` 主进程且单元 `Restart=on-failure` 时直接退出由 systemd 拉起（RestartSec=5 后自动恢复），否则回退免密 sudo；点击后遮罩提示 + 轮询，服务回来自动刷新页面；本地入口与远程入口（手机）都可用
- **生图**：`POST /dshyes/api/img-gen`（t2i / i2i，ComfyUI 后端，agent 调用，无 UI）
- **腾讯会议**：14 个 `tm_*` 工具——会议创建 / 修改 / 取消、列表 / 搜索 / 详情 / 入会链接、云录制与逐字稿、智能纪要、时间轴、待办、参会人贡献分析、会议简报与复盘生成；会议组件随包自带（`lib/vendor/tmeet` 全平台二进制，免安装）；设置页功能总开关——关闭时退出 CLI 登录并清理本地数据，工具立即拒绝执行，设置页与侧栏入口隐藏

### 终端 TUI · `dshyes tui`

纯本地客户端（ink + React），复用 systemd 上跑的 web 服务，不启动自己的 host / profile。

- **对话**：per-token 真流式（`session/follow` WebSocket）；推理与文本分卡片；工具调用状态卡（running → ✓ / error）；工具与 turn 耗时标签
- **提问卡**：`ask_user_question` 在 TUI 内渲染交互卡片——数字键 / 方向键选择、Enter 提交、✅ / ⚠️ 状态（与 web 端同一 $events 通道，实时应答）；宿主 waterfall frame（计划评审等不走 tool/call 的提问）同样经此卡片应答
- **turn 控制**：Esc / Ctrl+C 取消运行中的 turn；双击 Ctrl+C 退出
- **会话管理**：Launchpad 会话列表（过滤 / 搜索 / 置顶）、`--session <id>` 直连、切会话加载微信式历史、fork / export / delete / rename
- **模型切换**：`/model` 键盘选择器（↑↓ 选模型 → Enter → 推理强度二级 → Enter 确认，Esc 逐级返回；与当前相同提示"已是当前模型"）、`/model <provider/model>` 直切、`/use`（dsh-tui parity）
- **斜杠命令**：`/sessions` `/launchpad` `/new` `/resume` `/clear` `/export` `/delete` `/fork` `/pin` `/title` `/status` `/cost` `/theme` `/lang` `/vim` `/agentview` `/compact` `/details` `/settings` `/setup` `/about` `/skill:<名称>` `/plan` `/help` 等；未识别的斜杠命令转发网关命令注册表执行（如 `/plan` 由网关 plan-mode 注册）
- **shell 模式**：`! <命令>` 在对话里直接跑 shell 命令
- **自定义命令**：项目文档（project files）展开
- **输入体验**：QueueDock 排队输入、工具 diff 预览、ctx% / cost HUD、@file mentions、历史搜索、vim 模式、像素鲸鱼（dsh-tui parity）
- **计划面板**：`todo/write` 事件渲染 📋 计划条（✓ 完成 / ● 进行中 / ○ 待办），turn 开始自动重置，切会话从历史回填（dsh-tui parity）
- **转录细节**：`/details` 面板或 Ctrl+O 三档循环切换工具卡片（折叠预览 / 展开全文 / 隐藏）+ 推理内容显隐（dsh-tui parity）
- **会话引用**：`@` 候选包含其他会话（sessionReferenceResolver），↑↓ 选择 / Enter·Tab 确认 / 数字键直选，插入后提交时自动注入该会话近期消息摘要，消息流中渲染为 🔗 引用卡（dsh-tui parity）
- **上下文压缩**：`/compact` 调网关 commands/execute（未挂载压缩服务时明确提示），compaction 事件实时显示
- **技能调用**：`/skill:<名称> [说明]` 手动载入技能——`/skill:` 列出可用技能，读取正文以 `<skill>` 块注入对话（对齐 dsh-tui skill-invocation；未提供正文路径的技能按原文发送，由模型自行载入）
- **XML 工具输出**：工具结果为纯 XML 时渲染为树状结构（标签层级 + 属性值，超 12 行子节点折叠为 `… +N 行`，Ctrl+O 展开全文；对齐 dsh-tui xml-tool-output）
- **转向（steering）**：忙时（turn 运行中）发新消息不再静默丢弃，而是经 `session/prompt mode:"steer"` 注入当前步骤（↪ 转向卡显示；网关不支持转向时自动退回排队；对齐 dsh-tui steering）
- **计划评审**：`/plan` 进入计划模式后，模型提交计划时宿主 frame 渲染 📋 计划评审卡——计划全文灰框、批准项绿色高亮，Enter 即经 $events 通道应答放行（对齐 dsh-plan-mode）

### 页面优化层 · 移动 / LAN 适配

| 功能 | 实现 |
|---|---|
| 禁双指缩放 | pinch-guard |
| 侧栏滑动手势（右开 / 左关） | swipe |
| + 按钮点击不弹 IME | keyboard guard |
| 图片放大查看 | lightbox |
| 会话长按菜单（export / delete / rename） | session-menu |
| 文件卡片长按 ≈ 鼠标右键（下载等菜单） | long-press-menu |
| 纯 HTTP 浏览器兼容 | `crypto.randomUUID` polyfill |

## 安装

```sh
npm install https://github.com/wjwalpha/DshYes/releases/download/v0.4.0-0/dshyes-0.4.0-0.tgz
```

最新版本见 <https://github.com/wjwalpha/DshYes/releases>。

## 使用

```sh
dshyes install [--port <n>] [--bind <ip>] [--force]
dshyes start | stop | restart | status
dshyes uninstall
dshyes tui [--session <id>]
```

- `--port` 远程入口端口（默认 3080）；本地 host 自动用 `<n>+1`
- `--bind` 绑定地址（默认 `127.0.0.1` 仅本机；`0.0.0.0` 全部；或具体 IP）
- `--force` 端口被占用时杀死旧 `dsh web` 进程并硬启动
- `dshyes uninstall` 会交互式询问是否同时卸载 dshyes 插件（答 y 执行 `dsh plugin --profile web remove dshyes`）

### 首次连接流程

未设置密码时访问入口地址 → 设置页 → 两次输入验证 → 登录页 → 登录 → 会话 cookie → 进入 Web GUI（与远程共享同一套会话）。

### 安装做了什么

1. **用户权限阶段**：写 / 校验 `~/.dsh/.dshyes/dshyes.json`（0600，仅属主可读）
2. **sudo 无头阶段**：校验端口未被占用 → 写 systemd unit（`/etc/systemd/system/dshyes.service`）→ daemon-reload → 开机自启

### 看门狗（用户级 `dsh-watchdog.service`）

系统级 `dshyes.service` 负责跑 `dsh web` 并在**进程退出**时重启（`Restart=on-failure`）；用户级 watchdog 补上 systemd 做不到的 **HTTP 级健康检查**：每 30s 探测远程入口（dshyes.json 的 port）与本地端口（port+1）——两端口均由配置推导，`install --port` 改端口后自动跟随，进程活着但连续 5 次探测不应答（约 2.5 分钟）且 dshyes.service 处于 active 时，SIGTERM（15s 不退则 SIGKILL），随后由 dshyes.service 自动拉起。仅远程入口不应答只告警不 kill（远程入口可在设置里关闭）。启动后 3 分钟宽限期内不做任何动作。

- 源码：仓库 `daemon/watchdog.mjs`；部署：`cp daemon/watchdog.mjs ~/.dsh/.dshyes/watchdog.js && systemctl --user daemon-reload && systemctl --user restart dsh-watchdog`
- 日志：`~/.dsh/.dshyes/watchdog.log`（超 256KB 自动截断保留尾部）
- 注意：kill dsh web 会断开所有活跃会话，阈值因此刻意保守；进程已退出时 watchdog 不动手（那是 systemd 的职责）。

### 配置文件位置（`~/.dsh/.dshyes/`）

- `dshyes.json` — 远程入口状态（hosts / port / sessionDays / publicUrl / auth）
- `voice-asr.json` — 云端 ASR 配置（url / model / language）
- `dshyes-general.json` — 跨设备通用设置（Enter 键模式、Home Assistant：`haEnabled` / `haBaseUrl` / `haToken` / `haRequireApproval` / `haAllowedDomains`、地图：`mapProvider` / `mapAmapKey` / `mapTimeoutMs`、腾讯会议：`tmeetEnabled`）
- `dshyes.log` / `web.log` — 服务日志；`web.log` 含 `dsh web: <url>?token=<token>` 行（每次 dsh web 启动追加），`dshyes tui` 据此拿 token
- `watchdog.js` / `watchdog.log` — 看门狗脚本（由仓库 `daemon/watchdog.mjs` 部署而来）及其日志（见上「看门狗」）

## 安全

- scrypt 16B 盐值 / 64B key + `timingSafeEqual`；HMAC 签名会话 cookie（30 天）
- 防爆破：per-client 5 次失败 / 60s → 60s 全局封禁
- DSH host 仅 loopback 绑定（`127.0.0.1:<port>+1`），dshyes 作上行监听器 + 密码门反向代理
- 页面注入使用 marker（`<!-- dshyes-inject -->`），二次注入幂等

## 参考与致谢

本项目的 TUI 与部分功能参考了以下开源项目，特此致谢：

- **[dsh-tui](https://github.com/dsh-tui/dsh-tui)**（MIT）—— `dshyes tui` 的功能与交互参照对象。像素鲸鱼头部的渲染路径（LogoV2）、per-token 流式行为、段落/换行的排版约定、`!` shell 模式、`.claude/commands` 自定义命令、主题设计语言、双击 Ctrl+C 退出等均参照或移植自该项目。范围说明：只对齐社区版 dsh-tui 插件的功能与 UI，不实现官方 dsh-tui-plugin，也不做 DSH core 的全面集成。
- **[dsh-ui-whale](https://github.com/lhh010/dsh-ui-whale)** by @lhh010（BSD-3-Clause）—— 像素鲸鱼的美术素材来源。动画帧（25×40 字符网格）由其手绘 Excel  artwork 转换而来；分层 sprite 合成语义（摆尾 / 拍鳍 / 爱心 / 睡眠 Z / 眨眼可独立并行）移植自其 `src/client/sprite.ts`；`scripts/verify-whale-idle.mjs` 保证与原插件逐像素一致。原始版权说明保留在 `lib/tui/whaleFrames.mjs` / `lib/tui/whaleLayers.mjs` 文件头。
- **[dsh-map-tools](https://github.com/HorusJiang/dsh-map-tools)** by @HorusJiang（MIT）—— 地图工具的功能与实现参照对象。路线 / 地理编码 / POI 工具、高德与 OSM/OSRM 双源客户端、静态地图与路线卡片渲染（含回合尾部折叠）移植自其 v0.7.4；dshyes 侧改动：配置改存 `dshyes-general.json` 并走 `/dshyes/api/map/config`、去掉回环围栏与 `?open=true`、设置卡改用 dshyes 字典与样式约定。
- **[dsh-archive-manager](https://github.com/MichengAI/dsh-archive-manager)** by @MichengAI（`@michengai/dsh-archive-manager`）—— 归档 / 工作区注册这套功能的参考对象：`lib/archive/` 的 workspaceRegistry 接口（RPC id、`lib/workspace.js` 的挂接方式）参照其实现；dshyes 侧改动：接口自持实现不依赖该插件运行，收藏域、缓存重建、跨工作区移动、孤儿清理等为 dshyes 自有扩展。
- **[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)**（`@deepseek-ai/dsh`）—— dshyes 所扩展的宿主平台：Web GUI、会话 / 模型 / 审批 RPC、`$events` 提问卡通道均来自 DSH 本身；提问卡的应答语义参照其官方 web 客户端实现。

## 许可

[MIT](LICENSE)