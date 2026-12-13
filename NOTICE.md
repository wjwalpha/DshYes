# NOTICE — DshYes 开发问题录

记录开发中实际遇到的问题、根因与解法。按主题组织，时间线以 `git log` 为准。
遇到诡异故障时先查这里——大部分坑都踩过一次并留了解法。

## 1. 提问卡显示「0 个问题」（commit f4de383）

- **现象**：agent 调用 `ask_user_question` 后，TUI 渲染出「❓ 0 个问题」的空卡片。
- **根因**：durable `tool/call` 事件里的 `arguments` 是 **JSON 字符串**，不是对象；TUI 直接取 `args?.questions` 得到 undefined。
- **解法**：新增 `lib/tui/tool-args.mjs` 的 `parseToolArguments(raw)`——字符串则 `JSON.parse`（失败返回原值不抛错），对象直接透传。
- **教训**：wire 格式字段以真实事件样本为准，不要凭 schema 猜；工具参数在不同通道（HTTP RPC / durable 事件）里编码不同。

## 2. TUI 确认无效、必须 web 确认（commit 07fe0ae）——最大的坑

- **现象**：TUI 提问卡上按确认没反应（⚠️），同一个问题在 web GUI 一点就答。
- **根因**（三层叠加）：
  1. **应答通道错**：open 状态的问题只能经 `$events` 事件流应答（waterfall 帧 → `$events/result`）；RPC `userQuestions/answer` 只接受 continued 问题，对 open 一律返回 false。dshyes 此前没有 $events 客户端。
  2. **peer 身份错**：网关每次 `/connect` 新建一个 owner peer，`$events/result` 校验「发 HTTP 的 peer === 持 $events WS 的 peer」。dshyes 多处各自 `getCookie()` 轮换 cookieRef → 应答走了别的 peer → `Remote event result belongs to another Peer` → 只剩 RPC 兜底 → false。
  3. **一 peer 一 WS**：follow WS 与 $events 流共享同一 cookie → 网关 409 → 实时卡片渲染也挂了。
- **解法**：
  - `client.mjs`：`getSharedCookie()` memoized 单一 peer 全进程共享（失败不缓存）+ `resetSharedCookie()`；所有 HTTP 站点改用共享 cookie。
  - `App.mjs`：events effect 独占写 cookieRef；重连先 reset 换新 peer（WS 断开后服务端回收旧 peer）；重试耗尽（10 次）清空 cookie 防 401；follow WS 用独立新 peer。
- **连带修复**：
  - Enter 提交时 stale closure 发出空选择 → 显式传新算出的 answers；
  - waterfall 帧先于工具卡片到达的竞态 → `pendingQuestionRef` 同步镜像 + 帧缓冲（≤10）；
  - 提交后不验证就显示 ✅ 会假成功 → settle 验证：轮询 `sessionState` 直到 `pendingInput` 里的问题消失；失败自动退回 RPC 兜底。
- **教训**：
  - 官方 web 客户端是单连接、单身份架构，天然满足网关校验；纯 HTTP 多调用客户端必须自己管理 peer 身份。
  - RPC 方法名是 `userQuestions/answer`（曾误写 `userQuestionsAnswer` → 404）。
  - 排查这类问题用 `DSHYES_TUI_DEBUG=1` 跑一遍，`/tmp/tui-debug.log` 里有全链路时间线。

## 3. client.js 构建过时 → 黑框白屏（2026-11-26）

- **现象**：改了 `client/homeassistant/` 后，Web GUI 里出现空的黑色边框。
- **根因**：改完源码忘了重建，`lib/remote/client.js` 还是旧产物；旧 JSX 用了 variadic 形式 `jsxs("tag", {…}, child1, child2)`——React 18.3 jsx-runtime 的签名是 `jsxs(type, config, key, source, self)`，第三个位置参数被当作 `key`，children 整个丢失。
- **解法**：JSX 一律用 Babel 模式 `jsxs("tag", {style:…, children:[…]})`；改 `client/` 后必须跑 `node scripts/build-client.mjs` 重建。
- **教训**：构建产物不手改、改源码必重建、重建后核对行数/byte diff。

## 4. pty 自动化测试的坑（测试方法论）

对 TUI 做端到端测试时踩过的坑，驱动脚本统一放 `/tmp/*.sh`：

