# dshyes-tui pty E2E

用伪终端（pty）驱动**真实 TUI 进程**的端到端测试：发按键、抓屏、按关键串断言。
与 `test/` 根下的纯函数单测（`*.test.mjs`）和 `cancel-live` / `stream-live`（直接打网关 RPC）互补——这里测的是键盘 → ink 渲染 → App 状态机整条链路。

## 前置条件

- `dsh web` 网关在跑（默认 `http://127.0.0.1:8999`，可用 `DSHYES_WEB_BASE` 覆盖；认证方式与正常启动 dshyes tui 相同）。
- 一个可 fork 的"参照会话" id（脚本会 fork 出新会话，**不触碰参照会话本身**）。
- `node`、`python3`（标准库 pty，无第三方依赖）。

## 运行

```bash
# 1. fork 一个专用会话（输出 JSON 里取新 fork id）
node test/tui-e2e/fork-session.mjs fork <参照会话id>

# 2. 主 E2E：/model 选择器 + /skill: 调用（+ 可选 @session 引用，第 3 参数给目标会话 id）
python3 test/tui-e2e/tui-parity.py <fork-id> /tmp/tui-e2e-out [引用目标会话id]

# 3. Ctrl+C 语义：单击提示 / 双击退出
python3 test/tui-e2e/tui-ctrlc.py <fork-id> /tmp/tui-e2e-out

# 4. 桥接三阶段：steering / XML 工具树 / plan 评审（⚠️ 必须用全新小上下文会话，见坑 4）
#    新建会话：node -e 'import("./lib/tui/client.mjs").then(m=>m.call("session/create",{request:{}}).then(v=>console.log(v.sessionId)))'
node -e 'import("/home/wjw/Projects/coding/dshyes/lib/tui/client.mjs").then(m => m.call("session/create", { request: {} }).then(v => console.log(v.sessionId)))'
python3 test/tui-e2e/tui-bridge.py <新会话id> /tmp/dshyes-tui-bridge-out [阶段串，默认 SXP]

# 5. 清理（fork 或新建的会话都删掉）
node test/tui-e2e/fork-session.mjs delete <会话id>
```

## 断言（对 dump 文件 grep 关键串）

| dump | 关键串 |
|---|---|
| c-model / f-reopen | `选择模型`、`Qwen4-35B-A3B-NVFP4` |
| g-effort | `推理强度` |
| h-confirm | `已是当前模型`（当前模型即默认项时的安全路径） |
| i-skills | `可用技能` |
| j-missing | `未找到技能` |
| k-skill | `已载入` + turn 完成 |
| m-mention | `🔗` 引用卡 + turn 完成 |
| p1-ctrlc1 | `再按 Ctrl+C 退出`，且 stdout `after-ctrlc1: alive` |
| stdout after-double | `DEAD exit=0` |
| s-steer（bridge） | `已转向：消息将插入当前步骤` + `↪ 转向消息` 卡；网关侧对应 `agent/inbox/spliced` target=`next-step` |
| x-tool（bridge） | XML 树标签 `result (status="ok")`、`item (id="1" type="note"): alpha`、`count: 2` |
| p-plan（bridge） | `/plan: Plan mode on`（网关命令透传，非"未知指令"） |
| p-review / p-approved（bridge） | `📋 计划评审` 卡 → Enter 批准 → `✓ 已回答` |

dump 含 ANSI 转义；看最终屏可先剥离：

```bash
sed 's/\x1b\[[0-9;?]*[a-zA-Z]//g' /tmp/tui-e2e-out/c-model | tail -30
```

## 覆盖范围与已知空白

- 覆盖：`/model` 键盘选择器（开/移/Esc/重开/推理强度二级/确认）、`/skill:` 手动调用（列表/未找到/载入真跑）、Ctrl+C 语义（忙→取消由 App 分支处理，此处验 idle 单击/双击）。
- 覆盖（bridge）：steering 中途转向（TUI `↪ 转向卡` + 网关 `next-step` 注入）、XML 工具输出树渲染（bash 裸 XML → `item (id="…")` 树标签）、`/plan` 网关透传、plan 评审卡（📋 → Enter 批准 → ✓ 已回答）。
- `@session` 引用卡：仅在传入第 3 参数时测；引用**目标**会话只被读取摘要，不会收到 prompt。
- XML 树渲染的**折叠预算**（>12 行折成 `… +N 行`）仍只由 `test/xmltree.test.mjs` 单测锁定（live 样例太小走不到折叠分支）。
- plan 评审依赖模型依从（本地模型可能不按计划模式出计划）；`p-review` 超时时保留现场 dump 人工判读即可，不算脚本失败。

## 已编码的坑（改脚本前必读）

1. **Launchpad 吞键**：TUI 启动先弹 Launchpad（App.mjs `useState("launchpad")`），boot 后必须先发 Esc 关闭，否则第一个 Enter 被解释为"进入会话"，命令被吞。
2. **ink 不分离 `\r`**：`"/cmd\r"` 单次写入会被当纯文本提交失败；文字与回车必须分两次 `os.write`（见 `sendline`）。
3. **dump 断言看尾部**：fork 会话继承参照会话的全部历史，grep 计数会被历史文本污染；断言应看最终屏尾部或精确事件过滤。
4. **bridge 必须用全新小上下文会话**：fork 一个 ~256K token 的大会话会让每个 turn 直接 `CONTEXT_WINDOW_EXCEEDED` 报错终止（模型根本没机会调工具）。用 `session/create`（`{request:{}}`）新建，别 fork 大会话。
5. **纯 XML 工具结果必须走 bash**：`read` 工具会把结果包上 JSON 参数行 + `<path>/<type>/<content>` + 行号壳（不以 `<` 开头，树门控不触发）；且系统提示词倾向让模型用 read 而不是 cat——prompt 里要显式"用 bash 工具…不要用 read"。bash 成功时 stdout 是裸输出（`[exit code: N]` 只在失败时追加）。
6. **P 阶段半途而废会留下 plan mode**：批准（或 `/plan off`）前 plan mode 一直开着；单跑 X/S 阶段前先 `/plan off`（已批准则自动退出，脚本重跑时注意顺序 SXP 默认 P 在最后）。
