# YStack v1.2.0 Living Architecture & Blueprint

> **Philosophy:** [PHILOSOPHY.md](PHILOSOPHY.md) | **Benchmark Data:** [evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md) | **Principles:** [PRINCIPLES.md](PRINCIPLES.md) | **Goals:** [GOALS.md](GOALS.md) | **Insights:** [INSIGHTS.md](INSIGHTS.md)
> **Purpose:** Single source of truth for YStack's architecture, Poteto L1–L7 spine, elemental skills, overlays, and repo layout. Edit any `> Review Notes:` slot directly in Git, Obsidian, or Orca and sync changes back into `core/*/SKILL.md` verified by `ystack doctor --strict`.

---

## 1. Why YStack Uses 3 Elemental Core Skills (Empirical Result)

In our 4-arm blinded benchmark ([evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)), the 13-skill stack (Arm A) finished dead last (`10.0/20`) with +66% total input tokens and +49% output tokens vs the **3-Module Elemental Pack** (Arm C), which won `#1 (15.0/20)` overall. YStack therefore ships **3 dense elemental core skills** (`663 B` total frontmatter) backed by deterministic CLI/guard/eval/prune code.

### Poteto's 7 Layers of Determinism (The Organizing Spine)

| Layer | Name | How YStack Encodes It |
|---|---|---|
| **L1** | **Codebase Shape** | Zero-dependency ESM modules, strict input/skill-name validation, illegal states unrepresentable |
| **L2** | **Static Analysis** | `ystack doctor --strict` (strict YAML, byte budgets, pure Markdown, zero secrets), `ystack vet` (6-gate supply chain), `ystack check` (`elemental.py`), `ystack prune --strict` |
| **L3** | **Example Testing** | `node --test tests/*.test.mjs`, `evals/score-probes.mjs` (20 objective probes + strict RBAC runtime checks), `break-ui` |
| **L4** | **Formal Methods** | Optional `formal` pack (`create-formal-verification-skill`, 0 B always-on until enabled) |
| **L5** | **Runtime Guards** | Fail-closed `adapters/ystack-guard.mjs` (`PreToolUse` on `run_command\|read_file\|view_file` and `Bash\|Read`), unioned sensitive paths |
| **L6** | **Feedback Loop** | `ystack eval` Able-to-Fail smoke test, weekly zero-token CI gardener (`.github/workflows/ystack-gardener.yml`), Orca Browser `127.0.0.1` zero-iframe preview, iOS/Android emulators, 1-shot blind review |
| **L7** | **Agent Judgment** | Only the **3 Elemental Core Skills** (`663 B`), continuously pruned via `no-prose`, `ystack prune`, and `templates/renewal-checklist.md` |

### Skill Anatomy Standard (Required for Every `core/<name>/SKILL.md`)
| Requirement | Rule |
|---|---|
| **YAML Frontmatter** | Strictly `<= 260 B` UTF-8 (`name` matching folder, safely quoted `description`, zero `disable-model-invocation: true`). |
| **Zero Module Leakage** | Never instruct agents to print internal skill or pack names to end users. |
| **Pure Markdown** | Zero raw HTML tags outside code spans/autolinks in human review docs (enforced by `adapters/markdown-hygiene.mjs`). |
| **Code Over Prose** | Every enforceable rule shifts down to Poteto L1–L6 code (`ystack doctor`, `ystack vet`, `ystack eval`, `ystack prune`, `ystack-guard.mjs`). |

---

## 2. The 3 Elemental Core Skills (`[E1]` – `[E3]`)

### [E1] `design-principles` — Decision & Communication Compass (`222 B` fm)
- **Role:** Governs communication clarity, UI taste/options, stakeholder handoffs, lane triage, and fail-closed security.
- **Core Rules:**
  - **Conclusion First, Phenomenon Second**; zero internal module-name dumping; pure Markdown (zero raw HTML).
  - **Objective Defects Before Subjective Taste**; **Show Before You Ask** (`0: Baseline` + 2–3 distinct options + 1 concrete recommendation; real top-level app over mockups or `<iframe>` embeds).
  - **Zero-Rework Stakeholder Handoff**: Read all history first, drop answered items with citations; **No Silence = Approval** on money, accounting close rules, permissions, or backup approvers (never invent backup approvers).
  - **Fast Lane vs Full Lane & Fail-Closed RBAC**: Allow privileged/cross-tenant reads ONLY for explicit contract-defined roles (e.g., `role === 'admin'`); never invent unrequested roles (`super_admin`), never grant unscoped tenantless admins all rows unless authorized, and reject unknown/missing roles and null/malformed rows fail-closed.
  - **Context & Autonomy**: Track `~400K` auto-compact sweet spot (`70–80%` on 512K / `40%` on 1M); execute reversible work autonomously and pause only on the 4 universal red lines.
