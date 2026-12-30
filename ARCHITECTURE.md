# YStack v1.0 Architecture & Design Specification

> **YStack** is an **Orca-native, multi-harness personal multi-agent operating system** (MIT open-source, zero private company data).
> It unifies **Product Discovery & Taste**, **Anti-Reinvention Research**, **High-Speed Multi-Agent Execution & Cross-Model Verification**, and **Self-Recursive Evolution** into a single lightweight skill stack usable by every harness inside Orca (**Antigravity / Gemini**, **Claude Code**, **Codex**, **Cursor**) with graceful fallback outside Orca.

---

## 1. Core Philosophy & Public/Private Boundary

1. **Public Methodology, Private Project Overlay**:
   - `easygl1der/ystack` (Public MIT) contains **only** generic skills, schemas, templates, declarative upstream overlays, and a zero-dependency Node CLI (`bin/ystack.mjs`). It **never** contains private business rules, client/staff PII, internal IPs/hostnames, or secrets.
   - Each project repository keeps its own living contracts: `.ystack.json`, `PRINCIPLES.md` (`P1..Pn`), `GOALS.md` (`G1..Gn`), optional `DESIGN.md`, `.ystack/verify-<app>/`, and private project gates.
2. **Poteto's 7 Layers of Determinism (The Organizing Spine)**:
   Push as much agent judgment as possible down into deterministic code (Layers 1–6), keeping Layer 7 (skills/rules/prompts) razor-thin and continuously eval-ed.

| Layer | Name | Mechanism | How YStack Encodes It |
|---|---|---|---|
| **L1** | **Codebase Shape** | Type systems, illegal states unrepresentable, deep modules, AST codemods, deleting dead code & legacy APIs | First rung of `y-gate` / `correct` remediation ladder |
| **L2** | **Static Analysis** | Type checks, custom lints with inline fix hints, import/architecture boundaries, unused-export detection | Wired into project `pre-push-gate` via `y-verify-factory` |
| **L3** | **Example Testing** | **Integration & E2E first (fewer brittle unit tests)**, snapshot/golden, property/fuzz, contract/differential, **mutation testing** | Default test pyramid in `y-verify-factory` + temp-container integration + `break-ui` |
| **L4** | **Formal Methods** | TLA+, Lean/Coq, Z3 SMT, design-by-contract | Optional `pack:formal` (0 B always-on until enabled) |
| **L5** | **Runtime Guards** | Runtime assertions/invariants, deterministic simulation/replay, observability/tracing, **feature flags**, **canary & auto-rollback** | Release & live-check standard inside `y-lane` + `y-verify-factory` |
| **L6** | **Feedback Loop** | CI gates, **hermetic/reproducible sandboxed builds**, fast loops, **evals** | **`y-orca`** (ephemeral containers, 1–2s Browser/Annotate loop, Emulator, Computer Use) + `ystack doctor` |
| **L7** | **Agent Judgment** | Rules, skills, prompts, and code review **only where L1–L6 cannot decide** (must be eval-ed) | **YStack core skills**, continuously shrunk back into L1–L6 by `y-gate` |

---

## 2. Automatic Trigger Engine, Transparency & Autonomy

### 2.1 Three-Tier Auto-Trigger Architecture (Ending Manual Command Fatigue)
Unlike legacy stacks that set `disable-model-invocation: true` across dozens of skills, YStack activates automatically from natural language and real code signals without bloating always-on context:

- **Tier 1 — Lightweight Intent Router (`<= 1.5 KB` always-on)**:
  Maps natural user intent directly to the right module:
  - Half-baked product instinct / "help me figure out what I want" -> **`y-discover`**
  - Tool/OSS selection / "is there an existing solution?" -> **`y-research`**
  - UI critique / redesign / "give me options" -> **`y-taste` + `y-options`**
  - Bug fix / new feature -> **`y-lane`** (auto-triages Fast / Standard / Full)
  - Architecture walkthrough / rationale / catch-up -> **`how` / `why` / `teach` / `ketchup`**
- **Tier 2 — Deterministic Code & Git Signal Triggers (Zero Reliance on LLM Memory)**:
  - Diff touches UI/CSS/routes -> auto-attach **Orca Browser multi-viewport (`1440/390/320`) + `break-ui` + Before/After & Live `ui-diff`**
  - Diff touches DB/SQL/containers/APIs -> auto-attach **ephemeral container integration test + rollback check**
  - Diff touches Auth/RBAC/Money/Shared primitives -> auto-attach **`blast-radius` runnable proof + Cross-Model `interrogate`**
  - Same mistake repeats `>= 2` times -> auto-trigger **`y-gate`** (promote to L1–L6 gate, prove FAIL on historical bug, delete prose)
