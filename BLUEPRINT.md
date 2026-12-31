# YStack v2.4.0 Living Architecture & Blueprint

> **Philosophy:** [PHILOSOPHY.md](PHILOSOPHY.md) | **Benchmark Data:** [evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md) | **Principles:** [PRINCIPLES.md](PRINCIPLES.md) | **Goals:** [GOALS.md](GOALS.md) | **Insights:** [INSIGHTS.md](INSIGHTS.md)
> **Purpose:** Single source of truth for YStack's architecture, Poteto L1–L7 spine, elemental core skills, self-contained optional packs, verified commit-pinned overlays, and repo layout.

---

## 1. Why YStack Uses 4 Elemental Core Skills + Honest Owned Packs

In our 4-arm blinded benchmark ([evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)), the 13-skill stack finished dead last (`10.0/20`) while the **Elemental Pack** won `#1 (15.0/20)`. YStack v2.0.0 keeps `core/` strictly at **4 elemental skills (`821 B`, `<= 1,000 B` ceiling)** by adding the thin `orchestrate` meta-router (with delegation rules in on-demand `references/delegation.md`), ships **9 self-contained optional pack skills** (`packs/shortcuts/` + `packs/visual/visualize`, 0 hollow stubs), and limits `overlays/` + `ystack.lock.json` strictly to **100% verified 40-hex commit-pinned upstreams** fetched & vetted via `ystack fetch`.

### Poteto's 7 Layers of Determinism (The Organizing Spine)

| Layer | Name | How YStack Encodes It |
|---|---|---|
| **L1** | **Codebase Shape** | Zero-dependency ESM modules, strict input/skill-name validation, illegal states unrepresentable |
| **L2** | **Static Analysis** | `ystack doctor --strict` (strict YAML, byte budgets, pure Markdown across root/core/packs/templates, dead legacy ref ban, zero secrets), `ystack vet`, `ystack check`, `ystack prune --strict` |
| **L3** | **Example Testing** | Define Tests & Acceptance Up Front; `node --test tests/*.test.mjs`, `evals/score-probes.mjs` (20 objective probes + strict RBAC runtime checks), `break-ui` |
| **L4** | **Formal Methods** | Optional formal invariants/contracts for critical state machines |
| **L5** | **Runtime Guards** | Fail-closed `adapters/ystack-guard.mjs` (`PreToolUse`), unioned sensitive paths, fail-closed `ystack fetch` vetting |
| **L6** | **Feedback Loop** | `ystack eval` Able-to-Fail smoke test, weekly zero-token CI gardener (`.github/workflows/ystack-gardener.yml`), 1-shot cross-family blind review |
| **L7** | **Agent Judgment** | Only the **4 Elemental Core Skills** (`821 B`), continuously pruned via `no-prose`, `ystack prune` (incl. `low-utility-skill`), and `templates/renewal-checklist.md` |

---

## 2. The 4 Elemental Core Skills (`[E1]` – `[E4]`)

### [E1] `design-principles` — Decision & Communication Compass (`208 B` fm)
- Conclusion First, Zero Repetition (state each conclusion/warning/result once), explicit `Final` vs `WIP` tags, pure Markdown (zero raw HTML).
- Objective Defects before Subjective Taste; Show Before You Ask (`0: Baseline` + 3 independent blind A/B/C options + disagreement synthesis + 1 recommendation; Zero-Iframe top-level live app).
- Zero-Rework Stakeholder Handoff (No Silence = Approval on money/accounting/permissions/approvers).
- Unified 3 Lanes (Fast / Standard / Full) with abstract contract-scoped fail-closed RBAC and harness-agnostic proactive compaction.
- > **Review Notes:** _(Add edits or feedback here)_

### [E2] `project-goals` — Verification & Efficiency Yardstick (`212 B` fm)
- **Define Tests & Acceptance Up Front** before editing code or dispatching builders.
- Dual North Star (Human Cognitive Load + Token-to-Verified-Outcome); Poteto L1–L7 + Able-to-Fail proof.
- Static Checks First -> Quota-Aware Cross-Family Blind Review via configured `review.crossFamilyPool` and `adversarialSecurityHarness` (max 2 rework rounds).
- Active-only Hill-Climbing (`experiments.tsv`) and periodic Expiring Best-Practices renewal.
- > **Review Notes:** _(Add edits or feedback here)_

