# YStack Project Goals

How success is measured for `easygl1der/ystack`. Ordering = priority when goals conflict.

## Project goals

### G1 — Lean Elemental Context Budget

- **Metric:** Total UTF-8 bytes of rendered frontmatter for the flagship `elemental` profile
- **Baseline:** 821 bytes across 4 elemental core skills (measured 2026-12-30)
- **Target:** <= 1000 bytes for `elemental` profile with every core skill <= 260 bytes and every overlay <= 300 bytes
- **Guardrail:** Zero invalid YAML frontmatter, zero broken symlinks, zero duplicate skill names, and zero raw HTML tags in root Markdown docs
- **Method:** `node bin/ystack.mjs doctor --strict`

### G2 — 100% Deterministic Test & Able-to-Fail Eval Reliability

- **Metric:** Automated test pass rate and Able-to-Fail eval smoke verification
- **Baseline:** 100% automated test pass rate (0 skipped) and 25/26 unfixed S1–S6 eval probes failing as expected (measured 2026-12-30)
- **Target:** 100% test pass rate (0 skipped) and Able-to-Fail smoke PASS on every commit
- **Guardrail:** Full `node --test tests/*.test.mjs` runtime stays <= 10 seconds with zero external npm dependencies
- **Method:** `node --test tests/*.test.mjs && node bin/ystack.mjs eval`

### G3 — Zero-Bloat Self-Cleaning Repo Hygiene

- **Metric:** Actionable findings reported by `ystack prune --dir . --strict`
- **Baseline:** 4 redundant files pruned in v1.1.0 dogfood pass, 0 remaining findings (measured 2026-12-30)
- **Target:** 0 actionable findings on `main` across weekly CI gardener runs
- **Guardrail:** `ystack prune --apply` must never delete user source code or core project contracts (`PRINCIPLES.md`, `GOALS.md`, `INSIGHTS.md`)
- **Method:** `node bin/ystack.mjs prune --dir . --strict`

### G4 — Zero Public Leaks & Supply-Chain Integrity

- **Metric:** Private/secret/codename leak hits across working tree + full git history and `ystack vet .` findings
- **Baseline:** 0 leak hits and 0 vet findings across all tracked repo files (measured 2026-12-30)
- **Target:** Strictly 0 leak hits and 0 vet findings on every PR and release
- **Guardrail:** Zero `refs/orca/*` refs and 100% public noreply git author hygiene
- **Method:** `node bin/ystack.mjs vet . && node --test tests/overlay-and-leak.test.mjs`

## Subsystem goals

## Met goals

- (none yet)
