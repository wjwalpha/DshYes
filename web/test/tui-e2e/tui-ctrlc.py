#!/usr/bin/env python3
"""Focused E2E: idle Ctrl+C semantics — first press shows the double-press
hint (process stays alive), double press within 800ms exits cleanly.

Regression target: ink 7 defaults exitOnCtrlC:true, which kills the process
on the FIRST Ctrl+C and voids App's own busy-cancel / overlay-exit / idle-
double-press semantics. App.mjs render() must keep exitOnCtrlC:false.

Usage:
  python3 test/tui-e2e/tui-ctrlc.py <fork-session-id> [outdir]

Expected stdout:
  boot: alive
  after-ctrlc1: alive        (+ "再按 Ctrl+C 退出" in p1-ctrlc1 dump)
  after-type: alive
  after-double: DEAD exit=0  (clean exit via ink exit hook)
"""
import os, pty, sys, time, select, subprocess, signal, fcntl, termios, struct

if len(sys.argv) < 2:
    print(__doc__)
    sys.exit(1)

FORK_ID = sys.argv[1]
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/dshyes-tui-e2e-out"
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


def drain(s):
    end = time.time() + s
    while time.time() < end:
        r, _, _ = select.select([master], [], [], 0.1)
        if r:
            try:
                d = os.read(master, 65536)
            except OSError:
                return
            if not d:
                return
            buf.extend(d)


def send(d):
    os.write(master, d)


def dump(name):
    with open(os.path.join(OUT, name), "w") as f:
        f.write(buf.decode("utf-8", "replace"))
    buf.clear()


def alive(tag):
    try:
        p.wait(0.05)
        return f"{tag}: DEAD exit={p.returncode}"
    except subprocess.TimeoutExpired:
        return f"{tag}: alive"


try:
    drain(8)
    send(b"\x1b")
    drain(2)                                   # boot + close launchpad
    print(alive("boot"))
    send(b"\x03")
    drain(2)
    dump("p1-ctrlc1")
    print(alive("after-ctrlc1"))
    send(b"hello")
    drain(1.5)
    dump("p2-typed")
    print(alive("after-type"))
    send(b"\x03")
    time.sleep(0.15)
    send(b"\x03")
    drain(2)
    dump("p3-double")
    print(alive("after-double"))
    send(b"xyz")
    drain(1.5)
    dump("p4-echo")
finally:
    try:
        p.send_signal(signal.SIGKILL)
    except Exception:
        pass
    p.wait()
    os.close(master)
print(f"done — dumps in {OUT}")
