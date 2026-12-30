# YStack v1.0.0 Living Blueprint (Elemental Skill & Overlay Master)

> **Philosophy:** [PHILOSOPHY.md](PHILOSOPHY.md) | **Architecture:** [ARCHITECTURE.md](ARCHITECTURE.md) | **Benchmark Data:** [evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)
> **Purpose:** Editable living master blueprint for YStack v1.0.0. Edit any `> Review Notes:` slot directly in Git, Obsidian, or Orca and sync changes back into `core/*/SKILL.md` verified by `ystack doctor --strict`.

---

## 1. Why v1.0.0 Uses 3 Elemental Core Skills (Empirical Result)

In our 4-arm blinded benchmark ([evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)), the 13-skill stack (Arm A) finished dead last (`10.0/20`) with +66% total input tokens and +49% output tokens vs the **3-Module Elemental Pack** (Arm C), which won `#1 (15.0/20)` overall. YStack v1.0.0 therefore ships **3 dense elemental core skills** (`663 B` total frontmatter) backed by deterministic CLI/guard/eval code.

### Skill Anatomy Standard (Required for Every `core/<name>/SKILL.md`)
| Requirement | Rule |
|---|---|
| **YAML Frontmatter** | Strictly `<= 260 B` UTF-8 (`name` matching folder, concise `description`, zero `disable-model-invocation: true`). |
| **Zero Module Leakage** | Never instruct agents to print internal skill or pack names to end users. |
| **Pure Markdown** | Zero raw HTML tags (`<details>`, `<summary>`, `<br>`, `<a ...>`, `<!--`) in human review docs. |
| **Code Over Prose** | Every enforceable rule shifts down to Poteto L1–L6 code (`ystack doctor`, `ystack vet`, `ystack eval`, `ystack-guard.mjs`). |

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
  - **Static Checks First -> 1-Shot Cross-Family Blind Review**: Cap rework at `<= 2` rounds; pause and discuss before large legacy refactors.
  - **Hill-Climbing & Expiring Best Practices**: Use `experiments.tsv` only during active multi-round optimization; periodically run blinded A/B renewal (`templates/renewal-checklist.md`) and retire prose beaten by baseline.
- > **Review Notes:** _(Add edits or feedback here)_

### [E3] `empirical-research` — Evidence & Compounding Microscope (`221 B` fm)
- **Role:** Enforces empirical truth, transparent numbers, anti-reinvention, and compounding insights.
- **Core Rules:**
  - **Verify Before Speaking (Zero Flip-Flop)**: Real source code & execution > current tests > live state > stale READMEs/memory.
  - **Explain the Number**: Attach `numerator/denominator`, sample scope, executed command, concrete failing cases, and explicit `Verified` vs `Unverified` tags.
  - **Don't Reinvent the Wheel**: Research and vet mature OSS tools (`ystack vet`) before building from scratch; save single-verdict notes under `docs/research/`.
  - **Compounding Insights (`INSIGHTS.md`)**: Close substantive deliveries with 1–2 atomic 3-line cards (`Insight`, `Evidence`, `Promotion Target`, `<= 30` active) -> promote to L1–L6 gate -> retire prose.
- > **Review Notes:** _(Add edits or feedback here)_

---

## 3. Optional Upstream Shortcuts & Domain Overlays (`[O1]` – `[O17]`)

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

## 4. Deterministic CLI, Guards & Eval Harness (Layers 1–6)

- **CLI (`bin/ystack.mjs`)**: `init`, `status`, `sync`, `hooks`, `doctor`, `vet`, `check`, `eval`, `help`.
- **Fail-Closed PreToolUse Guard (`adapters/ystack-guard.mjs`)**: Intercepts `run_command|read_file|view_file` (Antigravity) and `Bash|Read` (Claude/Codex); blocks destructive `rm`, force-push to `main`/`master`, pipe-to-shell, credential reads, and malformed/empty/unrecognized hook payloads.
- **Symlink & Budget Guards (`adapters/project-symlinks.mjs`, `adapters/check-budget.mjs`)**: Per-skill symlinks (never touches `~/.agents/skills/`), alias-safe stale pruning on profile switch, honest `upstreamUnfetched` flagging, and pure-Markdown zero-HTML enforcement.
- **Eval Harness (`evals/setup-fixtures.mjs`, `evals/score-probes.mjs`)**: 4 synthetic scenarios (`S1`–`S4`) + 20 deterministic probes + `ystack eval` Able-to-Fail smoke test.
