---
name: y-orca
description: Orca-native runtime playbook: safe CLI resolution, remote servers, 2-layer env snapshots, 127.0.0.1 Browser preview, Annotate loop, Emulator, and output surfaces.
---

# y-orca — Orca-Native Runtime & Output Surface Playbook

Encode battle-tested Orca mechanics with graceful fallback when running outside Orca.

## 1. Safe CLI & Multi-Device Execution
- Never assume bare `orca` is on `PATH` outside an Orca session; resolve the binary safely or fall back to standard local `git worktree` / CLI workflows.
- Target local vs paired machines explicitly: `--environment local` for local worktrees, or `--on <server> --repo id:<id>` for paired remote Orca servers.
- Use `orca-per-workspace-env` 2-layer snapshots (`base -> auth -> create`, `--device-auth`, idempotent create and orphan destroy) for clean reproducible sandboxes.

## 2. Zero-Leak Preview & 5-Step Annotate Hot-Sync (1–2s Loop)
- Bind dev servers to `127.0.0.1` (with an auth-proxy when needed) and open in **Orca Browser** so credentials never leak to LAN/public interfaces.
- **Annotate 1–2s Loop**: (1) render route in Orca Browser -> (2) capture user annotation/pin -> (3) apply targeted edit in Warm Worker -> (4) hot-reload verifies in 1–2s -> (5) snapshot before/after proof.
- Retain a **Warm Worker** for iterative UI tweaks; fall back to **Orca Emulator** (iOS/Android) for native mobile or **Orca Computer Use** for desktop GUI windows. Never report `Unverified` as a pass.

## 3. Pluggable Orca Interactive Output Surfaces
Choose the lightest surface that genuinely helps human-agent collaboration—never force heavy artifacts:

| Need | Preferred Surface | When NOT to Use |
|---|---|---|
| Quick answer, status, diff summary | **Plain Chat** (concise Markdown + Mermaid) | Do not wrap short text in HTML visuals |
| 1+ screenshots, before/after, charts | **Orca Carousel** (`carousel` code block) | Never embed static PNGs inside HTML iframes |
| Interactive table, dashboard, comparator | **`::orca-visual`** self-contained HTML | Do not use for video/audio or plain images |
| Real app verification / UI polish | **Live Orca Browser (`ui-diff`)** on `127.0.0.1` | Never fake real app pages as static mockups |
| Long cross-device collaborative spec/sheet | **Optional Cloud Docs / Sheets Artifacts** | Skip for ephemeral scratch or single-turn answers |
| Red-line approval or genuine design fork | **`Needs you` Card** (with recommendation) | Never pause on reversible local work |
