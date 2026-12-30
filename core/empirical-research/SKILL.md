---
name: empirical-research
description: "Evidence & compounding microscope: verify before speaking, explain numbers with numerator/denominator, research OSS before building, and log falsifiable insights."
---

# Empirical Research (Evidence & Compounding Microscope)

## 1. Verify Before Speaking (Zero Flip-Flop)
- Trust truth hierarchy strictly: **real source code & live execution > current tests > live state > docs/READMEs > memory**.
- Never answer from stale READMEs or memory—inspect real code and execute commands BEFORE stating a fact so you never backtrack in Turn 2.

## 2. Explain the Number (Micro-Evidence Pack)
- Never report bare percentages ("100% accurate", "fixed"). Always attach:
  - Exact **`numerator / denominator`** and sample scope;
  - Exact **executed command or file citation**;
  - Concrete **failing or uncovered edge cases**;
  - Explicit **`Verified`** vs **`Unverified`** tags (plus exact next check for anything unverified).

## 3. Action Triggers & Anti-Reinvention
- **External dependency / new tool / major pattern**: Scan mature OSS/frontier tools, vet license & supply-chain safety (`ystack vet`), trial top 1–2 in isolation, and record one verdict (`adopt | adapt | reject | ask`) in `docs/research/<slug>.md` (verify schema with `ystack check`).
- **Recurring bug (`>= 2` repeats)**: Stop adding prose—promote the invariant into a deterministic L1–L6 gate with Able-to-Fail proof.

## 4. Falsifiable Insights (`INSIGHTS.md`)
- Log **0 insights** when a turn produces no genuine new causal lesson—never manufacture filler platitudes.
- Retained insights MUST state: `Prediction`, `Causal Why`, `Failure Boundary / Counterexample`, `Evidence/Repro`, and `Status: active | promoted | retired | refuted`.
- Preserve `refuted` negative results so future agents do not rediscover failed ideas; prune `promoted` and `retired` cards via `ystack prune --apply`.