- > **Review Notes:** _(Add edits or feedback here)_

### [E2] `project-goals` — Verification & Efficiency Yardstick (`220 B` fm)
- **Role:** Defines measurable success criteria, deterministic verification, and continuous pruning.
- **Core Rules:**
  - **Dual North Star**: Human Cognitive Load + Token-to-Verified-Outcome (never PR-count vanity metrics).
  - **Poteto L1–L7 Ladder & Verification Factory**: Use `create-verification-skill` with `covers` and `synced_commit` drift anchors plus differential oracles; run `no-prose` to delete duplicate L7 instructions once code enforces them.
  - **Mandatory Able-to-Fail Proof**: Demonstrate every new test/gate fails on broken code before passing on the fix.
  - **Static Checks First -> Quota-Aware Dual Cross-Family Blind Review**: Freely cross-select across the configured cross-family review pool (`codex` / `claude` in `ystack.json` & `.ystack.json`) based on quota after deterministic checks pass, keep planning & adversarial security/RBAC probes on the dedicated adversarial harness (`antigravity`), and cap rework at `<= 2` rounds.
  - **Hill-Climbing & Expiring Best Practices**: Use `experiments.tsv` only during active multi-round optimization; run `ystack eval` + `ystack prune` + `templates/renewal-checklist.md` periodically and retire prose beaten by baseline.
- > **Review Notes:** _(Add edits or feedback here)_

### [E3] `empirical-research` — Evidence & Compounding Microscope (`221 B` fm)
- **Role:** Enforces empirical truth, transparent numbers, anti-reinvention, and compounding insights.
- **Core Rules:**
  - **Verify Before Speaking (Zero Flip-Flop)**: Real source code & execution > current tests > live state > stale READMEs/memory.
  - **Explain the Number**: Attach `numerator/denominator`, sample scope, executed command, concrete failing cases, and explicit `Verified` vs `Unverified` tags.
  - **Don't Reinvent the Wheel**: Research and vet mature OSS tools (`ystack vet`) before building from scratch; save single-verdict notes under `docs/research/`.
  - **Compounding Insights (`INSIGHTS.md`)**: Close substantive deliveries with 1–2 atomic 3-line cards (`Insight`, `Evidence`, `Promotion Target`, `<= 30` active) -> promote to L1–L6 gate -> prune retired/promoted prose via `ystack prune --apply`.
- > **Review Notes:** _(Add edits or feedback here)_

---

## 3. Optional Owned Packs (`packs/`) & On-Demand References

Optional YStack-owned packs keep `core/` strictly at 3 elemental skills (`663 B`) while adding thin routers (`fm < 250 B`, enforced by `optionalSkillFmMaxBytes: 249`) whose detailed recipes live in `references/*.md` (0 always-on bytes; materialized on `ystack sync` and read strictly on demand).

### [P1] `packs/visual/visualize` — Visual & Image Delivery Router (`210 B` fm)
- **Role:** 6-row delivery router selecting native image carousel, inline Mermaid / Pele PNG, `image-generator` (with mandatory `read_file` eyes-on QA), interactive `::orca-visual` / `visual-explainer` (never faking real product UI), cloud collaborative docs, or video links.
- **On-Demand References (0 always-on bytes):** `references/image-generation.md` and `references/html-visuals-and-charts.md`.
- > **Review Notes:** _(Add edits or feedback here)_

---

## 4. Optional Upstream Shortcuts & Domain Overlays (`[O1]` – `[O17]`)

All 17 overlays are declarative (`overlays/**/*.overlay.json`, `fm <= 300 B`, `disableNetworkAutoDownload: true`, zero forks). `ketchup-video` is explicitly dropped in `ystack.json`.

