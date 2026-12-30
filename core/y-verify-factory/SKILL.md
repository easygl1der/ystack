---
name: y-verify-factory
description: Generate repo-local .ystack/verify-<app>/ covering Poteto L1-L6: static gates, temp-container integration, iOS/Android emulator, mobile browser, break-ui, and blast-radius.
---

# y-verify-factory — Per-Project Verification Generator

Turn project-specific verification into deterministic code under `.ystack/verify-<app>/` instead of relying on agent memory.

## Poteto L1–L6 Pyramid
1. **L1–L2 (Shape & Static)**: Type checks, lints with actionable fix hints, import boundaries, and `ystack check` / `ystack doctor --strict`.
2. **L3 (Integration, Real-User E2E & Mobile)**:
   - Prefer fast **temp-container / isolated-dir integration tests** and **real-user E2E flows** over brittle unit tests.
   - Web/PWA: verify top-level in Orca Browser at `1440px`, plus mobile browser emulation (`set device` / `viewport --mobile`, real `pointer: coarse`, `390x844` & `320x568`) and **`break-ui`** worst-case fixtures.
   - Native mobile: wire **iOS Simulator (`orca-emulator`)** and **Android Emulator (`orca-emulator-android`: adb, AVDs, permissions, logcat)** checks, plus mutation testing on critical logic.
3. **L4 (Formal, Optional)**: Enable `pack:formal` (TLA+, Z3, contracts) only for state-machine or invariant-critical subsystems.
4. **L5 (Runtime Guards & Blast Radius)**:
   - For Auth, RBAC, Billing, DB, or shared primitives, run a concrete **`blast-radius` runnable proof** (real code/test proving unchanged callers remain safe).
   - Document feature flags, canary checks, and exact rollback commands.
5. **L6 (Hermetic Loop & Evidence)**:
   - Delegate to lazy `create-verification-skill` when scaffolding `.ystack/verify-<app>/`.
   - Save reproducible commands, exit codes, and micro-evidence packs in `.ystack/active/<slug>/03-verify.md`.