- **自杀问题**：`pkill -f "bin/dshyes.mjs tui"` 会匹配驱动脚本自身（`bash -c` 的 argv 里含同样字符串）→ 把自己杀了，表现为 SIGTERM 循环。驱动逻辑必须写成独立 `.sh` 文件再执行。
- **FIFO 阻塞**：`exec 3>/tmp/tui-keys` 只写打开、无读者时会永久阻塞；要 `exec 3<>/tmp/tui-keys`（读写同开）。
- **grep 假阳性**：横幅文案「问题卡片未显示」含「问题」二字，grep "个问题" 会命中；等卡片要 grep 未答标记「❓」。
- **TUI 空闲时对外部事件全盲**：follow 流只在 `submitPrompt` 内打开，用 HTTP `sessionPrompt` 发消息不会触发 TUI 渲染任何东西。prompt 必须通过 FIFO 敲进 TUI 本体才走真实路径。
- **别在当前会话上测**：HTTP prompt 会排进自己这个 agent 的 inbox，自问自答污染上下文。建独立测试会话。
- **日志分析**：pty 日志含全量历史（自污染）且每键全屏重绘，用 grep 定位、别 tail 整段。

## 5. 设计取舍（有意不做，不是漏做）

- **审批（y/n）留在 web 端**：dshyes 走 HTTP 网关，而 `$events` 通道没有转发的审批事件；进程内 dsh-tui 直调 `conv.answerApproval()` 的做法无法照搬，双 owner 抢答还会互相干扰。
- **Shift+Enter 换行搁置**：终端无法区分单独的 Shift+Enter 与普通 Enter，做了也是坏体验。Enter 行为由通用设置（`dshyes-general.json`）里的模式开关决定。

## 6. 地图插件开发遇到的问题（2026-12-08，fb8b6e4 → 5063f91 → 7d9a84a → a6d03f3）

- **define-tool 布尔 additionalProperties 连坐（5063f91）**：`define-tool.js` 的 outputSchema 把 `additionalProperties:false` 误当 `{type:"json"}` 标记路径转成 `{}`，DSH `assertSupportedJsonSchema` 要求布尔 → registerRouteTools 抛 JsonSchemaError → 插件 apply 在 host.js:202 中断，map 路由与 archive 被**连坐跳过**（重启后 /dshyes/api/map/* 401 的根因）。解法：布尔直通 + `registerAll` 逐族 try/catch 隔离——注册失败只降级 map 工具，路由照常、apply 不中断。教训：一个工具 schema 错误能带崩整个插件 apply，族级隔离必须有；「重启后路由 401」先查 apply 是否中途抛错。
- **路线卡破图裸奔（7d9a84a）**：TurnRouteCard 只把 `imageFailed`/`onImageError` 接在第一条路线上，同卡第二条起静态地图加载失败时没有兜底回调。解法：按条目记录失败下标，哪张失败只哪张退自绘示意图。教训：多条目卡片必须逐条接兜底，不能只接第一条。
- **远程入口 404（a6d03f3）**：`ctx.webServer` 的 prefix/exact 路由表只挂本地监听器（127.0.0.1:8999）；远程访问入口（8998，/__remote 认证）不走它 → `/dshyes/api/map/*` 远程全 404，卡片破图。解法：同一套 handler 再挂一份到 exact Connection Fetch 路由（`/api/dshyes.map.config`、`/api/dshyes.map.staticmap`）——本地 /api 桥与远程入口都经共享 Fetch handler 分发它（非 owner 403，卡片退自绘示意图）。教训：**排查 HTTP 问题必须按用户实际使用的入口测**——当时只测 8999 全 200，用户浏览器走的是 8998。
- **key 不出服务端**：高德 key 只落 `~/.dsh/.dshyes/dshyes-general.json`；浏览器只加载 `/api/dshyes.map.staticmap` 的本地图片，由宿主代理去取高德；没配 key / 配额超限 / 路由未加载 → 图片加载失败 → 卡片自动退自绘示意图，不裸破图。
- **未解小毛病**：驾车路线卡渲染两遍（疑似槽位注册两次，`client/maptools/index.js` 的 registerTurnRouteCard :1092/:1103/:1130），不影响功能，待碍事再修。

## 7. 压缩配置（ratio + headroom）的两个坑（2026-12-13，853c038 → ef7acec）

- **preset 内嵌块不同步（78d6b89）**：web profile 的 preset-standard 里内嵌了一份 compaction-basic 配置块；只改顶层配置时页面显示新值、会话仍按旧值跑。解法：PUT 后 `syncEmbeddedCompactionConfig` 把顶层配置块（+10 缩进）镜像进 `# dshyes-embed-start/end` 标记块，幂等、无标记 no-op。教训：同一份配置出现在两处（顶层 + preset 覆盖）时，写入入口必须两处同步。
- **保存失败静默（ef7acec）**：客户端保存错误只写到页面底部通知；服务端是旧代码时比例请求被 400 拒（`provider and model are required`），用户看到按钮「没反应」（headroom 当初也踩过同类坑，ta 很不满）。解法：保存动作的结果直接显示在卡片上（保存中 / 已保存 / 红字失败原因）。教训：dshyes 改动分两侧——客户端刷新即生效、服务端重启 dsh web 才生效——报告时必须说清在哪侧；服务端失败必须在页面上可见。