- **Tier 3 — Zero-Byte Lazy Sub-Skills**:
  Heavy or single-use skills (`create-verification-skill`, `no-prose`, `correct`, `swarm`, `impeccable`, `break-ui`, `orca-emulator`, `orca-computer-use`) consume **0 B** until Tier 1 or Tier 2 activates them.

### 2.3 First-Pass Trust, Cost-to-Truth, Zero Flip-Flop & Owner Typo Lexicon
Agents optimize for **Total Cost-to-Truth** (fewer rework rounds = real token savings) and **Zero Flip-Flop Credibility**:
- **Verify Before Speaking**: Never guess codebase state, metrics, or prior stakeholder answers from memory; verify real source BEFORE answering so you never claim "X is true" in Turn 1 and backtrack in Turn 2.
- **Micro-Evidence Pack on Every Metric**: Never report "improved to 100%" or "fixed" bare; always attach **exact numerator/denominator, sample scope, executed command/source, baseline -> final delta, and uncovered edge cases / remaining failures**.
- **Explicit Uncertainty > Confident Guess**: Tag every claim **`Verified`**, **`Inferred`**, or **`Unverified`** (with exact next verification step), and mark deliverables **`Final`** vs **`WIP`**. Never pass interim work off as final.
- **Multi-Topic Numbered Decomposition & Compounding Insights**: Never ask the owner to split multi-topic voice/text streams; automatically decompose into a crisp numbered ledger **`[1] / [2] / [3]`** with honest status per item (0 dropped points), and close substantive milestones with **1–2 compounding Insights**.
- **Self-Learning Owner Typo & ASR Lexicon (`.ystack/owner-lexicon.md`, local/private)**: Records recurring voice/ASR typos and communication preferences locally so every Orca harness understands the owner cleanly; `y-gate` recursively appends newly observed patterns.

### 2.2 Style B Transparency + Reversible Autonomy
- **1-Line Transparent Disclosure (Style B)**: Lightweight single-step skills run silently. Whenever a heavy action auto-triggers (ephemeral container, 3–4-way Swarm, cross-model blind review), emit **one transparent status line** at the top (e.g., `Auto-mounted: y-options (3-way Swarm) + temp container verify`) and **proceed immediately without pausing**.
- **Execution-First Reversible Autonomy**: Execute reversible work end-to-end, verify it, and report `(decision + verification proof + rollback path)`.
- **4 Universal Red Lines (Pause for Owner Approval ONLY Here)**:
  1. Mutating live financial, pricing, billing, or payout rules;
  2. Widening sensitive data visibility or external communication permissions;
  3. Irreversible production data/file deletions or git history rewrites;
  4. Paid spend/billing commitments, external credential/key changes, or public external launches.

---

## 3. Three-Lane State Machine & Mandatory Dispatch Contract (`y-lane`)

### 3.1 Three Lanes (Preventing Small-Fix Bureaucracy)

| Lane | Objective Trigger Criteria | Artifacts Created | Subagents / Swarm | Target Speed |
|---|---|---|---|---|
| **Fast Lane** | `<= 2` source files, `<= ~80` net lines, zero Auth/RBAC/Money/DB/new-UI-structure changes | **0 `.ystack/` files** (git diff + targeted test output only) | **0 subagents** | 1–5 min |
| **Standard Lane** | Scoped feature, cross-module fix, routine UI update | `state.json` + `01-brief.md` (<=40 lines) + `03-verify.md` + `04-review.md` | 1 fresh cross-model blind reviewer + project `verify-<app>` | 10–30 min |
| **Full Lane** | New UI/UX, architecture fork, 3+ modules, Auth/RBAC/Money/DB, or explicit multi-option request | Full `state.json`, `01-brief.md`, `02-options/` (baseline + 2–3 independent variants), `decision.md`, `03-verify.md`, `04-review.md` | S2 Options Swarm (3–4) + optional S3 Disjoint Fan-out (<=6) + S4 Cross-Model Interrogate (2–3) | 30–120 min |

*Rule: If a Fast Lane edit discovers sensitive paths or expands past 2 files mid-flight, `ystack status` auto-escalates it. Manual downgrade of sensitive diffs is prohibited.*

