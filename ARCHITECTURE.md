# YStack v1.0.0 Architecture & Design Specification

> **Philosophy:** [PHILOSOPHY.md](PHILOSOPHY.md) | **Living Blueprint:** [BLUEPRINT.md](BLUEPRINT.md) | **Benchmark Data:** [evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)
> **YStack** is an **elemental, Orca-native, multi-harness personal multi-agent operating system** (MIT open-source, zero runtime dependencies, zero private company data).

---

## 1. Core Architecture: 3 Elemental Skills + Deterministic CLI Spine

Empirically validated by our 4-arm blinded benchmark ([evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)), YStack v1.0.0 replaces sprawling multi-skill ceremony with **3 razor-thin Elemental Core Skills** (`663 B` total frontmatter) paired with deterministic Node >= 22 + Python 3 stdlib enforcement:

1. **`core/design-principles/SKILL.md` (`222 B` fm)** — Decision & Communication Compass: Conclusion First, zero internal module-name dumping, Objective Defects before Subjective Taste, Show Before You Ask (`0: Baseline` + 2–3 options + recommendation, Zero-Iframe top-level app), Zero-Rework Stakeholder Handoff (No Silence = Approval on money/accounting/permissions/approvers), Fast vs Full Lane with strict contract-scoped fail-closed RBAC, pure Markdown (zero raw HTML), `~400K` auto-compact sweet spot.
2. **`core/project-goals/SKILL.md` (`220 B` fm)** — Verification & Efficiency Yardstick: Dual North Star (Human Cognitive Load + Token-to-Verified-Outcome), Poteto L1–L7 Ladder + Verification Factory (`covers`/`synced_commit` drift anchors + differential oracle), mandatory **Able-to-Fail** proof, Static Checks First -> 1-Shot Cross-Family Blind Review (`<= 2` rework rounds), active-only Hill-Climbing (`experiments.tsv`), Expiring Best Practices renewal.
3. **`core/empirical-research/SKILL.md` (`221 B` fm)** — Evidence & Compounding Microscope: Verify Before Speaking (real code & execution > stale READMEs/memory), Explain the Number (`numerator/denominator`, sample scope, executed command, concrete failing cases, `Verified`/`Unverified` tags), Don't Reinvent the Wheel, atomic 3-line Compounding Insights (`INSIGHTS.md` -> L1–L6 promotion -> retire prose).

---

## 2. Poteto's 7 Layers of Determinism

| Layer | Name | How YStack v1.0.0 Encodes It |
|---|---|---|
| **L1** | **Codebase Shape** | Zero-dependency ESM modules, strict input/skill-name validation, illegal states unrepresentable |
| **L2** | **Static Analysis** | `ystack doctor --strict` (byte budgets, zero raw HTML, zero secrets), `ystack vet` (6-gate supply chain), `ystack check` (`elemental.py`) |
| **L3** | **Example Testing** | `node --test tests/*.test.mjs`, `evals/score-probes.mjs` (20 objective probes + strict RBAC runtime checks), `break-ui` |
| **L4** | **Formal Methods** | Optional `formal` pack (`create-formal-verification-skill`, 0 B always-on until enabled) |
| **L5** | **Runtime Guards** | Fail-closed `adapters/ystack-guard.mjs` (`PreToolUse` on `run_command|read_file|view_file` and `Bash|Read`), unioned sensitive paths |
| **L6** | **Feedback Loop** | `ystack eval` Able-to-Fail smoke test, Orca Browser `127.0.0.1` zero-iframe preview, iOS/Android emulators, 1-shot blind review |
| **L7** | **Agent Judgment** | Only the **3 Elemental Core Skills** (`663 B`), continuously pruned via `no-prose` and `templates/renewal-checklist.md` |

---

## 3. Cross-Harness Projection, Hooks & Measured Byte Budgets

- **Per-Skill Symlinks (`adapters/project-symlinks.mjs`)**: Materializes rendered skills into real directories and projects per-skill symlinks into `~/.gemini/skills`, `~/.claude/skills`, `~/.codex/skills`, and `~/.cursor/skills`. Never whole-dir symlinks, never touches `~/.agents/skills/`, preserves user-owned entries & alias symlinks, and prunes stale managed symlinks on profile switches.
- **Non-Destructive Hook Emission (`adapters/hooks-emit.mjs`)**: Emits native Antigravity `~/.gemini/config/hooks.json` and Claude/Codex `hooks.json` wired to fail-closed `adapters/ystack-guard.mjs`, preserving existing user hooks with `.bak` backups.
- **Measured Profile Budgets (`ystack doctor --strict`)**:
  - `elemental` (3 skills): **663 B / 2,000 B**
  - `cli` (15 skills): **2,510 B / 6,000 B**
  - `web` (17 skills): **2,839 B / 8,000 B**
  - `mobile` (17 skills): **2,820 B / 8,000 B**
  - `full` (20 skills): **3,342 B / 12,000 B**

---

## 4. Repository Layout (`easygl1der/ystack`)

```text
easygl1der/ystack/
├── README.md                    # 30-second quickstart + measured profile table
├── PHILOSOPHY.md                # Foundational philosophy & design axioms
├── BLUEPRINT.md                 # Living editable skill-by-skill blueprint ([E1]-[E3], [O1]-[O17])
├── ARCHITECTURE.md              # This v1.0.0 specification
├── LICENSE                      # MIT
├── THIRD_PARTY_NOTICES.md       # Upstream MIT / Apache-2.0 attributions
├── package.json                 # v1.0.0, Node >= 22 ESM, zero runtime dependencies
├── ystack.json                  # Packs (core-elemental/shortcuts/web/mobile/formal), 5 profiles, budgets
├── ystack.lock.json             # Upstream lockfile & audit policy
├── bin/
│   └── ystack.mjs               # CLI: init | help | status | sync | hooks | doctor | check | vet | eval
├── core/                        # 3 Elemental Core Skills (each fm <= 260 B)
│   ├── design-principles/SKILL.md
│   ├── project-goals/SKILL.md
│   └── empirical-research/SKILL.md
├── overlays/                    # 17 declarative overlays (pstack / web / mobile / formal)
├── adapters/                    # check-budget.mjs, project-symlinks.mjs, hooks-emit.mjs, ystack-guard.mjs, vet-upstream.mjs
├── evals/                       # setup-fixtures.mjs, score-probes.mjs, BENCHMARK-RESULTS.md
├── tools/                       # elemental.py, ystack-state.mjs
├── templates/                   # PRINCIPLES.md, GOALS.md, INSIGHTS.md, DESIGN.md, renewal-checklist.md, etc.
└── tests/                       # CLI, guard, eval, pure-Markdown, overlay, and zero-leak regression tests
```
