# STRUCTURE — DshYes 架构

面向**维护者 / 贡献者**：目录组织、模块职责、构建验证、新功能规范。
用户向功能介绍见 [README.md](README.md)；开发中遇到的问题与解法见 [NOTICE.md](NOTICE.md)。

## 总体拓扑

```
外网 ──→ 穿透(<port>) ──→ 0.0.0.0:<port> (dshyes 远程入口)
                              │
                              ├── 网络层 ── 密码门 (scrypt + 登录页 + 防爆破)
                              │             首次连接 → 设置页 (两次输入验证)
                              │             服务生命周期 (systemd, RestartSec=5)
                              ▼
                         127.0.0.1:<port>+1 (DSH host, 仅 loopback)
                              │
                              ├── 功能层 ── Home Assistant 工具 (14 ha_* + 审批门 + 仪表盘卡片)
                              │             语音输入 (云端 ASR) / 模型编辑器 / 归档管理器
                              │             会话管理 API / 通用设置 / 生图 / LAN 面板
                              │
                              └── 页面优化层 ── pinch-guard / swipe / keyboard / lightbox
                                                session-menu / LAN 面板 / polyfill

dshyes tui ──(HTTP + WebSocket)──→ 同一个 DSH host
    token：读 web.log 最新一条 `dsh web: <url>?token=` 行
    身份：/connect?token=…&interactions=answer → 共享 cookie（单 peer，见下）
```

- **DSH host**：stock loopback 绑定，不暴露到网络
- **dshyes**：独立上行监听器，密码门反向代理到 loopback
- **TUI**：纯 HTTP/WebSocket 客户端，不启动自己的 host / profile

## 顶层目录

```
dshyes/                       # git 仓库（main 分支）
├── bin/dshyes.mjs            CLI 入口：服务管理 + tui 子命令（--port/--bind/--force/--unit-only/--session）
├── client/                   Web UI SDK 源码（15 个 feature 目录，构建时拼接为单文件 bundle）
├── lib/                      服务端 + TUI 源码（见下）
├── daemon/watchdog.mjs       看门狗（源码）：dsh web HTTP 健康监视 + 假死 kill（重启由 dshyes.service 负责）；部署到 ~/.dsh/.dshyes/watchdog.js，见 README「看门狗」
├── scripts/build-client.mjs  客户端构建脚本（client/ → lib/remote/client.js）
├── test/                     tui-unit / tui-extra / tui-smoke / sessionref / skillcmd / xmltree / qdetail 单测；cancel-live / stream-live 真网关 E2E；tui-e2e/ pty 真 TUI E2E（/model、/skill:、Ctrl+C、steering、XML 树、plan 评审）
├── cordis.patch.yml          profile patch（本包的注入 marker 条目）
├── package.json              npm 清单 + DSH peerDeps（唯一入口声明）
├── README.md / STRUCTURE.md / NOTICE.md / LICENSE
└── node_modules/             （gitignored）
```

## 客户端：`client/`（15 个 feature 目录）

浏览器侧代码。**不构建为独立产物，而是拼接成单文件** `lib/remote/client.js`，由 DSH Web 壳通过 `window.__ModuleLoader__.load({id:"dshyes", factory})` 加载。

