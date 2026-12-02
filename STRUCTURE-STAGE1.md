# Stage 1 — dshyes-tui rewrite (ink + react, dsh-tui-style)

## Layout (single-column chat, dsh-tui reference)

```
┌────────────────────────────────────────────────────────┐
│  🦌 dshyes-tui · WJ · 当前 model+effort · session title  │  ← Header
├────────────────────────────────────────────────────────┤
│  rows... (virtualized)                                  │  ← Messages
│  ...                                                    │
├────────────────────────────────────────────────────────┤
│  🔔  [status hints]                                     │  ← StatusLine
├────────────────────────────────────────────────────────┤
│  › input box (text + @mentions + history)               │  ← PromptInput
└────────────────────────────────────────────────────────┘
```

## What we build (Stage 1 — mirror dsh-tui structure)

- Header — cwd + project marker + model+effort + session title
- Messages — MessageList (virtualized future; Stage 1 renders last N rows)
- StatusLine — env cost/credits + token counters + cwd + branch
- PromptInput — text + @file mentions + history (Ctrl+R)
- Chat — single composition root, wraps Header + Main + StatusLine + PromptInput

## Deferred (Stage 2+)

- SidePanel column (Ctrl+B, 8 panels)
- vim mode + fullscreen editor + fold (mutually exclusive state modes)
- Overlay stack (reducer) — model picker / permission / help / history / image preview
- Timeline rail + scrollbar gutter
- NewMessagesPill (sticky scroll)
- Whale idle / motion
- Session supervisor

## Hard constraints

- NO new profiles (m05951)
- Render reference = dsh-tui style (m05899)
- Conversation + model switching + slash commands (m05914)
- Read web.log on every invocation for fresh token (m06654)
- DO NOT read /home/wjw/.dsh/.dshyes/dshyes.json (external LAN credential)
- Use ink 5 + react 19 (NOT ink 4 which uses fs/reconciler from ink@5)
