---
name: y-verify-factory
description: Generate repo-local .ystack/verify-<app>/ covering Poteto L1-L6: static gates, temp-container integration, real-user E2E, break-ui, mutation tests, and blast-radius.
---

# y-verify-factory — Per-Project Verification Generator

Turn project-specific verification into deterministic code under `.ystack/verify-<app>/` instead of relying on agent memory.

## Poteto L1–L6 Pyramid
1. **L1–L2 (Shape & Static)**: Type checks, lints with actionable fix hints, import boundary checks, and `ystack check` / `ystack doctor --strict`.
2. **L3 (Integration & E2E First)**:
   - Prefer fast **temp-container / isolated-dir integration tests** and **real-user E2E flows** over brittle implementation-detail unit tests.
   - Include **`break-ui`** worst-case fixtures for UI apps and **mutation testing** on critical business logic.
3. **L4 (Formal, Optional)**: Enable `pack:formal` (TLA+, Z3, contracts) only for state-machine or invariant-critical subsystems.
4. **L5 (Runtime Guards & Blast Radius)**:
   - For Auth, RBAC, Billing, DB, or shared primitives, run a concrete **`blast-radius` runnable proof** (real code/test proving unchanged callers remain safe).
   - Document feature flags, canary checks, and exact rollback commands.
5. **L6 (Hermetic Loop & Evidence)**:
   - Delegate to lazy `create-verification-skill` when scaffolding a new `.ystack/verify-<app>/` suite.
   - Save reproducible commands, exit codes, and screenshots/traces in `.ystack/active/<slug>/03-verify.md`.
