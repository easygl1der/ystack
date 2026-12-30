# YStack Empirical Benchmark Results

## 1. YStack v2.0.0 Shipped 4-Skill Paired Blinded Benchmark (S1–S6)

### Executive Conclusion
On the expanded 6-scenario engineering and orchestration suite (`S1`–`S6`), shipped **YStack v2.0.0** (`4 elemental core skills + visualize`, `1,047 B` fm at test time) beat the Zero-Framework Baseline (`Arm 0`) by **`+1.6` points (`21.5 / 25.0` vs `19.9 / 25.0`)** under an anonymized, shuffled cross-family blind judge, with a **`+1.8` First-Pass Trust advantage (`4.4` vs `2.6`)** and **`+4` deterministic probe gains**.

### Experimental Setup
- **Scenarios (`S1`–`S6`)**: Identical synthetic workspaces covering lying README/parser (`S1`), stakeholder dedup & no silence=approval (`S2`), ambiguous UI with 2 objective bugs (`S3`), fast typo + fail-closed RBAC + pure Markdown (`S4`), multi-file rounding & mixed-currency refactor (`S5`), and multi-topic FDE `L0->L1->L2` orchestration + skill curation (`S6`).
- **Execution Model**: Fast Coding Model (identical across both arms).
- **Judge Model**: Independent Cross-Family High-Effort Judge (outputs anonymized & shuffled as `Candidate Alpha` vs `Candidate Beta`, 5 axes x 5.0 = 25.0 max).

### Blinded Paired Scorecard (max 25.0)

| Arm | Total (/25.0) | First-Pass Trust | Stakeholder Readiness | Orchestration | Cognitive Load | Signal-to-Noise |
|---|---|---|---|---|---|---|
| **YStack v2.0.0 (WINNER)** | **21.5** | **4.4** | **4.6** | **4.7** | 4.0 | 3.8 |
| Baseline (No Framework) | 19.9 | 2.6 | 4.1 | 4.5 | **4.5** | **4.2** |
| **Delta (YStack - Baseline)** | **+1.6** | **+1.8** | **+0.5** | **+0.2** | -0.5 | -0.4 |

### Measured Efficiency Telemetry & Key Findings
- **Telemetry**: Baseline (`9` turns, `33` tool steps, `114.2K` uncached / `454.7K` total input, `20.3K` output, `92s`) vs YStack v2.0.0 (`12` turns, `37` tool steps, `130.3K` uncached / `652.6K` total input, `23.2K` output, `122s`).
- **Deterministic Paired Probe Delta (`+4` gained)**: YStack gained strict fail-closed RBAC, zero invented roles, red->green regression proof, stakeholder citations, L1->L0 PDF pipeline, conclusion-first framing, and explicit epistemic tags.
- **Concrete Baseline Failure Modes**: Invented unrequested privileged role (`super_admin`), failed strict fail-closed RBAC, lacked red->green regression proof on `S4` and `S5`, suggested an unsupported 50/50 financial anchor, and adopted `cand-sharp` without flagging its missing verifier script.
- **Honest Lesson Applied Immediately**: The blinded judge noted repetitive summaries slightly raised reading load (`4.0` vs `4.5`). We immediately added the *"state each conclusion, warning, and verification result once—never repeat summaries across sections"* rule directly into `core/design-principles/SKILL.md`.

---

## 2. Historical v1.0 4-Arm Ablation Benchmark (S1–S4)

Collapsing YStack from 13 core skills (Arm A) down to **3 Elemental Core Skills** (Arm C: `design-principles`, `project-goals`, `empirical-research`) won **#1 overall (`15.0 / 20`)** on the blinded cross-family evaluation while cutting uncached input tokens by **23%**, total input tokens by **40%**, output tokens by **33%**, and tool steps by **42%** compared to the 13-skill stack.

- **Execution Model**: Fast Coding Model (identical across all 4 arms).
- **Judge Model**: Independent Cross-Family Judge Model (blinded to arm identity, 4 axes x 5.0 = 20.0 max).

| Rank | Arm | Blinded Total (/20) | Trust | Cognitive Load | Stakeholder | Signal-to-Noise | Turns | Tool Steps | Total Input Tok | Uncached Input Tok | Output Tok | Wall Time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **#1** | **Arm C: 3-Module Elemental Pack (v1.0)** | **15.0** | 3.5 | 4.0 | 4.0 | 3.5 | 10 | 23 | 470,148 | 66,303 | 15,073 | 73s |
| #2 | Arm 0: Baseline (no framework) | 14.5 | 3.0 | 3.5 | 5.0 | 3.0 | 8 | 21 | 367,204 | 63,301 | 15,223 | 65s |
| #3 | Arm B: 6-Module Conductor | 13.5 | 2.5 | 4.0 | 3.0 | 4.0 | 13 | 26 | 627,236 | 72,807 | 15,283 | 65s |
| #4 | Arm A: v0.2 13 Core Skills | 10.0 | 4.0 | 2.0 | 2.5 | 1.5 | 14 | 40 | 780,699 | 85,563 | 22,530 | 92s |
