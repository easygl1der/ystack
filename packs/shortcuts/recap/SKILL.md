---
name: recap
description: "Smart incremental Command Recap: delta since last recap grouped by workstream, [D1..Dn] one-line chat decisions, [H1..Hn] ready handoffs, and optional /recap board. Use for /recap or '总结最近做了什么'."
---

# Recap v2 — Smart Incremental Command Deck

Two-phase loop that turns status updates into 1-sentence chat execution.

## Phase 1 — Read-Only Incremental Recap (`/recap [window|topic|board]`)
Keep Phase 1 **strictly read-only** on code/jobs (only updating the recap watermark at the end).

1. **Delta Watermark & Scan Timestamp First**: Capture `scanStartedAt` (current UTC ISO-8601) BEFORE scanning sources so events arriving mid-scan are never missed, then run `ystack recap-mark --json` (or check `$YSTACK_HOME/recap-state.json`) to find when the user last recapped. Default window = **since last recap** (fallback: last 24h if none, or exact user override like `3d`, `7d`, `all`, `<topic>`). Always state the exact scanned window.
2. **Verify Real Sources in Parallel** (never invent from memory):
   - Git/PRs (`gh pr list`, `git log --since=...`) & live deployment state (strictly separate **Live**, **Merged-not-live**, **Open PR**).
   - Tracker items & active Side Chats (issue tracker, active chats) so Side-Chat work is never missed. Ignore idle zombies unless blocking a track.
3. **Output Contract (Plain Words, Conclusion First, Zero Fluff)**:
   - **Headline (1 line)**: Biggest concrete changes since last recap + how many `[D]` calls wait on the user (or "nothing waits on you").
   - **Waiting on You — Decision Queue (`[D1]..[Dn]`)**: ONLY genuine owner calls, numbered for 1-line chat replies. Each bullet = what changes + `A (recommended)` / `B` + risk + clickable link. End with 1 short reply hint (e.g., *"Reply `all recommended` or `D1 A, D2 defer` to execute directly"*). Note any hard release-card red line explicitly.
   - **Workstreams (Delta by Business Track)**: Group shipped outcomes & active tracks by workstream (plain user impact + 1 real number; no raw hashes/paths unless needed to act).
   - **Ready to Deliver / Hand Off (`[H1]..[Hn]`)**: Shipped work ready to announce or hand over to colleagues (can trigger `ask-colleague` plain-text copy on approval).
   - **Visual Board (Opt-in Only)**: Only when the user asks `/recap board` / `/recap 看板` (or >15 tangled tracks), read `references/board-and-state.md` and emit a concise interactive board via `visualize`.
4. **Update Watermark (Unfiltered Full Recaps Only)**: After printing an **unfiltered full recap**, run `ystack recap-mark --set --at <scanStartedAt> --json` so events arriving mid-scan are never skipped. **NEVER advance the `default` watermark** after a topic-filtered or explicit-window recap (use `--scope <topic>` if tracking a topic separately).

## Phase 2 — Chat-to-Action Execution (User Replies to `[D]` / `[H]`)
When the user replies in chat (e.g. `"all recommended"`, `"D1 A, H1 draft note for Ops"`):
- Resolve every referenced `[D*]` / `[H*]` deterministically, execute all reversible dispatches, PR/task updates, and `ask-colleague` drafts immediately, respect the 4 owner red lines strictly, and reply with a crisp 1-block execution receipt.