### [E3] `empirical-research` — Evidence & Compounding Microscope (`210 B` fm)
- Verify Before Speaking (real code & live execution > stale docs/memory).
- Explain the Number (`numerator/denominator`, sample scope, executed command, failing cases, `Verified`/`Unverified` tags).
- Concrete action triggers + falsifiable `INSIGHTS.md` cards (`Prediction`, `Causal Why`, `Failure Boundary`, `Evidence/Repro`, `Status: active | promoted | retired | refuted`; 0 insights allowed when nothing new was learned; `refuted` negative results preserved).
- > **Review Notes:** _(Add edits or feedback here)_

### [E4] `orchestrate` — Meta-Orchestrator (`191 B` fm + on-demand `references/delegation.md`)
- **Step 0 (`L0 -> L1 -> L2`)**: Deterministic code/SQL/formulas first; L1 single-shot structured extraction only for unstructured text; L2 multi-turn agents only as last resort.
- **Step 1 & 2**: Single-turn `[1]..[N]` intake with `Done Means` + tests first; 6-stage loop (`Intake -> Research -> Test/Slice -> Parallel Build -> Verify -> Blind Review/Ship`) enforced by `ystack task` + fail-closed `ystack handoff` (`<= 2` rework rounds).
- > **Review Notes:** _(Add edits or feedback here)_

---

## 3. Optional YStack-Owned Packs (`packs/`, each `fm <= 249 B`)

### `packs/shortcuts/` (12 self-contained personal workflow skills)
| Skill | FM Bytes | Role |
|---|---|---|
| `ystack` | 199 B | Single `/ystack` slash entry point: sharpen/reframe, apply L0-first core, and route shortcuts |
| `ystack-help` | 235 B | Manual-only `/ystack-help` guide (`disable-model-invocation: true`) for setup, skill picking, and troubleshooting |
| `recap` | 245 B | Smart incremental Command Recap v2: delta watermark (`ystack recap-mark`), `[D1..Dn]` decisions, `[H1..Hn]` handoffs, and optional `/recap board` (`references/board-and-state.md`) |
| `swarm` | 221 B | Fan out parallel subagents by slice or race, re-check key claims, and return one report |
| `reframe` | 167 B | Challenge problem framing & hidden assumptions before coding |
| `sharpen` | 170 B | Tighten vague specs into falsifiable acceptance criteria & commands |
| `how` | 142 B | Trace real runtime behavior & module ownership from source |
| `why` | 162 B | Explain design rationale & tradeoffs from commits/principles/benchmarks |
| `teach` | 149 B | 3-line mental model -> Mermaid diagram -> concrete code walkthrough |
| `no-prose` | 160 B | Replace enforceable prompt rules with L1–L6 code and delete prose |
| `blast-radius` | 163 B | Enumerate downstream callers & prove safety with runnable checks |
| `interrogate` | 169 B | Adversarial cross-family review backed by concrete counterexamples |

### `packs/visual/visualize/` (`212 B` fm + 3 on-demand references)
- **7-Row Delivery Router**: Carousel, Mermaid/PNG diagrams, raster image generation + eyes-on QA, self-contained HTML explainers (anti-fake-UI-mockup red line), collaborative cloud docs, external video links, and Slide Decks/PPTs (with Tool-Plane Discovery Rule: check local specialist skills first).
- **On-Demand References (0 always-on bytes)**: `references/harness-bindings.md`, `references/image-generation.md`, `references/html-visuals-and-charts.md`.

### `packs/colleague-qa/ask-colleague/` (`212 B` fm + on-demand reference)
- **4-Step Zero-Rework Q&A Loop**: Zero-Duplicate Pre-Flight (search all primary history first), Split Received vs True Gaps vs Cross-Team Owner, 3-Minute Ultra-Lean Format (checkboxes/tables, no silence=approval on money/accounting/permissions/approvers), and Privacy & Boundary Gate (`ystack vet <file> --outbound`).
- **On-Demand Reference (0 always-on bytes)**: `references/qa-template-and-checklist.md`.