| 目录 | 内容 |
|---|---|
| `shell/` | ModuleLoader 包装器 + css registry（ORDER/PKG）+ 工具函数（readJson / messageOf / browseer / qrDataUri / copyText / CopyIcon） |
| `settings-access/` | `RemoteAccessSection`（远程入口设置页，期望优先级 80）；通用配置含压缩比例卡片（全局 thresholdRatio，保存结果显示在卡片内） |
| `voice/section/` | `VoiceSection`（语音设置页，含 createApi）+ `VoiceNavIcon` |
| `voice/mic/` | `VoiceMicButton`（input activity 录音按钮） |
| `remote-nav/` | `RemoteAccessNavIcon`（设置左栏入口图标） |
| `archive/` | **vendored 压缩 factory（minified，不要拆分 / 不要重读）** |
| `ui-optimization/pinch-guard/` | 双指缩放禁用 |
| `ui-optimization/model-editor/` | 模型配置编辑器（sglang 兼容、PUT partial-merge）；按模型 headroom 字段 |
| `ui-optimization/keyboard/` | 键盘 guard：Enter 发送/换行模式、IME guard、composer 提升 |
| `ui-optimization/swipe/` | 侧栏手势（右滑打开 / 左滑关闭） |
| `ui-optimization/lightbox/` | 图片 lightbox |
| `ui-optimization/session-menu/` | 会话长按菜单（export / delete / rename） |
| `homeassistant/` | 家庭智能仪表盘聊天节点（`haDashboardView` + `haDashboardDefinition` + `initHaDashboard`） |
| `maptools/` | 地图工具客户端（移植自 dsh-map-tools v0.7.4，MIT）：`__maptools` IIFE——设置卡 `MapSection` + 导航图标 + 路线工具卡 + 回合尾部静态地图（含 `__pure` 纯函数出口，供 `test/maptools.test.mjs` 直测发布分片） |
| `apply/` | `apply(ctx)` 主入口 + exports（`{apply, inject}`）+ 关闭 wrapper；`DshYesSettingsPage` 把通用/远程（`RemoteAccessSection`）、语音（`VoiceSection`）、地图（`__maptools.Section`）堆叠成**单个**「dshyes配置」设置条目（不再是三个独立侧栏项） |

**约束**

- 顺序敏感：`scripts/build-client.mjs` 的 `PARTS` 列表是唯一真相源，**沿用原 `client.js` 的字节序**。
- `shell/` 和 `apply/` 负责 wrapper；其它目录只输出 feature 代码（顶层 `const` / `function` / `register`，**不要 `module.exports`**）。
- **不要编辑 `lib/remote/client.js`** —— 下次构建会被静默覆盖。改 `client/` 里的对应目录。

## 服务端：`lib/`

| 路径 | 职责 |
|---|---|
| `host.js` | **薄编排器**：导出 `name="dshyes"` + `inject` 数组；装配 `ctx.effect`（prefix 注册）和 `ctx.inject`（exact 注册） |
| `lan/` | LAN 面板：`MARKER` / `lanAddresses` / `panelTarget` / `buildInjectedBlock` / `injectBlock` / `remotePortFromState` / `createProxyHandler` |
| `settings/` | 通用配置 API（`/dshyes/api/general`）：GET/PUT，`Object.assign` merge |
| `provider-editor/` | 模型配置 YML 解析/写回 + settings/probe-model handler（authored partial-merge PUT + `supportsDeveloperRole` 同步）；压缩配置：`parseCompactionHeadroom` / `setCompactionModelHeadroom` / `setCompactionThresholdRatio` + `syncEmbeddedCompactionConfig`（把顶层 compaction-basic 配置镜像进 preset-standard 内嵌标记块，幂等） |
| `voice/` | ASR 配置（`voice-asr.json`）：GET/PUT/探测 models + POST `/asr` 转录 |
| `imggen/` | ComfyUI 生图（t2i/i2i）：buildT2iGraph / buildI2iGraph / pollForImages / uploadReferenceImage |
| `sessions/` | 会话 file-content / rename / export / delete（walk `.dsh/sessions/<group>/<session>`） |
| `homeassistant/` | 家庭智能集成：`homeassistant.js`（HTTP+WS client）+ `dashboard.js`（快照卡片）+ `config.js`（readHaSettings）+ `tools.js`（14 个 ha_* 工具）+ `index.js`（applyHa：装配 + tools/pre-execute 审批门） |
| `maptools/` | 地图工具（移植自 dsh-map-tools v0.7.4，MIT）：`clients/`（amap / osrm / nominatim / photon）+ `tools/`（routes / geocode / poi）+ `config.js`（readMapSettings / mapConfigSummary / applyMapConfigPatch，key 只落 `dshyes-general.json`）+ `config-route.js` / `staticmap-route.js` + `types.js` / `geo.js`；`index.js` 导出 `applyMapTools(ctx)`（工具注册 + webServer exact 路由 + 保存后 live 重建） |
| `restart/` | GUI「重启服务」：`index.js`（`createRestartHandler`：MainPID 自退出主路径 + `sudo -n systemctl` 回退 + 503 setup 提示；`injectRestartScript` 幂等注入 `<head>`）+ `menu-inject.js`（账号菜单插「重启服务」项 + 遮罩轮询 reload；客户端脚本，**不走 client/ 构建**，由 host 内联） |
| `api/read-body.js` | `readBody(req)` 共用小工具 |
| `remote/host.js` | **vendored 远程入口**（登录页、scrypt 认证、防爆破、转发），不重构；API 放行名单与代理头只做过外科式增补（如 `/restart` 放行 + `x-dshyes-restart` 头转发） |
| `remote/client.js` | Web UI SDK bundle（构建产物，**不要手改**） |
| `archive/` | vendored 归档管理器（源自 `@michengai/dsh-archive-manager`，**不要重读 / 不要拆分**） |
| `vendor/qrcode.js` | vendored QR encoder（MIT） |
| `vendor/tmeet/` | vendored 腾讯会议 CLI 全套二进制（5 平台，v1.1.0，MIT）；locate.js 优先用它，无需全局 npm 安装 |
| `tui/` | **终端 TUI**（独立 CLI 客户端，见下节） |

