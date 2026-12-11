# DshYes 消息通知模块 — 架构与页面设计

状态：设计稿（未实施）。目标版本：dshyes 0.3.0。
参考源码：dsh-notify-me v1.28.x（`lib/client.js`、`lib/host-fallback.js`、`lib/page-bridge.js`）与 dsh-notifier v0.13.1（`src/event-listener.mjs`、`src/host-events.mjs`、`src/rules.mjs`）。

## 1. 目标与非目标

**目标**（用户拍板的功能清单）：

1. 两个触发：**需要你**（审批 / 提问 / 方案确认）+ **回复完成**（含异常收尾 error/aborted 后缀，异常不节流）
2. 划掉页面也响：Web Push 直达（iOS ≥ 16.4 主屏幕网页应用，经 APNs；Android 经 FCM）
3. 点通知回对应会话
4. 前台看着就不响：当前对话静默 + 前后台启发式
5. 按会话静音（简单列表，不做侧栏铃铛 UI）
6. 角标 + 标题标记（顺手抄）

全部基于远程入口 `https://s4.s100.vip:8998`，**零第三方服务、零新增依赖**（node:* 内建 + 浏览器原生 API）。

**非目标**（明确不抄）：webhook 渠道矩阵、IM 入站遥控、通知内按钮裁决（iOS 网页通知本来就不给按钮，notify-me 在 PWA 里也降级成文字提示）、宿主租约之外的同源中继、Windows/macOS 原生通知桥。

## 2. 总体架构

```
                       ┌────────────────────────── DSH host (127.0.0.1:8999) ──────────────────────────┐
                       │                                                                              │
  手机 PWA ◄──Web Push──┤ lib/notify/push.mjs ── VAPID 加密(node:crypto) ── node:http2 ──► FCM / APNs │
  (iOS≥16.4/Android)    │   ▲                                                                        │
       │                │   │ 租约新鲜则静默                                                          │
       │                │   lib/notify/index.mjs ── 订阅 session/event (turn/end·approval/asked) + agent/error
       │                │   lib/notify/rules.mjs  ── 静音/节流/去重/宽限（纯函数，可单测）              │
       │                │   lib/notify/store.mjs  ── ~/.dsh/.dshyes/{vapid.json,push-subscriptions.json} 0600
       │                │   webServer exact 路由 /dshyes/api/push/* + /dshyes/sw.js + manifest + icons │
       │                │            ▲                                                                │
       │  页面活着时     │            │ 心跳(租约) + 设置 + 订阅管理                                    │
       └── fetch ───────┼────────────┘                                                                │
                        │  client/notify/（打进 lib/remote/client.js bundle）                          │
                        │   ├─ watcher: rootCtx.get("uiSession").sessionStatus + sessions 列表 store    │
                        │   ├─ 边沿评估 → SW registration.showNotification / 角标 / 标题标记 / 音效      │
                        │   ├─ presence 心跳（租约 60s，心跳 leaseMs/3 夹在 5–20s）                     │
                        │   └─ notificationclick 恢复：?dshyesOpen=<sessionId> → 打开对应会话           │
                        └──────────────────────────────────────────────────────────────────────────────┘
                       远程入口 (0.0.0.0:8998, dshyes lib/remote/host.js) 把以上路径全部代理出去，
                       密码门 cookie 对 SW 注册/心跳/订阅请求同样生效（同源携带）。
```

**双路径 + 租约去重**（notify-me 的核心设计，照搬）：

- **页面活着**（前台或后台未挂起）：client 侧 watcher 观察 `sessionStatus` 快照，自己弹通知（经 SW `showNotification`），宿主看到租约新鲜 → **不推**。
- **页面死了**（划掉/锁屏/挂起）：心跳停 → 租约过期 → 宿主订阅到事件 → 规则引擎放行 → Web Push 直达系统通知栏。
- 两条路径不会对同一事件双响：宿主只在租约过期时推；client 侧另有 `attentionKeysFired`/`prevById` 边沿去重（页面自身生命周期内）。

## 3. 宿主侧设计（`lib/notify/`，新增目录）

### 3.1 事件订阅（`index.mjs`）

