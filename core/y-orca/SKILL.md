---
name: y-orca
description: Orca-native runtime playbook: safe CLI, remote servers, 2-layer env snapshots, Browser/Mobile/iOS/Android Emulator, Auto-Approval, Automations, and output surfaces.
---

# y-orca — Orca-Native Runtime & Interaction Playbook

Encode battle-tested Orca mechanics with graceful fallback when running outside Orca.

## 1. Safe CLI, Multi-Device & 2-Layer Snapshots
- Never assume bare `orca` is on `PATH` outside an Orca session; resolve safely or fall back to local `git worktree` / CLI workflows.
- Target local vs paired machines explicitly: `--environment local` or `--on <server> --repo id:<id>`.
- Use `orca-per-workspace-env` 2-layer snapshots (`base -> auth -> create`, `--device-auth`, idempotent create and orphan destroy) for clean reproducible sandboxes.

## 2. Browser, Mobile Emulation, Native Simulators & Annotate Loop
- **Zero-Leak Preview**: Bind dev servers to `127.0.0.1` (with auth-proxy when needed) and open top-level in **Orca Browser** (never embed live apps inside an `<iframe>`).
- **Annotate 1–2s Loop**: (1) render route top-level -> (2) capture user annotation/pin -> (3) apply targeted edit in Warm Worker -> (4) hot-reload verifies in 1–2s -> (5) snapshot before/after proof.
- **Mobile Browser Emulation**: Drive Orca Browser with `set device` / `viewport --mobile` using real `pointer: coarse`, `390x844` & `320x568`, plus `break-ui`.
- **Native Simulators & Computer Use**: Use `orca-emulator` for iOS Simulator and `orca-emulator-android` for Android Emulator (`adb`, AVDs, runtime permissions, `logcat`); fall back to **Orca Computer Use** for desktop GUI windows. Never report `Unverified` as pass.

## 3. Auto-Approval & Event-Driven Automations
- Execute and ship reversible non-red-line work automatically.
- Reserve native Orca `Needs you` cards strictly for the 4 universal red lines (1 decision per card, recommended option #1, optional 30-min auto-decision fallback for rare reversible cards).
- Use event-driven Orca Automations (`watch-pr`, one-shot waits) instead of LLM polling loops.

## 4. Pluggable Orca Interactive Output Surfaces
| Need | Preferred Surface | When NOT to Use |
|---|---|---|
| Quick answer, status, diff summary | **Plain Chat** (Markdown + Mermaid) | Do not wrap short text in HTML visuals |
| 1+ screenshots, before/after, charts | **Orca Carousel** (`carousel` block) | Never embed static PNGs inside HTML iframes |
| Interactive table, dashboard, comparator | **`::orca-visual`** self-contained HTML | Do not use for video/audio or plain images |
| Real app verification / UI polish | **Top-Level Orca Browser** on `127.0.0.1` | Never embed live apps inside an `<iframe>` |
| Long cross-device collaborative spec/sheet | **Optional Cloud Docs / Sheets Artifacts** | Skip for ephemeral scratch or single-turn replies |
| Red-line approval or genuine design fork | **`Needs you` Card** (1 decision, rec #1) | Never pause on reversible local work |