| ID | Skill | Pack | FM Bytes | Upstream Source |
|---|---|---|---|---|
| `[O1]` | `reframe` | `core-shortcuts` | 155 B | `poteto/pstack` |
| `[O2]` | `sharpen` | `core-shortcuts` | 147 B | `poteto/pstack` |
| `[O3]` | `bro` | `core-shortcuts` | 145 B | `poteto/pstack` |
| `[O4]` | `how` | `core-shortcuts` | 139 B | `poteto/pstack` |
| `[O5]` | `why` | `core-shortcuts` | 148 B | `poteto/pstack` |
| `[O6]` | `teach` | `core-shortcuts` | 139 B | `poteto/pstack` |
| `[O7]` | `ketchup` | `core-shortcuts` | 155 B | `poteto/pstack` |
| `[O8]` | `blast-radius` | `core-shortcuts` | 157 B | `poteto/pstack` |
| `[O9]` | `interrogate` | `core-shortcuts` | 162 B | `poteto/pstack` |
| `[O10]` | `unslop` | `core-shortcuts` | 130 B | `poteto/pstack` |
| `[O11]` | `no-prose` | `core-shortcuts` | 171 B | `poteto/pstack` |
| `[O12]` | `create-verification-skill` | `core-shortcuts` | 199 B | `poteto/pstack` |
| `[O13]` | `impeccable` | `web` | 165 B | `pbakaus/impeccable` |
| `[O14]` | `break-ui` | `web` | 164 B | `emilkowalski/skills` (`f2a50de0...`) |
| `[O15]` | `revyl-cli` | `mobile` | 152 B | `revyl/revyl-cli` |
| `[O16]` | `expo-ui` | `mobile` | 158 B | `expo/skills` |
| `[O17]` | `create-formal-verification-skill` | `formal` | 193 B | `poteto/pstack` |

---

## 5. Deterministic CLI, Guards, Pruning & Repo Layout

- **CLI (`bin/ystack.mjs`)**: `init`, `status`, `sync`, `hooks`, `doctor`, `vet`, `check`, `eval`, `prune`, `help`.
- **Fail-Closed PreToolUse Guard (`adapters/ystack-guard.mjs`)**: Intercepts `run_command|read_file|view_file` (Antigravity) and `Bash|Read` (Claude/Codex); blocks destructive `rm`, force-push to `main`/`master`, pipe-to-shell, credential reads, and malformed/empty/unrecognized hook payloads.
- **Self-Cleaning Pruning Engine (`adapters/prune-hygiene.mjs`)**: Detects orphan overlays/pack-skills/templates, `INSIGHTS.md` cap & retired/promoted cards, `.ystack/verify-*` `covers`/`synced_commit` drift, stale `.ystack/` scratch artifacts, and overdue renewal cycles.
- **Measured Profile Budgets (`ystack doctor --strict`)**: `elemental` **663 / 2,000 B** (3 skills), `visual` **873 / 2,500 B** (4), `cli` **2,510 / 6,000 B** (15), `web` **3,049 / 8,000 B** (18), `mobile` **3,030 / 8,000 B** (18), `full` **3,552 / 12,000 B** (21).

```text
easygl1der/ystack/
├── README.md                    # 30-second quickstart + CLI table + measured profile budgets
├── PHILOSOPHY.md                # Foundational philosophy & design axioms
├── BLUEPRINT.md                 # This living architecture & skill-by-skill blueprint
├── PRINCIPLES.md                # Self-dogfooded YStack design principles (P1..P5)
├── GOALS.md                     # Self-dogfooded YStack measurable goals (G1..G4)
├── INSIGHTS.md                  # Self-dogfooded atomic compounding insight cards
├── LICENSE                      # MIT
├── THIRD_PARTY_NOTICES.md       # Upstream MIT / Apache-2.0 attributions
├── package.json                 # v1.2.0, Node >= 22 ESM, zero runtime dependencies
├── .ystack.json                 # Self-dogfooded project config & hygiene thresholds
├── ystack.json                  # Packs (core-elemental/shortcuts/visual/web/mobile/formal), 6 profiles, budgets (optional pack fm <= 249 B)
├── ystack.lock.json             # Upstream lockfile & audit policy
├── .github/workflows/
│   └── ystack-gardener.yml      # Weekly zero-token deterministic CI gardener
├── bin/
│   └── ystack.mjs               # CLI: init | status | sync | hooks | doctor | vet | check | eval | prune | help
├── core/                        # 3 Elemental Core Skills (each fm <= 260 B)
│   ├── design-principles/SKILL.md
│   ├── project-goals/SKILL.md
│   └── empirical-research/SKILL.md
├── packs/                       # Optional YStack-owned packs (each fm < 250 B + on-demand references/)
│   └── visual/visualize/
│       ├── SKILL.md
│       └── references/          # image-generation.md, html-visuals-and-charts.md (0 always-on bytes)
├── overlays/                    # 17 declarative overlays (pstack / web / mobile / formal)
├── adapters/                    # check-budget, markdown-hygiene, project-symlinks, hooks-emit, ystack-guard, vet-upstream, prune-hygiene
├── evals/                       # setup-fixtures.mjs, score-probes.mjs, BENCHMARK-RESULTS.md
├── tools/                       # elemental.py, ystack-state.mjs
├── templates/                   # PRINCIPLES.md, GOALS.md, INSIGHTS.md, DESIGN.md, .ystack.json, experiments.tsv, owner-lexicon.md, renewal-checklist.md
└── tests/                       # CLI, guard, eval, prune, pure-Markdown, overlay, and zero-leak regression tests
```