### 端点清单

**ctx.effect（前缀 `/dshyes/api`，流式）**

| 端点 | handler |
|---|---|
| `/dshyes/api/settings` | `createSettingsHandler`（GET 404/parse→200；PUT partial-merge） |
| `/dshyes/api/settings/compaction-headroom` | provider-editor 子路由：GET 解析（default / ratio / ratioDefault / models[]）；PUT 按模型 headroom 或全局 thresholdRatio，写后 `syncEmbeddedCompactionConfig` 镜像进 preset 内嵌块 |
| `/dshyes/api/probe-model` | `createProbeModelHandler`（GET） |
| `/dshyes/api/asr-settings` | `createAsrSettingsHandler`（GET/PUT/clear） |
| `/dshyes/api/asr-models` | `createAsrModelsHandler`（GET 地址探测） |
| `/dshyes/api/asr` | `createAsrHandler`（POST 上传 webm→转录） |
| `/dshyes/api/img-gen` | `createImgGenHandler`（GET 状态 / POST t2i·i2i） |
| `/dshyes/api/img-gen/file?name=<f>` | 同一 handler（GET 图片文件） |

**ctx.inject（exact 注册，在 proxy 之前）**

| 端点 | handler |
|---|---|
| `/dshyes/api/file-content?path=<abs>` | `createFileContentHandler`（GET） |
| `/dshyes/api/general` | `generalHandler`（GET/PUT） |
| `/dshyes/api/session/rename` | `createSessionRenameHandler`（POST） |
| `/dshyes/api/session/export` | `createSessionExportHandler`（GET） |
| `/dshyes/api/session/delete` | `createSessionDeleteHandler`（POST） |
| `/dshyes/api/map/config` | `createMapConfigHandler`（GET 摘要不回显 key / POST 白名单补丁 + live 重建工具） |
| `/dshyes/api/map/staticmap` | `createStaticMapHandler`（GET 路线静态地图图片，key 留在服务端） |
| `/dshyes/api/restart` | `createRestartHandler`（POST + `x-dshyes-restart: 1` 头；MainPID 自退出 / sudo 回退 / 503 setup；远程入口放行名单已含 `/restart` 并转发该头） |

**末尾 prefix（最后注册，兜底转发）**

| 端点 | handler |
|---|---|
| `/dshyes/api`（prefix） | `createProxyHandler`（转发到远端入口端口） |

所有 prefix 端点由 `ctx.webServer.register({kind:"prefix", …})` 注册，exact 端点由 `ctx.inject` 注册。

**Home Assistant 没有 HTTP 端点** —— 14 个 `ha_*` 工具通过 `ctx.tools.register(defineTool({...}))` 注册，审批门通过 `ctx.on("tools/pre-execute", ...)` 挂载；设置写入 `~/.dsh/.dshyes/dshyes-general.json` 的 `haEnabled` / `haBaseUrl` / `haToken` / `haRequireApproval` / `haAllowedDomains`。

