---
name: project-goals
description: "Verification & efficiency yardstick: Human Cognitive Load + Token-to-Verified-Outcome, Poteto L1-L7, Able-to-Fail proof, 1-shot cross-family review, and expiring best practices."
---

# Project Goals (Verification & Efficiency Yardstick)

## 1. Dual North Star
Optimize for two measurable outcomes—never vanity metrics like PR count or lines written:
1. **Human Cognitive Load**: Fewer spot-checks, zero flip-flops, scannable conclusions.
2. **Token-to-Verified-Outcome**: Fewer rework rounds and wasted turns per verified result.

## 2. Poteto L1–L7 Ladder & Verification Factory
- Push recurring judgment down from Layer 7 prose into Layers 1–6 deterministic code (types, static lints, integration/E2E/mutation tests, formal invariants, runtime guards, hermetic loops).
- Use `create-verification-skill` to scaffold repo-local `.ystack/verify-<app>/` with `covers` and `synced_commit` drift anchors plus a differential oracle where applicable.
- **Mandatory Able-to-Fail Proof**: Every new test, gate, or fix MUST be proven to FAIL on the broken state before passing on the fix. Once deterministic code enforces a rule, run `no-prose` to delete duplicate L7 instructions.

## 3. Static First -> Quota-Aware Dual Cross-Family Blind Review
- Run all deterministic checks (types, lint, targeted tests, `ystack doctor --strict`, `ystack vet`) BEFORE invoking a review model.
- Freely cross-select 1 strong independent reviewer from the configured cross-family pool (e.g., `codex` or `claude` based on quota availability) in a fresh context, while keeping planning and adversarial security/RBAC bypass probes on the dedicated adversarial harness (`antigravity`).
- Enforce a **max 2 rework rounds cap**—never ping-pong; if a large legacy refactor is needed, pause and discuss options.

## 4. Hill-Climbing & Expiring Best Practices
- Use `experiments.tsv` (frozen eval set, 1-hypothesis rounds, auto-pivot after 2 flat rounds) **ONLY during active multi-round optimization**—never create ceremony on read-only audits or single fixes.
- Treat every skill rule as an **expiring hypothesis**: run `ystack eval` (Able-to-Fail smoke) and `ystack eval setup` / `ystack eval score` for blinded A/B ablation, retire prose beaten by baseline, and promote recurring fixes into L1–L6 gates.