### 3.2 Mandatory Dual Dispatch Contract (Subagents, Workers, Bots & Humans)
No non-trivial task starts without BOTH fields locked in a `<= 60`-line spec:
1. **Executable Acceptance Criteria (`Done Means`)**: Exact commands that must pass, negative/adversarial tests that must reject bad input, viewports/screenshots required, and explicit out-of-bounds files.
2. **Agent-Speed Timebox (`Timebox`)**:
   - Research / read-only diagnosis: `<= 10 min`
   - Single implementation slice: `<= 20–30 min`
   - End-to-end feature wave: `<= 2 h`
   - Blind review convergence: `<= 2–4 rounds`
   - **Timeout Circuit Breaker**: When the timebox expires, STOP burning tokens immediately; report verified progress, root blocker, and a smaller split or pivot.

### 3.3 Cross-Harness Zero-Baggage Handoff (`.ystack/active/<slug>/`)
Inside Orca, **never haul 100K tokens of chat history** between harnesses. A `< 3 KB` handoff bundle (`state.json` + `01-brief.md` + `decision.md` + artifact file paths) lets Antigravity run Discovery/Options, Codex or Claude Code implement in a clean worktree, and a fresh cross-family model run S4 blind verification. Every stage logs `realized_harness` and `realized_model` (**model honesty: never silently fall back on model error**).

---

## 4. The 13 Original Core Modules (`core/`)

