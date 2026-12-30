---
name: project-goals
description: "Verification & efficiency yardstick: define tests first, Human Cognitive Load + Token-to-Verified-Outcome, Poteto L1-L7, Able-to-Fail proof, and expiring best practices."
---

# Project Goals (Verification & Efficiency Yardstick)

## 1. Dual North Star
Optimize for two measurable outcomes—never vanity metrics like PR count or lines written:
1. **Human Cognitive Load**: Fewer spot-checks, zero flip-flops, scannable conclusions.
2. **Token-to-Verified-Outcome**: Fewer rework rounds and wasted turns per verified result.

## 2. Define Tests & Acceptance First (Poteto L1–L7 Ladder)
- **Define Tests & Acceptance Up Front**: Before editing code or dispatching builders, lock concrete verifiable acceptance criteria and the exact test/check commands that must fail first and pass after.
- Push recurring judgment down from Layer 7 prose into Layers 1–6 deterministic code (types, static lints, integration/E2E/mutation tests, formal invariants, runtime guards, hermetic loops).
- Scaffold repo-local verification under `.ystack/verify-<app>/` with `covers` and `synced_commit` drift anchors plus a differential oracle where applicable (using `create-verification-skill` *when installed*).
- **Mandatory Able-to-Fail Proof**: Every new test, gate, or fix MUST be proven to FAIL on the broken state before passing on the fix. Once deterministic code enforces a rule, delete duplicate Layer 7 prose (using `no-prose` *when installed*).

## 3. Static First -> Quota-Aware Cross-Family Blind Review
- Run all deterministic checks (types, lint, targeted tests, `ystack doctor --strict`, `ystack vet`) BEFORE invoking a review model.
- Use 1 strong independent cross-family reviewer from the configured `review.crossFamilyPool` (default max 2 rework rounds) in a fresh context; route planning and adversarial security probes to the configured `adversarialSecurityHarness`. Never ping-pong; pause and discuss before large legacy refactors.

## 4. Hill-Climbing & Expiring Best Practices
- Use `experiments.tsv` (frozen eval set, 1-hypothesis rounds, auto-pivot after 2 flat rounds) **ONLY during active multi-round optimization**—never create ceremony on read-only audits or single fixes.
- Treat every skill rule as an **expiring hypothesis**: run `ystack eval` (Able-to-Fail smoke) and `ystack eval setup` / `ystack eval score` for blinded A/B ablation, retire prose beaten by baseline, and promote recurring fixes into L1–L6 gates.