**地图工具没有专属设置文件** —— 路线/地理编码/POI 工具同样经 `ctx.tools.register` 注册（`applyMapTools`，`lib/host.js` 装配）；provider / key / 超时写入 `dshyes-general.json` 的 `mapProvider` / `mapAmapKey` / `mapTimeoutMs`，`/dshyes/api/general` 的 GET 会剥掉 `mapAmapKey`（key 只经 `/dshyes/api/map/config` 暴露 `hasMapAmapKey` 布尔）。

## 终端 TUI：`lib/tui/`

纯 HTTP/WebSocket 客户端（ink 7 + React 19），复用 systemd 上跑的 web 服务，**不启动自己的 host / profile**。

入口链：`bin/dshyes.mjs tui [--session <id>]`（参数解析）→ `App.mjs`（主应用组件树；token / cookie 经 `client.mjs` 的 `readToken` / `getSharedCookie`）。

### 连接与身份（核心架构，勿破坏）

网关每次 `/connect` 新建一个 owner peer，`$events/result` 校验 HTTP peer === 持有 $events WS 的 peer。因此：

- `client.mjs` 的 `getSharedCookie()` —— **全进程共享一个 peer**（memoized Promise，失败不缓存）：$events 流与所有 `/api/*` HTTP 调用用同一份 cookie。
- `resetSharedCookie()` —— WS 断开后服务端回收旧 peer，重连前必须 reset 换新。
- follow WS（per-token 流式）用**独立的新 peer**（裸 `getCookie()`）——网关一个 peer 只允许一条 WS，共享必 409。

### 通道

| 通道 | 用途 |
|---|---|
| `GET /connect?token=…&interactions=answer` | 拿签名 cookie（answer peer） |
| `$events` WebSocket（`/api/remote.mux`） | open 问题的 waterfall 帧 → `answerRemoteEvent`（`$events/result`）应答 |
| `session/follow` WebSocket | per-token 真流式（增量消息，turn/end 检测） |
| `/api/session/*` 等 HTTP RPC | list / prompt / selectModel / cancel / fork / delete / export / state / answerQuestion（continued 兜底） |

### 模块

- **组件**（`components/`）：`Launchpad`（会话列表 overlay，Esc/ctrl+c 关闭）/ `SessionsList` / `MessagesList`（`toolVisibility`/`showReasoning` 渲染期过滤 + 工具卡三档；UserMessage 把 @session 引用/摘要头渲染为 🔗 引用卡、`<skill>` 块渲染为技能卡、转向消息渲染为 ↪ 转向卡；ToolMessage 纯 XML 结果走 `xmltree` 树渲染）/ `AgentView` / `PromptInput`（含 `locked`：提问卡显示期间 ↑↓ 不进输入历史；@ 候选合并 session mentions；候选列表打开时 ↑↓ 选择（环绕）、Enter/Tab 确认、1-9 数字直选）/ `QuestionCard`（也承接宿主 waterfall frame 建卡——plan 评审不走 tool/call；📋 计划评审：q.detail 灰框全文、intent.approve 绿色高亮）/ `TodoPanel`（📋 计划条）/ `DetailsOverlay`（转录细节面板，↑↓/Tab/Esc）/ `ModelOverlay`（模型/推理强度两级选择器，Enter 确认 · Esc 逐级返回，`exitOnCtrlC:false` 下 Ctrl+C 语义归 App）/ `StatusLine` / `SidePanel` / `HistorySearch` / `SetupWizard` / `Whale`（像素鲸鱼）
- **支撑库**：`client.mjs`（网关客户端；含 `commandsExecute` / `commandsList` / `sessionReferenceCandidates` / `modelCatalog` / `skillsList`）/ `sessionref.mjs`（dsh-session: 引用 URI 编解码 + mention 解析，对齐 @deepseek-ai/dsh-session-reference wire format）/ `skillcmd.mjs`（`/skill:` 解析 + `<skill>` 块渲染，对齐 dsh-tui skill-invocation）/ `xmltree.mjs`（零依赖 XML 树渲染 + 折叠预算，对齐 dsh-tui xml-tool-output）/ `qdetail.mjs`（问题卡 q.detail 本地化 zh→en 优先 + 80 行截断 + plan-review 判定）/ `debug.mjs`（`DSHYES_TUI_DEBUG=1` → `/tmp/tui-debug.log` 全链路日志）/ `sessions.mjs` / `history.mjs` / `settings.mjs` / `editor.mjs` / `mention.mjs`（@file）/ `project-files.mjs`（自定义命令）/ `markdown.mjs` / `model-meta.mjs`（token/cost）/ `tool-args.mjs`（JSON-string 工具参数解析）/ `notify.mjs` / `i18n.mjs` / `themes.mjs` / `styles.mjs` / `vim.mjs` / `whale*.mjs`