| # | Module | Role | Key Mechanisms |
|---|---|---|---|
| 1 | **`y-init`** | Project bootstrapper | Detects stack (`cli`/`web`/`mobile`), installs profile, initializes `PRINCIPLES.md`/`GOALS.md`/`DESIGN.md`, projects skills across Orca harnesses |
| 2 | **`y-help`** | Live context router | Runs `ystack status --json` (reads `.ystack/active/`, `git diff`, `ystack.lock.json`) and prints `<= 10` lines with the exact next step |
| 3 | **`y-lane`** | Triage, milestones & dispatch contract | Enforces Fast/Standard/Full lanes, Dual Contract (Done Means + Timebox), **Orca-native Project/Milestone/Item alignment** (`GOALS.md` <-> Items <-> linked workers), Epistemic Honesty (anti-overconfidence, Final vs WIP), short-lived PRs (`<= 2d`), honest 4-state ledger |
| 4 | **`y-discover`** | **Fuzzy idea co-thinking & expert panel** | When requirements are still vague: queries configured **Orca Peer Bots** (e.g., `peer_bots.radar` for social/market/user-UX signals), convenes a virtual **Expert Advisory Panel** (Product Architect / End User / Design Director / Security Engineer), applies owner taste/principles to proactively complete & stress-test the spec, and compounds validated product insights |
| 5 | **`y-research`** | Anti-reinvention research | 6-step pipeline: Criteria Table -> parallel dual-source (code/live `gh api` + real user sentiment) -> parallel `repo-vet` bloat filter (`Adopt / Borrow / Reject`, stripping unnecessary bloat & bad licenses) -> disposable container live trial for top 1–2 -> 1-row-per-product comparison + real screenshots + explicit `Unverified` column |
| 6 | **`y-climb`** | **Hill-climbing & experiment harness** | Structured optimization for accuracy, rates, latency, or eval scores: freeze eval set + exact metric & guardrails (`Round 0` baseline) -> single-hypothesis controlled rounds logged in `.ystack/experiments.tsv` (`round | hypothesis | before->after | guardrail | keep/revert | top_failure_bucket`) -> error-bucket driven fixes -> auto-pivot after 2 flat rounds -> deliver ONE complete final ledger (baseline -> curve -> final score -> remaining hard cases) so the owner never has to manually audit opaque numbers |
| 7 | **`y-stakeholder`** | **Stakeholder comms, evidence ledger & zero-rework handoff** | Produces send-ready Excel, Word, Docs, or Q&A checklists for external/business stakeholders on the first pass (Speed + Accuracy + Human Readability): maintains a structured repo-local `.ystack/stakeholders/` evidence index (every file, rule, and confirmed answer received) -> runs mandatory **Dedup Gate** (never re-ask already-answered questions!) -> **Evidence Grounding Gate** (cite exact file/sheet/row/page/date on every claim) -> **Fill-in-the-Blank Readability Gate** (plain business words, highlighted answer columns, explicit default assumptions) -> feeds returned stakeholder answers straight back into the index and `y-climb` |
| 8 | **`y-taste`** | Personal taste constitution | Real data & real UI only (never fake standalone HTML mockups for real apps), strict **Objective Defects vs Subjective Taste** separation, high-craft/anti-slop clarity, max 2 polish rounds before side-by-side decision |
| 9 | **`y-options`** | Parallel multi-option engine | Always includes `0: Current State` baseline + 2–3 genuinely divergent variants built by **independent parallel subagents** (never 1 agent inventing look-alikes); **Zero-Iframe Evolutionary Selection Tree**: keep Before/After diff records cleanly on the hub, jump top-level full-screen to the live app for native Design Mode element picking (never embed live apps in an `<iframe>`), and evolve (`A/B/C -> Archive losers -> Branch Round 2 A1/A2/A3 -> Take & Auto-Publish`) |
| 10 | **`y-orca`** | **Orca-native runtime & interaction playbook** | Encodes battle-tested Orca mechanics: safe CLI resolution, multi-device/paired server (`--environment local`, `--on <server> --repo id:<id>`), `orca-per-workspace-env` 2-layer snapshots (`base -> auth -> create`, `--device-auth`), `127.0.0.1` + auth-proxy -> **Orca Browser** zero-secret preview, 5-step **Annotate 1–2s hot-sync loop**, Warm Worker retention, **native iOS (`orca-emulator`) + Android (`orca-emulator-android`: adb, AVDs, permissions, logcat) + Mobile Browser Emulation** (`pointer: coarse`, `390x844` & `320x568`), **Auto-Approval & Event-Driven Automations** (`watch-pr`, one-shot waits, 1-decision `Needs you` cards with 30-min fallback for rare reversible cards), **Orca Computer Use** fallback, plus **pluggable Interactive Output Surface routing** |
| 11 | **`y-verify-factory`** | Per-project verification generator | Delegates to lazy `create-verification-skill` to generate repo-local `.ystack/verify-<app>/` covering Poteto L1–L6 (temp-container integration, real-user E2E, native iOS/Android emulator + mobile browser `pointer: coarse` `390x844`/`320x568`, `break-ui`, mutation tests, `blast-radius` safety proof, evidence retention) |
| 12 | **`y-swarm`** | **Subagent reuse, max-speed orchestration & cross-model verification** | Warm Worker reuse for iterative UI vs fresh spawn for new tasks/blind review/options/`model=` drift; explicit model-tier ladder (never `inherit`); `<= 60`-line specs; parallel shell launch (`<= 6` disjoint write slices); `< 3 KB` handoff + 40% worker auto-compact; **Cross-Model Mutual Verification** (e.g., Gemini Builder <-> Codex or Claude Verifier, routing adversarial security probes to non-refusing review models); 2–4 round convergence cap |
| 13 | **`y-gate`** | **Self-recursive evolution & self-updating engine** | 3-track self-update loop: (1) recurring bug (`>= 2`) -> Poteto L1–L6 deterministic gate (prove FAIL on historical bug first) -> delete L7 prose (`no-prose`); (2) recurring ASR/typo -> auto-append to local private `.ystack/owner-lexicon.md`; (3) validated workflow upgrade -> trial locally -> clean PR to `easygl1der/ystack` (`doctor --strict` + zero-leak + blind review) -> `ystack sync` rollout across all Orca harnesses |

---

## 5. Direct Shortcuts & Lockfile Supply Chain (`ystack.lock.json`)

- **Direct Familiar Shortcuts Kept Always-Available** (`fm <= 260 B` each):
  `reframe`, `sharpen`, `bro` (with `in-your-own-words`), `how`, `why`, `teach`, `ketchup` (**text/Mermaid only; `ketchup-video` explicitly dropped from core**), `design-principles`, `project-goals`, `empirical-research`, `blast-radius`, `interrogate`, `unslop`.
- **Zero-Fork Upstream Federation**:
  Community skills (`frankchu91/elemental-agent-skills`, `poteto/pstack` primitives, `pbakaus/impeccable`, `emilkowalski/skills` `break-ui`, `vercel-labs/agent-browser`, `revyl`, `expo`, etc.) are pinned by **exact 40-hex commit SHA** in `ystack.lock.json` and tailored ONLY through declarative `overlays/*.overlay.json` (trimming frontmatter `<= 300 B`, stripping conflicting hooks, blocking silent binary downloads).
