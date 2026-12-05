#!/usr/bin/env python3
"""dshyes-tui bridge E2E — steering, XML tool tree, plan-mode review.

Usage:
  python3 test/tui-e2e/tui-bridge.py <session-id> [outdir] [phases]

IMPORTANT: use a FRESH small-context session (session/create via
client.mjs, or a fork of a small session). Forking a 250K-token conversation
makes every turn die with CONTEXT_WINDOW_EXCEEDED before the model can act.

Phases (one pty session, run in order; 3rd arg selects, default "SXP"):
  S  steering   — start a long turn, then type a new message mid-turn; the TUI
                  must inject it via session/prompt mode:"steer" (dump shows
                  "↪ 已转向" — or "已改为排队" if the turn ended first) and the
                  turn must still finish ("本轮耗时").
  X  xml tree   — "!cat /tmp/dshyes-xml-sample.xml" makes the agent run a shell
                  command whose stdout is pure XML; the tool result must render
                  as a tree (dump contains the label form `item (id="1"`).
  P  plan mode  — "/plan" (forwarded to the gateway command registry), then a
                  task prompt; the model should eventually call the plan-exit
                  tool, whose review question arrives as a host waterfall frame
                  and must render as a 📋 计划评审 card. Enter approves the
                  default (first) option. Plan-mode compliance is model-dependent
                  and may time out — the dump is kept either way.

Pitfalls encoded (same as tui-parity.py): boot opens Launchpad (send Esc first);
ink does not split \\r from text (sendline writes text and \\r separately).
"""
import os, pty, sys, time, select, subprocess, signal, fcntl, termios, struct

if len(sys.argv) < 2:
    print(__doc__)
    sys.exit(1)

FORK_ID = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/dshyes-tui-bridge-out"
PHASES = sys.argv[3] if len(sys.argv) > 3 else "SXP"
os.makedirs(OUT, exist_ok=True)

env = dict(os.environ)
env["TERM"] = "xterm-256color"

master, slave = pty.openpty()
fcntl.ioctl(slave, termios.TIOCSWINSZ, struct.pack("HHHH", 30, 100, 0, 0))
p = subprocess.Popen(
    ["node", "bin/dshyes.mjs", "tui", "--session", FORK_ID],
    stdin=slave, stdout=slave, stderr=slave, env=env, cwd=REPO,
    start_new_session=True,
)
os.close(slave)

buf = bytearray()


def drain(seconds):
    end = time.time() + seconds
    while time.time() < end:
        r, _, _ = select.select([master], [], [], 0.1)
        if r:
            try:
                data = os.read(master, 65536)
            except OSError:
                return
            if not data:
                return
            buf.extend(data)


def send(data):
    os.write(master, data)


def sendline(text):
    send(text.encode())
    time.sleep(0.3)
    send(b"\r")


def dump(name):
    with open(os.path.join(OUT, name), "w") as f:
        f.write(buf.decode("utf-8", "replace"))
    buf.clear()


def wait_for(marker, timeout, poll=1.5):
    """Poll the live buffer for marker (str) without clearing it."""
    end = time.time() + timeout
    while time.time() < end:
        if marker.encode("utf-8") in buf:
            return True
        drain(poll)
    return marker.encode("utf-8") in buf


try:
    drain(8);  dump("a-boot")                                   # Launchpad open
    send(b"\x1b"); drain(2); dump("b-esc")                      # Launchpad closed

    # --- Phase S: steering ---
    if "S" in PHASES:
        sendline("写一篇约3000字的关于海洋探索的文章，分五个小节，内容详尽。")
        drain(4)                                                    # turn starts, busy
        sendline("文章里请加一段关于深海生物的描写。")                # steer mid-turn
        got = wait_for("已转向", 10) or wait_for("已改为排队", 5)
        dump("s-steer")
        print(f"[S] steering acknowledged: {got}")
        done = wait_for("本轮耗时", 120)
        dump("s-done")
        print(f"[S] turn finished: {done}")

    # --- Phase X: XML tool tree ---
    if "X" in PHASES:
        # 强制 bash + echo：read 工具会给结果包 JSON/行号壳（非纯 XML），bash 成功时 stdout 是裸输出。
        sendline("用 bash 工具执行这条命令，不要用 read 工具：echo '<result status=\"ok\"><items><item id=\"1\" type=\"note\">alpha</item><item id=\"2\" type=\"note\">beta</item></items><count>2</count></result>'")
        done = wait_for("本轮耗时", 120)
        drain(3); dump("x-tool")
        print(f"[X] turn finished: {done}")

    # --- Phase P: plan-mode review ---
    if "P" in PHASES:
        sendline("/plan"); drain(4); dump("p-plan")
        sendline("帮我做一个 Python 贪吃蛇游戏，先给出计划再执行。")
        got = wait_for("计划评审", 240)
        dump("p-review")
        print(f"[P] review card shown: {got}")
        if got:
            send(b"\r")                                             # approve default option
            ok = wait_for("已回答", 30)
            drain(3); dump("p-approved")
            print(f"[P] answer accepted: {ok}")
finally:
    try:
        p.send_signal(signal.SIGKILL)
    except Exception:
        pass
    p.wait()
    os.close(master)
print(f"done — dumps in {OUT}")