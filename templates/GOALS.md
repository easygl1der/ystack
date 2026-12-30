# Project Goals

How success is measured, overall and per subsystem. Every goal has a metric,
a baseline, a target, and a guardrail. Ordering = priority when goals conflict.

## Project goals

### G1 — Fast, Verified Change Delivery

- **Metric:** Percentage of merged changes passing automated verification on first run
- **Baseline:** 80% pass rate on local check suite (measured 2026-12-30)
- **Target:** >= 95% first-run pass rate by v1.0 milestone
- **Guardrail:** Median Fast Lane turnaround time must remain <= 5 minutes
- **Method:** `node --test tests/*.test.mjs && node bin/ystack.mjs doctor --strict`

### G2 — Lean Always-On Context Budget

- **Metric:** Total bytes of rendered per-skill frontmatter across active profile
- **Baseline:** 6800 bytes for `web` profile (measured 2026-12-30)
- **Target:** <= 8000 bytes for `web` profile with every skill frontmatter <= 300 bytes
- **Guardrail:** Zero broken symlinks and zero duplicate skill names across harnesses
- **Method:** `node bin/ystack.mjs doctor --strict`

## Subsystem goals

## Met goals

- (none yet)
