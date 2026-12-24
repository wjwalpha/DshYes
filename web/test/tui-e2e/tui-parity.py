#!/usr/bin/env python3
"""dshyes-tui parity E2E — drives a real TUI under a pty and verifies the
dsh-tui parity features end to end.

Usage:
  python3 test/tui-e2e/tui-parity.py <fork-session-id> [outdir] [mention-target-session-id]

Steps: boot -> Esc (close Launchpad) -> /model overlay (open / DOWN / Esc /
reopen / effort stage / confirm-current) -> /skill: list -> /skill: missing ->
/skill: load (bt-7274-persona, runs a real turn) -> @session mention (optional;
needs 3rd arg; runs a real turn). Every step is dumped to outdir for inspection.

Pitfalls this script encodes (do not regress):
  * The TUI opens the Launchpad first on boot (by design). You MUST send Esc
    to close it before typing commands, otherwise the first Enter is consumed
    as "enter selected session" and swallows the command.
  * ink's input parser does not split \\r from text blocks: typing "/cmd\\r" as
    one write becomes literal text. sendline() therefore writes text and \\r
    as two separate writes.
"""
import os, pty, sys, time, select, subprocess, signal, fcntl, termios, struct

if len(sys.argv) < 2:
    print(__doc__)
    sys.exit(1)

FORK_ID = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/dshyes-tui-e2e-out"
MENTION_TARGET = sys.argv[3] if len(sys.argv) > 3 else None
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


try:
    drain(8);  dump("a-boot")                                  # Launchpad open
    send(b"\x1b"); drain(2); dump("b-esc")                     # Launchpad closed
    sendline("/model"); drain(4); dump("c-model")              # 选择模型 overlay
    send(b"\x1b[B"); drain(1.5); dump("d-down")                # selection moves
    send(b"\x1b"); drain(1.5); dump("e-closed")                # overlay closed
    sendline("/model"); drain(4); dump("f-reopen")             # 选择模型 again
    send(b"\r"); drain(2); dump("g-effort")                    # 推理强度 stage
    send(b"\r"); drain(3); dump("h-confirm")                   # row0 default -> 已是当前模型
    sendline("/skill:"); drain(3); dump("i-skills")            # 可用技能 list
    sendline("/skill:nonexistent-xyz"); drain(2); dump("j-missing")   # 未找到技能
    sendline("/skill:bt-7274-persona 只回复：收到"); drain(10); dump("k-skill")  # 已载入 + <skill> card
    send(b"\x03"); drain(2); dump("l-cancel")
    if MENTION_TARGET:
        sendline(f"@[主会话](dsh-session:{MENTION_TARGET}) 只回复OK")
        drain(10); dump("m-mention")                           # 🔗 reference card
        send(b"\x03"); drain(2); dump("n-end")
    else:
        print("skip mention step (pass 3rd arg = target session id to enable)")
finally:
    try:
        p.send_signal(signal.SIGKILL)
    except Exception:
        pass
    p.wait()
    os.close(master)
print(f"done — dumps in {OUT}")