---

## 4. Verified Commit-Pinned External Overlays (`overlays/` + `ystack.lock.json`)

| Skill | Pack | FM Bytes | Upstream Source & Verified Pin |
|---|---|---|---|
| `break-ui` | `web` | 164 B | `emilkowalski/skills` (`f2a50de0df80919bea4a498af1c7d2b38bce5ebf`, MIT) |

---

## 5. Measured Profile Budgets & Repository Layout

- **7 Profiles (`ystack doctor --strict`)**: `elemental` **821 / 1,000 B** (4 skills), `visual` **1,033 / 2,500 B** (5), `knowledge` **1,245 / 2,500 B** (6), `cli` **3,003 / 4,000 B** (16, 0 unfetched), `mobile` **3,215 / 5,000 B** (17, 0 unfetched), `web` **3,591 / 5,000 B** (19, 1 pinned), `full` **3,591 / 6,000 B** (19, 1 pinned).

```text
easygl1der/ystack/
├── README.md                    # 30-second quickstart + CLI table + measured 7-profile budgets
├── PHILOSOPHY.md                # Foundational philosophy & design axioms (10 chapters)
├── BLUEPRINT.md                 # This living architecture & skill blueprint
├── PRINCIPLES.md / GOALS.md / INSIGHTS.md  # Self-dogfooded living contracts
├── LICENSE / THIRD_PARTY_NOTICES.md
├── package.json                 # v2.4.0, Node >= 22 ESM, zero runtime dependencies
├── .ystack.json                 # Self-dogfooded project config, hygiene, review pool & stakeholder boundary
├── ystack.json                  # Packs (core-elemental/shortcuts/visual/colleague-qa/web), 7 profiles, elemental <= 1000 B
├── ystack.lock.json             # 100% verified 40-hex commit-pinned upstream lockfile
├── .github/workflows/ystack-gardener.yml   # Weekly zero-token deterministic CI gardener
├── bin/ystack.mjs               # CLI: init | status | task | handoff | note | log-event | recap-mark | curate | fetch | sync | hooks | doctor | vet | check | eval | prune | help
├── core/                        # 4 Elemental Core Skills (fm <= 260 B, total <= 1000 B)
├── packs/                       # 14 self-contained optional skills (shortcuts/ incl. ystack, ystack-help, recap, swarm + visual/visualize/ + colleague-qa/ask-colleague/ + references/)
├── overlays/                    # Strictly verified commit-pinned external overlays (web/break-ui)
├── adapters/                    # check-budget, markdown-hygiene, project-symlinks, fetch-upstream, hooks-emit, ystack-guard, vet-upstream, prune-hygiene, user-home, curate-candidate
├── evals/                       # setup-fixtures.mjs (S1-S6), score-probes.mjs (26 probes), BENCHMARK-RESULTS.md
├── tools/                       # elemental.py, ystack-state.mjs
├── templates/                   # PRINCIPLES.md, GOALS.md, INSIGHTS.md, DESIGN.md, .ystack.json, experiments.tsv, owner-lexicon.md, renewal-checklist.md
└── tests/                       # CLI, fetch, guard, eval, prune, curate, task/handoff, pure-Markdown, and zero-leak tests
```

---

## 6. Deprecated & Removed (v0.1 -> v2.0.0 Retirement Ledger)

- **13 legacy `core/y-*` skills** (`y-init`..`y-stakeholder`): collapsed into 4 elemental core skills after Arm A finished dead last (`10.0/20`) in the 4-arm blinded benchmark.
- **16 unpinned `commit: null` overlay stubs**: replaced by 8 self-contained `packs/shortcuts/` skills + fail-closed `ystack fetch` for strictly verified 40-hex pinned upstreams.
- **Duplicate `ARCHITECTURE.md` & 3 dead v0.1 templates** (`stakeholder-ledger.md`, `01-brief.md`, `state.json`): consolidated into `BLUEPRINT.md` and pruned (`8,213 B` saved).
- **Gaming-prone literal `"Compounding Insight"` eval grep**: replaced by 26 behavioral/executable S1–S6 probes and falsifiable `INSIGHTS.md` cards (`Status: refuted` preserved).
