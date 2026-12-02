# STRUCTURE — DshYes 项目结构

本文件面向**维护者 / 贡献者**，描述源码的目录组织、每个模块的职责、构建流程和加新功能的规范。

用户向文档见 [`README.md`](README.md)（功能介绍）。

## 顶层目录

```
dshyes/
├── bin/dshyes.mjs          CLI 入口（systemd 服务管理）
├── client/                 Web UI SDK 源码（按功能拆分，14 个目录）
├── lib/                    服务端源码（按功能拆分，11 个模块 + archive vendored + homeassistant）
├── scripts/build-client.mjs  客户端构建脚本（client/ → lib/remote/client.js）
├── node_modules/           安装产物（gitignored）
├── cordis.patch.yml        profile patch（本包的注入 marker 条目）
├── package.json            npm 清单 + DSH peerDeps（唯一入口声明）
└── README.md / STRUCTURE.md / LICENSE
```

**不是 git repo** —— 删除/移动前先复制到 `/tmp` 或自己设好备份。

## 客户端：`client/`（14 个 feature 目录）

浏览器侧代码。**不构建到独立产物，而是拼接成单文件** `lib/remote/client.js`，由 DSH Web 壳通过 `window.__ModuleLoader__.load({id:"dshyes", factory})` 加载。

| 目录 | 内容 | 约 13 行 → 581 行 |
|---|---|---|---|
| `shell/` | ModuleLoader 包装器 + css registry（ORDER/PKG）+ 工具函数（readJson/messageOf/browseer/qrDataUri/copyText/CopyIcon） | 182 |
| `settings-access/` | `RemoteAccessSection`（远程入口设置页，期望优先级 80） | 538 |
| `voice/section/` | `VoiceSection`（语音设置页，含 createApi） + `VoiceNavIcon` | 253 |
| `voice/mic/` | `VoiceMicButton`（input activity 录音按钮） | 188 |
| `remote-nav/` | `RemoteAccessNavIcon`（设置左栏入口图标） | 187 |
| `archive/` | **vendored 压缩 factory（minified，不要拆分 / 不要重读）** | 56 |
| `ui-optimization/pinch-guard/` | 双指缩放禁用 | 31 |
| `ui-optimization/model-editor/` | 模型配置编辑器（sglang 兼容、PUT partial-merge） | 274 |
| `ui-optimization/keyboard/` | 键盘 guard：Enter 发送/换行模式、IME guard、composer 提升 | 169 |
| `ui-optimization/swipe/` | 侧栏手势（右滑打开 / 左滑关闭） | 581 |
| `ui-optimization/lightbox/` | 图片 lightbox | 87 |
| `ui-optimization/session-menu/` | 会话长按菜单（export / delete / rename） | 163 |
| `homeassistant/` | 家庭智能仪表盘聊天节点（`haDashboardView` + `haDashboardDefinition` + `initHaDashboard`） | 215 |
| `apply/` | `apply(ctx)` 主入口 + exports（`{apply, inject}`）+ 关闭 wrapper | 81 |

**约束**

- 顺序敏感：`scripts/build-client.mjs` 的 `PARTS` 列表就是唯一的真相源，**沿用原 `client.js` 的字节序**。
- `shell/` 和 `apply/` 负责 wrapper；其它目录只输出 feature 代码（顶层 `const` / `function` / `register`）。
- **不要编辑 `lib/remote/client.js`** —— 下次构建会被静默覆盖。改 `client/` 里的对应目录。

## 服务端：`lib/`（按功能拆分）