### 约束（历史决策，勿违反）

- ink 7 + React 19（ink 4 的 fs/reconciler 与 ink 5+ 不兼容）
- 不新建 profile；不读 `~/.dsh/.dshyes/dshyes.json`（那是外部 LAN 凭证文件）
- 每次启动重新读 `web.log` 拿 token（dsh web 重启后 token 会变）
- 审批（y/n）有意留在 web 端——`$events` 通道没有转发的审批事件（见 NOTICE）

## 构建 / 验证

```sh
# 改 client/ 里的源码后（必须，否则黑框白屏）：
node scripts/build-client.mjs          # 重新生成 lib/remote/client.js（byte-order 保证）

# 改 lib/ 后（语法检查）：
find lib bin -name '*.mjs' -exec node --check {} \;

# 单测（无需网关）：
node --test test/*.test.mjs

# 真网关 E2E（需 dsh web 在跑 + 一个测试会话）：
node --test test/cancel-live.mjs test/stream-live.mjs

# pty 真 TUI E2E（fork 专用会话驱动整条键盘链路；见 test/tui-e2e/README.md）：
node test/tui-e2e/fork-session.mjs fork <参照会话id>
python3 test/tui-e2e/tui-parity.py <fork-id> /tmp/tui-e2e-out
python3 test/tui-e2e/tui-ctrlc.py <fork-id> /tmp/tui-e2e-out
node test/tui-e2e/fork-session.mjs delete <fork-id>
```

**重要不变量**

- `lib/remote/client.js` 是构建产物——直接编辑会在下次构建时被覆盖。
- `lib/archive/`、`lib/vendor/qrcode.js`、`lib/vendor/tmeet/`、`lib/remote/host.js` 是 vendored——不要重写、不要拆。
- **JSX 必须用 Babel 模式 `jsxs("tag", {children:[…]})`**，不能用旧式 variadic 调用（原因见 NOTICE §3）。

## 如何加一个新功能

```
client/                        # 客户端（SDK 侧）
├── <feature-namespace>/       # 嵌套目录（用你的 slug）
│   └── <sub>/                 # 子特征（可选）
│       └── index.js           # 模块代码（不要 wrapper）
│
lib/                           # 服务端（host 侧）
└── <feature-namespace>/
    └── index.js               # handler/逻辑模块（不要顶层 API route）
```

**客户端侧**

1. 建 `client/<feature>/index.js`，写 feature 代码（顶层 `const`/`function`/`register`，**不要 `module.exports`**——会拼进 bundle）。
2. 编辑 `scripts/build-client.mjs` 的 `PARTS` 数组，按依赖顺序插入路径。
3. 跑 `node scripts/build-client.mjs` —— 检查生成的 `lib/remote/client.js` 行数和 byte diff。

**服务端侧**

1. 建 `lib/<feature>/index.js`，导出独立的 handler 工厂（`createXxxHandler(deps)` 模式）。
2. 在 `lib/host.js` 顶部加 import + 装配调用（`ctx.effect` for prefix / `ctx.inject` for exact）。
3. 同步更新 README.md（功能）与本文件（模块表 + 端点清单）。

**主入口注册顺序（不要交叉）**：`client/shell/`（最先拼接）→ `client/<feature>/`（按依赖序）→ `client/apply/`（最后拼接）。

## 排除项（确认不进包）

- `node_modules/`（依赖目录）
- `bin/dshyes.mjs` 不在 `files` 数组本体（`files=["lib","bin","cordis.patch.yml"]`，CLI 通过 npm bin 链接）
- vendored 的 `lib/remote/host.js` / `lib/archive/` / `lib/vendor/qrcode.js` / `lib/vendor/tmeet/` 不进任何 build
