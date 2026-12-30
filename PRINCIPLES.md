# YStack Design Principles

The durable decision rules for `easygl1der/ystack`, in priority order. When two
principles conflict, the earlier one wins. Agents: load this file before
proposing tradeoffs. Humans approve changes to this file.

## P1 — Code Over Prose (Poteto L1–L6 Before L7)

**Rule:** When a recurring failure conflicts with adding more prompt prose, we choose deterministic code (types, static checks, tests, or guards) over expanding Layer 7 skills.
**Because:** Deterministic gates run cheaply with zero context bloat and never forget across sessions or model upgrades.
**Example:** Frontmatter YAML validity, byte budgets, and pure-Markdown hygiene are enforced by `ystack doctor --strict` instead of manual checklists.

## P2 — Minimal Elemental Core Over Framework Ceremony

**Rule:** When adding a new skill or workflow rule conflicts with keeping always-on context minimal, we choose folding essentials into the 3 elemental core skills over proliferating separate skills.
**Because:** Our 4-arm blinded benchmark proved 3 elemental skills (`15.0/20`) beat 13 skills (`10.0/20`) while cutting uncached input tokens by 23% and tool steps by 42%.
**Example:** Collapsing 13 legacy `y-*` core skills into `design-principles`, `project-goals`, and `empirical-research` (`663 B` total frontmatter).

## P3 — Able-to-Fail Evidence Over Assumed Correctness

**Rule:** When shipping a new gate or fix conflicts with skipping a negative test, we choose proving the check fails on broken input first over trusting a green run alone.
**Because:** Unverified green checks hide silent no-ops and false confidence.
**Example:** `ystack eval` runs an Able-to-Fail smoke test asserting unfixed S1–S4 fixtures fail before reporting PASS.

## P4 — Fail-Closed Security & Explicit Consent Over Silent Defaults

**Rule:** When ambiguous input, malformed hook payloads, or money/permission decisions conflict with convenience defaults, we choose failing closed and requiring explicit confirmation over silent fallback.
**Because:** Silent fallbacks cause data leaks, clobbered user files, and unintended financial or RBAC approvals.
**Example:** `ystack-guard.mjs` denies malformed JSON stdin fail-closed, and stakeholder checklists forbid silence-as-approval on money, accounting, permissions, or backup approvers.

## P5 — Zero Runtime Dependencies & Public MIT Hygiene Over Convenience

**Rule:** When adding an npm dependency or environment-specific shortcut conflicts with portability and zero-leak safety, we choose Node >= 22 + Python 3 stdlib and generic public rules over external packages or private coupling.
**Because:** Zero-dependency stdlib tooling installs instantaneously, avoids supply-chain bloat, and stays 100% safe as a public MIT repository.
**Example:** `bin/ystack.mjs`, `adapters/`, and `tools/elemental.py` run with zero `npm install` and pass automated full-git-history zero-leak scans.

## Changelog

- 2026-12-30 — Initial self-dogfooded principles for YStack v1.1.0.