| 路径 | 职责 | 约 8–464 行 |
|---|---|---|
| `host.js` | **薄编排器**（原 1462 行，208 行 incl. 头注释）。导出 `name="dshyes"` + `inject` 数组；装配 `ctx.effect`（prefix 注册）和 `ctx.inject`（exact 注册） | 208 |
| `lan/` | LAN 面板：`MARKER` / `lanAddresses` / `panelTarget` / `buildInjectedBlock` / `injectBlock` / `remotePortFromState` / `createProxyHandler` | 153 |
| `settings/` | 通用配置 API（`/dshyes/api/general`）：GET/PUT，`Object.assign` merge | 45 |
| `provider-editor/` | 模型配置 YML 解析/写回 + settings/probe-model handler（authored partial-merge PUT + `supportsDeveloperRole` 同步） | 464 |
| `voice/` | ASR 配置（`voice-asr.json`）：GET/PUT/探测 models + POST `/asr` 转录 | 165 |
| `imggen/` | ComfyUI 生图（t2i/i2i）：buildT2iGraph / buildI2iGraph / pollForImages / uploadReferenceImage / N `/img-gen` | 280 |
| `sessions/` | 会话 file-content / rename / export / delete（file-system-walk by `.dsh/sessions/<group>/<session>`） | 136 |
| `homeassistant/` | 家庭智能集成：`homeassistant.js`（HomeAssistantClient + HomeAssistantWsClient） + `dashboard.js`（DASHBOARD_META_KIND + DashboardSnapshot） + `config.js`（readHaSettings 合并默认值） + `tools.js`（14 个 ha_* 工具） + `index.js`（applyHa：配置读取 + client/ws + ctx.effect + 注册 14 工具 + tools/pre-execute 审批门） | 12 |
| `api/read-body.js` | `readBody(req)` 共用小工具 | 8 |
| `remote/host.js` | **vendored 远程入口**（登录页、scrypt 认证、防爆破、转发），不动 | 1347 |
| `remote/client.js` | Web UI SDK bundle（构建产物，**不要手改**） | 3228 |
| `archive/` | vendored 归档管理器（源自 `@michengai/dsh-archive-manager`，17 文件，**不要重读/不要拆分**） | — |
| `tui/` | **本地 TUI**（HTTP-based，独立 CLI 客户端）：`client.mjs`（token 读取 / cookie 获取 / 调 /api/*） + `index.mjs`（终端 UI 主循环：会话选择 / 对话 / 切换模型 / 斜杠命令） | 173+265 |
| `vendor/qrcode.js` | vendored QR encoder（MIT） | 2297 |

### 端点清单

**ctx.effect（前缀 `/dshyes/api`，流式）**

| 端点 | handler |
|---|---|
| `/dshyes/api/settings` | `createSettingsHandler`（GET 404/parse→200；PUT partial-merge PUT） |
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

**末尾 prefix（最后注册，兜底转发）**

| 端点 | handler |
|---|---|
| `/dshyes/api`（prefix） | `createProxyHandler`（转发到远端入口端口） |

所有 prefix 端点由 `ctx.webServer.register({kind:"prefix", path:"/dshyes/api/<name>", ...})` 注册，exact 端点由 `ctx.inject` 注册。

**Home Assistant 没有 HTTP 端点** —— 14 个 `ha_*` 工具通过 `ctx.tools.register(defineTool({...}))` 注册，审批门通过 `ctx.on("tools/pre-execute", ...)` 挂载；设置写入通用配置文件（`~/.dsh/.dshyes/dshyes-general.json`）的 `haEnabled` / `haBaseUrl` / `haToken` / `haRequireApproval` / `haAllowedDomains`。

## 构建 / 验证

```sh
# 改 client/ 里的源码后：
node scripts/build-client.mjs          # 重新生成 lib/remote/client.js（byte-order 保证）

# 改 lib/ 后（语法 + 导出检查）：
node --check lib/host.js lib/lan/index.js lib/settings/index.js \
  lib/provider-editor/index.js lib/voice/index.js lib/imggen/index.js \
  lib/sessions/index.js lib/api/read-body.js \
  lib/homeassistant/homeassistant.js lib/homeassistant/dashboard.js \
  lib/homeassistant/config.js lib/homeassistant/tools.js lib/homeassistant/index.js

# 端到端 smoke test（见 README 安全章节；需 DSH host 运行）：
# DSH_HOME=~/.dsh node lib/host.js  # 不由本仓库直接运行，由 DSH 注入
```

**重要不变量**

- `lib/remote/client.js` 是构建产物 —— 直接编辑会在下次构建时被覆盖。
- `lib/archive/` 和 `lib/vendor/qrcode.js` vendored —— 不要重写、不要拆。
- `lib/remote/host.js` vendored 远程入口 —— 不要重写。
- **JSX 构建必须用 Babel 模式 `jsxs("tag", {style: ..., children: [...]})`**，不能用旧式 variadic 调用 `jsxs("tag", {style: ...}, child1, child2)`。React 18.3.1 的 jsx-runtime 签名是 `jsxs(type, config, key, source, self)` — 第三个位置参数会被当作 `key` 而不是子元素，导致 outer div 渲染为空。`client/homeassistant/index.js` 曾因 `lib/remote/client.js` 过时未重建而复现此问题（2026-11-26）。修改 client/ 后必须 `node scripts/build-client.mjs` 重建，否则黑框白屏。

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

**客户端侧步骤**

1. 建 `client/<feature>/index.js`，写 feature 代码（顶层 `const`/`function`/`register`，**不要 `module.exports`** —— 拼接到 bundle 里）。
2. 编辑 `scripts/build-client.mjs` 的 `PARTS` 数组，插入 `<feature>/index.js` 路径（按依赖顺序放置）。
3. 跑 `node scripts/build-client.mjs` —— 检查生成的 `lib/remote/client.js` 行数和 byte diff。

**服务端侧步骤**

1. 建 `lib/<feature>/index.js`，导出独立的 handler 工厂（`createXxxHandler(deps)` 模式）。
2. 在 `lib/host.js` 顶部加 import + 装配调用（`ctx.effect` for prefix / `ctx.inject` for exact）。
3. 在 `STRUCTURE.md` 和 `README.md` 更新模块表 + 端点清单。

**主入口注册顺序（不要交叉）**

```
client/shell/                  # 0. 包装 + css + helpers（最先拼接）
...client/<feature>/           # N. 按实际依赖序
client/apply/                  # M. 主入口 apply() + exports（最后拼接）
```

## 排除项（确认不进包）

- `node_modules/`（依赖目录）
- `bin/dshyes.mjs` 本身**不在** `files` 数组中（`files=["lib","bin","cordis.patch.yml"]`，CLI 通过 npm bin 链接）
- vendored 的 `lib/remote/host.js` / `lib/archive/` / `lib/vendor/qrcode.js` 不进任何 build。

## 当前状态（0.1.0）

- ✅ client 14-folder split（byte-identical 前 13 parts，新增 homeassistant，14 parts）
- ✅ lib split（薄编排器 + 10 模块 + vendored）
- ✅ 归档管理器（vendored）
- ✅ 通用配置 / ASR / provider-editor / img-gen / sessions（都有 handler）
- ✅ Home Assistant 集成（14 个 ha_* 工具 + tools/pre-execute 审批门 + 仪表盘聊天节点 + 通用配置切换）
- ⚠️ 2026-11-26：发现 `lib/remote/client.js` 过时未重建 → JSX 用旧式 variadic 模式 → outer div 渲染为空黑框。源码 `client/homeassistant/index.js` 本已是正确 Babel 模式（`children: [...]`），仅需 `node scripts/build-client.mjs` 即可恢复。**修改 client/ 必须重建**。
