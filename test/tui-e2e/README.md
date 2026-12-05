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

# 4. 清理 fork
node test/tui-e2e/fork-session.mjs delete <fork-id>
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

dump 含 ANSI 转义；看最终屏可先剥离：

```bash
sed 's/\x1b\[[0-9;?]*[a-zA-Z]//g' /tmp/tui-e2e-out/c-model | tail -30
```

## 覆盖范围与已知空白

- 覆盖：`/model` 键盘选择器（开/移/Esc/重开/推理强度二级/确认）、`/skill:` 手动调用（列表/未找到/载入真跑）、Ctrl+C 语义（忙→取消由 App 分支处理，此处验 idle 单击/双击）。
- `@session` 引用卡：仅在传入第 3 参数时测；引用**目标**会话只被读取摘要，不会收到 prompt。
- **XML 工具输出树渲染不在 live 覆盖内**（需要会产生纯 XML 工具结果的活体场景），由 `test/xmltree.test.mjs` 单测锁定。

## 三个已编码的坑（改脚本前必读）

1. **Launchpad 吞键**：TUI 启动先弹 Launchpad（App.mjs `useState("launchpad")`），boot 后必须先发 Esc 关闭，否则第一个 Enter 被解释为"进入会话"，命令被吞。
2. **ink 不分离 `\r`**：`"/cmd\r"` 单次写入会被当纯文本提交失败；文字与回车必须分两次 `os.write`（见 `sendline`）。
3. **dump 断言看尾部**：fork 会话继承参照会话的全部历史，grep 计数会被历史文本污染；断言应看最终屏尾部或精确事件过滤。