- **6-Gate Supply-Chain Security (`adapters/vet-upstream.mjs`)**:
  1. Exact 40-hex commit SHA + MIT/Apache-2.0/BSD license allowlist;
  2. Static scan blocking `curl | sh`, silent binary downloads, and credential-path access;
  3. Prompt-injection & `network + shell` exfiltration heuristic scan;
  4. Read-only audit note before first pin / major bump;
  5. Immutable SHA-256 `computedHash` + `overlayHash` verification on every `ystack sync`;
  6. Single-upstream minimal-diff PR bumps.

---

## 6. Cross-Harness Projection & Antigravity 512K Budget (`bin/ystack.mjs`)

- **Real Directories + Per-Skill Symlinks**: Materialize rendered skills to `~/.local/share/ystack/active/`, then symlink per-skill into `~/.gemini/skills/`, `~/.claude/skills/`, `~/.codex/skills/`, `~/.cursor/skills/`. **Never** whole-dir symlink (avoids Codex `.system/` pollution) and **never** write into Orca's built-in `~/.agents/skills/`.
- **Minimal Hook Adapter (`adapters/hooks-emit.mjs`)**: Translates 1 declarative safety hook spec cleanly between Antigravity's top-level named-object `hooks.json` and Claude Code / Codex flat `{ "hooks": { ... } }` format.
- **Hard Byte Budgets (Antigravity `512K` ceiling / 40% ≈ `205K` auto-compact)**:
  - Per-skill frontmatter: `<= 300 B` (enforced by `ystack doctor`)
  - `cli` profile rendered skills: `~4.8 KB` (~1.2K tok)
  - `web` profile rendered skills: `~6.8 KB` (~1.7K tok)
  - `mobile` profile rendered skills: `~6.4 KB` (~1.6K tok)
  - Zero duplicate names across global, Orca built-in, and repo layers.

---

## 7. Repository Layout (`easygl1der/ystack`)

```text
easygl1der/ystack/
├── README.md                    # 30-second quickstart + architecture overview
├── ARCHITECTURE.md              # This locked v1.0 specification
├── LICENSE                      # MIT
├── THIRD_PARTY_NOTICES.md       # Upstream MIT / Apache-2.0 attributions
├── package.json                 # Node >= 22 ESM, zero runtime dependencies
├── ystack.json                  # Packs, profiles (cli/web/mobile/formal), budgets, security policy
├── ystack.lock.json             # 40-hex commit SHA lockfile + SHA-256 + audit metadata
├── bin/
│   └── ystack.mjs               # CLI: init | help | status | sync | hooks | doctor | check | vet
├── core/                        # 13 original YStack modules (each fm <= 260 B)
│   ├── y-init/SKILL.md
│   ├── y-help/SKILL.md
│   ├── y-lane/SKILL.md
│   ├── y-discover/SKILL.md
│   ├── y-research/SKILL.md
│   ├── y-climb/SKILL.md
│   ├── y-stakeholder/SKILL.md
│   ├── y-taste/SKILL.md
│   ├── y-options/SKILL.md
│   ├── y-orca/SKILL.md
│   ├── y-verify-factory/SKILL.md
│   ├── y-swarm/SKILL.md
│   └── y-gate/SKILL.md
├── overlays/                    # Declarative overlays (elemental / pstack / web / mobile)
├── adapters/                    # project-symlinks.mjs, hooks-emit.mjs, vet-upstream.mjs, check-budget.mjs
├── tools/                       # Single copy of elemental.py + ystack-state.mjs
├── templates/                   # PRINCIPLES.md, GOALS.md, DESIGN.md, .ystack.json, state/brief templates
└── tests/                       # Unit + integration + zero-leak + budget + overlay + CLI tests
```

---

## 8. v0.1 Launch & Self-Recursive Evolution Plan

1. **v0.1 Build (Immediate)**: Scaffold `./ystack`, implement `bin/ystack.mjs` + all 13 `core/` skills + `overlays/` + `adapters/` + `templates/` + full automated test suite (incl. zero-PII/zero-secret/zero-company-name public-safety scan).
2. **Independent Blind Audit**: Run a fresh blind security & architecture review verifying zero private leakage, 100% test pass, real `ystack doctor` pass, and live Orca multi-harness projection dry-run.
3. **Public GitHub Launch**: Create & push `https://github.com/easygl1der/ystack` (MIT, Public — explicitly approved by owner), then wire it into daily Orca usage so every real project feeds back into `y-gate` to continuously evolve YStack.