- 订阅 `session/event`（`turn/end`、`approval/asked`）与 `agent/error` 总线。
- **作用域陷阱**（notifier `host-events.mjs` 的教训，照抄其解法）：插件当前 ctx 可能收不到宿主事件（Cordis 按注册 ctx 的 scope tag 过滤）。用 registrar 模式：优先当前 ctx，失败回落 `ctx.root`（须验证 `root.root === root`），**绝不双订阅**（会双份推送）。启动时把订阅来源（current/root/失败）写进 dshyes.log，一条 warn 就够。
- 事件形状对齐官方 `SessionEventMap`：`turn/end` 带 reason（completed/aborted/error/max-tokens）；`approval/asked` detail 带 toolName/reason。
- 提问（ask_user_question）宿主侧事件名实施时核实（候选 `question/asked` 或并入 approval 流）；client 侧 `sessionStatus.pendingInteraction.kind === "question"` 不依赖宿主事件名，页面活着时始终能弹。

### 3.2 规则引擎（`rules.mjs`，纯函数 + 可注入时钟，全可单测）

抄 notifier `rules.mjs` + `event-listener.mjs` 的骨架：

| 规则 | 值 | 来源 |
|---|---|---|
| turn/end 尾沿节流 | 同 session 10s 合并；**仅 completed 节流**，aborted/error/max-tokens 即时 | event-listener.mjs:2-4 |
| 去重 | `session.id:seq`，approval 追加 `hash6(detail)`（toolName/reason 摘要），24h 窗 | event-listener.mjs:510-514 |
| 静音会话 | 心跳带来的 muted 列表（上限 200 条、id 截断，照 page-bridge.js:77-87 的清洗） | host-fallback.js:249-259 |
| 宽限窗 | 用户刚在键盘上（user/* 事件 3 分钟内）→ 只留角标不推送（对标 Codex notification_condition） | rules.mjs:1-12 |
| 异常后缀 | turn/end reason ≠ completed 时标题追加「· 异常收尾」 | 用户功能清单 |

### 3.3 Web Push 协议实现（`push.mjs`，零依赖，~250 行）

- **VAPID**：`node:crypto` 生成 P-256 密钥对；JWT ES256 签名（DER→raw R||S 转换）。私钥只存 `~/.dsh/.dshyes/vapid.json`（0600），公钥经路由下发。密钥对变更 = 旧订阅全部失效，重推 subscription 提示。
- **负载加密**：RFC 8291（ECDH-ES + HKDF-SHA256 + aes128gcm），用 RFC 8291 官方测试向量做单测。
- **投递**：`node:http2` POST 到 subscription.endpoint（FCM `fcm.googleapis.com/fcm/send` / Apple `web.push.apple.com`，endpoint 由浏览器订阅时自带，不硬编码）。header：`TTL`（审批 3600s、完成 86400s）、`Urgency`（high/normal）、`Authorization: vapid t=…,k=…`。
- **失败处理**（notify-me 重试模式）：404/410 → 删订阅；429/5xx/网络错 → 2s/6s 重试两次；每次投递结果记 `lastDelivery` 供设置页显示。
- **推送体默认无内容**（隐私：负载经苹果/谷歌服务器）：只有 类型 + 会话标题 + （审批）toolName·reason 摘录 ≤80 字符脱敏（notifier `redact.mjs` 的 maskSecrets 思路）。带正文摘录作为高级开关，默认关。

### 3.4 存储

| 文件 | 内容 | 权限 |
|---|---|---|
| `~/.dsh/.dshyes/vapid.json` | publicKey + privateKey(jwk) + createdAt | 0600 |
| `~/.dsh/.dshyes/push-subscriptions.json` | endpoint → {p256dh, auth, label, createdAt, lastDelivery}，上限 20 台 | 0600 |
| `~/.dsh/.dshyes/dshyes-general.json` | 复用现有 general 设置文件，新增 `notify` 命名空间（enabled/kinds/mutedSessions/sound/badge/snippet） | 现状（顺手加固 0600） |

写入沿用现有 store 的锁/合并行为（AGENTS 类规则：保留无关键）。

### 3.5 路由（全部 `webServer.register({kind:"exact"})`，挂在现有 `ctx.inject(["webServer"])` 块，lib/host.js:141-190 模式）

| 路由 | 方法 | 说明 |
|---|---|---|
| `/dshyes/api/push/vapid-key` | GET | 只回公钥 |
| `/dshyes/api/push/subscribe` | POST | {subscription, label}；按 endpoint 去重；超 20 台拒绝 |
| `/dshyes/api/push/subscriptions` | GET | 设置页设备列表（endpoint 只回 hash 前 8 位） |
| `/dshyes/api/push/subscribe` | DELETE | 按 endpoint 删 |
| `/dshyes/api/push/presence` | POST | 心跳租约 {alive, lang, muted[], external}；限速 1 次/5s/IP；JSON body gate（防跨站纯文本 POST，照 lib/remote/host.js:87） |
| `/dshyes/api/push/test` | POST | 「试一试」：向全部订阅发测试推送（受密码门保护） |
| `/dshyes/sw.js` | GET | Service Worker 脚本（`Content-Type: text/javascript`，`Cache-Control: no-cache`） |
| `/dshyes/manifest.webmanifest` | GET | PWA manifest（name/start_url "/"、display standalone、icons、theme_color） |
| `/dshyes/icons/icon-{192,512,maskable-512}.png` | GET | 静态资源，放 `lib/notify/icons/` |

远程入口（8998）无需改动：它把非 `/__remote/*` 路径全部代理到 8999，以上路由自动可达，且都在密码门之后。

**SW 作用域**：脚本在 `/dshyes/` 下 → 注册 scope `/dshyes/`，不需要 `Service-Worker-Allowed` 头。推送投递与 scope 无关；`notificationclick` 里 `clients.openWindow("/")` 不受 scope 限制。不用 notify-me 的 selfBundleUrl 双角色技巧（client.js 兼作 SW）——dshyes 的 bundle 由 build-client.mjs 按字节序拼接（STRUCTURE.md 约束），塞 SW 分支进 bundle 风险大于收益，独立小文件（~80 行）更干净、可单测。

### 3.6 notificationclick 回会话

SW 收到点击 → 把 `data.sessionId` 暂存到 SW 全局 → `clients.openWindow("/?dshyesOpen=" + sessionId)`。client 启动时读 `?dshyesOpen=` 参数，经 `rootCtx.get("sessions")` 打开对应会话；参数无效则留在根路径。DSH URL 是否原生支持会话深链未验证——用自有参数 + client 解析，不依赖 DSH 路由。

## 4. 客户端设计（`client/notify/`，新目录，进 build-client PARTS）

### 4.1 服务查找（notify-me client.js:3844-3900 的教训，必须照抄）

- **不要**把 `uiSession` 写进 `inject` 映射——cordis inject 是硬门，服务缺失时整条 entry 不激活，web boot audit 直接失败。用 `rootCtx.get(name)` 惰性查找（失败再试 `rootCtx.reflect.get`）。
- 交互源只有一个分支：dshyes 只支持 dsh ≥ 0.2.2-rc.1，即 `sessionStatus`（`Map<sessionId, {running, pendingInteraction, completionUnread}>`）。notify-me 的双版本适配器（pendingInteractions 旧支）不需要。
- 会话列表：`lookupService("sessions")` → `binding(cur).session.subscribe/getSnapshot`（当前会话 face 观察）+ 列表 store `byId` 摘要（running/pendingInteraction/completed/displayTitle）扫非当前会话。
- 当前会话 id：`lookupService("layout")`。

### 4.2 边沿评估（evaluateRow，抄 notify-me client.js:3660-3730 骨架）

- 每 session 维护 `prevById` 基线 {running, pendingKeys[], completed, seeded}；行消失 40 次才丢基线（BASELINE_MISSING_LIMIT，防子代理会话来去泄漏）。
- **新 pending key 出现** → 「需要你」通知（kind: approval/plan-review/question；文案取 toolName·reason，160 字符截断）。
- **非当前会话 completed 且之前 running** → 「回复完成」通知；当前会话完成 → 只留标题标记，不弹。
- 静音会话仍喂基线（解除静音后从下一个边沿开始提醒，不回放旧事件）。
- 首次评估只 seed 不弹完成（防挂载瞬间假完成边沿），但已存在的 pending 补弹一次。

### 4.3 前后台启发式（抄 notify-me）

- 可见性：`document.visibilityState`；前后台判定加 **idleMinutes: 3**（前台 3 分钟无键鼠输入算离开，client.js:259）。
- 「需要你」：页面可见且就是当前对话 → 只标题标记；其余情况弹。
- 「完成」三档设置：仅后台（默认）/ 仅当前对话静默 / 总是提醒。
- 子代理会话默认静音（ignoreSubagent 设置，默认开）。

### 4.4 展示层

- 统一走 SW `registration.showNotification`（页面前后台都能弹；data 带 {kind, sessionId, url}）。
- `notificationclick` 在 SW 里处理（见 3.6）。
- 角标：`navigator.setAppBadge(待答数+完成未读数)`；正在看的/静音的/子代理不计；平台无接口时设置项灰掉（iOS 不支持，照 notify-me 的降级处理）。
- 标题标记：`🔔 需要你 · …` / `✅ 回复完成 · …`，打开对应会话即撤。
- 音效：WebAudio 合成双音型（需要你/完成不同），设置默认关。
- 权限引导：`Notification.requestPermission()`；iOS 上未安装 PWA 时显示引导卡「添加到主屏幕」+ 版本要求（iOS ≥ 16.4）。

### 4.5 presence 心跳（抄 page-bridge.js createPresence，简化版）

- 每 `leaseMs/3`（60s 租约 → 20s，夹在 5–20s）POST `/dshyes/api/push/presence`。
- `pagehide` 发 `alive:false` 立即释放租约（划掉即推，不等 60s）。
- 心跳携带 lang + muted[] + external（用户「外部转发」开关，默认开——我们没有独立外部渠道，external=false 时连 Web Push 也停）。
- SW 记录最近 push 的 id 集合，client 启动时经 postMessage 拉取，边沿评估跳过（跨路径双响的最后一道保险）。

### 4.6 构建接入

- 新目录 `client/notify/`（顶层 const/function，无 module.exports，遵守 STRUCTURE 约束）；`scripts/build-client.mjs` PARTS 追加；`apply/index.js` INITS 追加 `["notify", function(){ initNotify(ctx); }]`（隔离 throw，一个 init 挂不影响其它）。
- **不改 `lib/remote/client.js`**（构建产物）。

## 5. 页面设计（设置页新增「消息通知」节）

位置：`DshYesSettingsPage` 堆叠序列 **远程配置 → 消息通知 → 语音 → 地图**，沿用 `sectionDivider`（SettingsTab divider 类名，与用户此前要求的灰线分割一致）。新文件 `client/notify/section/index.js` 导出 `NotifySection`，locale zh/en 走现有 `LOCALE_NS`。

```
┌─ 消息通知 ────────────────────────────────────────────┐
│ ① 状态与开关                                           │
│   [开关] 启用通知提醒                                    │
│   权限：已允许 ✓ / 未请求 [允许通知] / 被拒绝(附指引)      │
│   iOS 提示条：需「添加到主屏幕」后启用（iOS ≥ 16.4）       │
│   推送通道：已订阅 2 台设备 · 上次投递 成功/失败(原因)      │
│                                                        │
│ ② 什么时候提醒                                          │
│   回复完成：( )仅后台(默认) ( )总是提醒 ( )从不            │
│   需要你：[开关] 始终提醒（含前台）  [开关] 子代理会话静音   │
│   [开关] 提示音   [开关] 桌面角标   [开关] 标签页标题标记    │
│                                                        │
│ ③ 静音的会话                                            │
│   · 会话A标题 [取消静音]                                 │
│   [静音当前会话]（读 layout 当前 id + displayTitle）      │
│   上限 200，列表可滚动                                    │
│                                                        │
│ ④ 试一试（不受总开关限制，notify-me 模式）                  │
│   [测试「需要你」]  [测试「回复完成」]                     │
│   → POST /dshyes/api/push/test，页面活着时当场弹           │
│                                                        │
│ ⑤ 设备与订阅                                            │
│   · iPhone ····ab12cd34  2026-12-10  [删除]              │
│   · Desktop Chrome ····ef56gh78  2026-12-09  [删除]      │
│   （endpoint 只显示 hash 前 8 位；>20 台时提示先清理）      │
│                                                        │
│ ⑥ 高级设置（收起，默认折叠）                               │
│   [开关] 推送带内容摘录（脱敏，≤80 字符；默认关，           │
│          说明：负载经 Apple/Google 服务器）                │
│   租约/心跳调试行：lease 剩余秒数 · 上次心跳 · SW 状态       │
└────────────────────────────────────────────────────────┘
```

交互细节：

- 所有开关即时 PUT `/dshyes/api/general`（notify 命名空间，Object.assign 合并沿用现状）。
- 「允许通知」按钮 → requestPermission + 注册 SW + subscribe + 首次 presence；成功后 ①区状态行刷新，并自动发一条测试推送验证全链路。
- 被拒绝权限时显示系统级指引（iOS 设置→通知；Chrome 站点设置），不反复弹 requestPermission。
- 设备删除即时 DELETE；删完 0 台时 ①区显示「无设备订阅，划掉页面将收不到推送」。
- 语言跟随现有 locale 绑定（zh/en），通知文案宿主侧按心跳 lang 选择。

## 6. 三条关键时序

**A. 审批·人不在（划掉页面）**：host 收 `approval/asked` → 规则引擎（非静音、非宽限窗、去重通过）→ 租约已过期 → VAPID 加密 → http2 POST APNs → iOS 横幅「🔔 DSH · 审批请求 · Bash rm -rf…」→ 点按 → openWindow(`/?dshyesOpen=<sid>`) → client 打开该会话 → 会话内裁决。

**B. 完成·页面活着在后台**：client watcher 见非当前会话 completed 边沿 → SW showNotification（宿主因租约新鲜不推）→ 点按同上。

**C. 完成·异常收尾**：turn/end reason=error → 不节流、即时推，标题「✅ 回复完成 · 异常收尾」；同一 session 10s 内多条只推最后一条（尾沿合并）。

## 7. 风险与未决

| # | 风险 | 缓解 |
|---|---|---|
| 1 | **Android + 中国大陆：FCM 不通** → Web Push 对 Android 失效（iOS 走 Apple 通道大概率可用，需真机验证） | 先确认 ta 的手机系统；若 Android 需备选（Bark 类自建/第三方渠道）再议，不阻塞 iOS 路径 |
| 2 | 插件 ctx 收不到 session/event（scope tag） | registrar 模式 + ctx.root 回落 + 启动日志（notifier host-events.mjs 全套照抄） |
| 3 | 提问类事件的宿主侧事件名未核实 | client 侧不依赖；宿主侧实施时抓事件总线确认，拿不到就只推 approval/turn-end |
| 4 | 远程入口密码门与 SW 更新/心跳的交互（登出后 SW 仍注册） | 可接受：推送是服务器行为不经门；订阅管理路由在门后；SW 脚本 no-cache |
| 5 | dshyes-general.json 现有明文秘密（haToken 等）权限未收紧 | 顺手：写入路径统一 0600 |
| 6 | iOS PWA cookie 与 Safari 不共享 → PWA 内需重新登录一次 | 正常体验，引导文案说明 |
| 7 | 会话深链 `?dshyesOpen=` 非 DSH 原生参数 | client 自行解析打开；失败留在根路径，不白屏 |

## 8. 测试计划

- **单测**（node --test，进 test/）：rules.mjs 纯函数全分支；push.mjs 用 RFC 8291 官方测试向量验加密；VAPID JWT 结构；lease 状态机（心跳/过期/pagehide 释放）；订阅存储去重/上限/410 清理。
- **本地 E2E**：假订阅端点（本机 http server 收推送）走通 subscribe→test→投递→410 删除全链路。
- **真机**：iPhone（s4.s100.vip:8998 安装 PWA → 允许通知 → 划掉 → 收推送 → 点按回会话）；Android 视风险 #1 结论。mock fetch 不算数（notifier AGENTS 规矩：真实 HTTP 形状必须真机/协议级验证）。

## 9. 实施切分

| 阶段 | 内容 | 估算 |
|---|---|---|
| P1 宿主核心 | lib/notify/{index,rules,push,store}.mjs + 路由 + sw.js/manifest/icons + 单测 | ~700 行 + 测试 ~300 |
| P2 客户端 | client/notify/（watcher/边沿/presence/SW 接线/展示层）+ build PARTS | ~500 行 |
| P3 设置页 | NotifySection + locale + 试一试/设备列表 | ~250 行 |
| P4 真机验证 | iOS 全链路 + 异常收尾 + 租约切换（活→死→活）| 记录 gaps |

P1 完成即可用 curl 验证订阅与测试推送；P2+P3 后全链路。每阶段独立提交，host 侧改动需重启 dsh web（会话断几秒，提前打招呼）。