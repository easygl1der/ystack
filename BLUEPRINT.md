# YStack v0.2 Living Blueprint (Skill-by-Skill Design & Review Master)

> **Purpose:** Editable living master design document for every YStack skill and overlay. Edit any `> Review Notes:` slot directly in Git, Obsidian, or Orca and ask an agent to sync changes back into `core/<name>/SKILL.md` and verify with `ystack doctor --strict`.
> **Public MIT Hygiene:** 100% generic methodology — zero private company names, staff names, internal hosts/IPs, or secrets.

---

## 1. Overall YStack v0.2 Design Summary

YStack is an **Orca-native, multi-harness personal multi-agent operating system** (Antigravity, Claude Code, Codex, Cursor, with non-Orca local Git fallback). It stands on four pillars:

1. **Poteto's 7 Layers of Determinism (L1–L7)**: Continuously push recurring agent judgment down from Layer 7 prose into Layers 1–6 deterministic code (types, static lints, integration/E2E/mutation tests, runtime guards, hermetic feedback loops).
2. **First-Pass Trust, Total Cost-to-Truth & Zero Flip-Flop**: Fewer rework rounds are the real token savings. Verify real source before speaking, attach a **Micro-Evidence Pack** (`numerator/denominator + sample scope + executed command/source + uncovered edge cases`) to every metric, and tag uncertainty explicitly (`Verified` / `Inferred` / `Unverified`, `Final` vs `WIP`).
3. **3-Lane Autonomy & Multi-Topic Decomposition**: Fast Lane (`<= 2` files, `<= 80` lines, 0 `.ystack/` files), Standard Lane, and Full Lane (auto-escalated on sensitive paths). Decompose multi-topic user streams into numbered `[1]/[2]/[3]` ledgers with zero dropped points, execute reversible work autonomously, and pause ONLY on the 4 Universal Red Lines.
4. **3-Track Self-Recursive Evolution**: Shift recurring bugs (`>= 2`) to L1–L6 gates, append recurring ASR/typos to local private `.ystack/owner-lexicon.md`, and roll out validated workflow upgrades via clean PRs + `ystack sync`.

### Skill Anatomy Standard (Required for Every `core/<name>/SKILL.md`)
| Section | Requirement |
|---|---|
| **YAML Frontmatter** | Strictly `<= 260 B` UTF-8 (`name` matching folder, concise `description`, zero `disable-model-invocation: true`). |
| **Purpose** | 1–2 crisp lines stating what problem the skill owns and when it wins. |
| **Auto-Trigger Signals** | Natural-language intent cues (Tier 1) and deterministic Git/file/diff signals (Tier 2). |
| **Core Protocol** | Concrete, numbered, executable steps with hard caps (timeboxes, round limits, slice limits). |
| **Evidence / Output Contract** | Exact artifact path or micro-evidence pack required before marking work `Final`. |
| **Anti-Patterns** | Explicit failure modes this skill forbids (e.g., fake mockups, iframe embeds, silent fallback). |

---

## 2. Core Skills (`[S1]` – `[S13]`)

### [S1] `y-init` — Project Bootstrapper
- **Role:** Initialize YStack living contracts in any repo without clobbering existing files.
- **Auto-Trigger:** New repo setup, missing `.ystack.json`, or explicit `ystack init`.
- **Required Content Blocks:** Stack detection (`cli`/`web`/`mobile`), non-destructive copy of `PRINCIPLES.md`/`GOALS.md`/`DESIGN.md`, `.gitignore` hygiene for local `.ystack/owner-lexicon.md`, `ystack sync` + `ystack doctor --strict` + `ystack check`.
- **Borrowed Practice:** Safe idempotent scaffolding inspired by `elemental-agent-skills` `init` (never overwrite existing project docs).
- > **Review Notes:** _(Add edits or feedback here)_

### [S2] `y-help` — Live Context Router
- **Role:** Print a `<= 10`-line live orientation from real repo state instead of guessing from chat memory.
- **Auto-Trigger:** User asks "where are we?", "what next?", or resumes a paused session.
- **Required Content Blocks:** Run `ystack status --json`, inspect active lane/auto-escalation/diff scope/`.ystack/active/`, emit exact next command or skill.
- **Borrowed Practice:** Deterministic CLI-first routing eliminates stale status summaries.
- > **Review Notes:** _(Add edits or feedback here)_

### [S3] `y-lane` — Triage, Milestones & Dispatch Contract
- **Role:** Classify Fast/Standard/Full lanes, enforce the Dual Dispatch Contract (`Done Means` + `Timebox`), First-Pass Trust, Multi-Topic Decomposition, Compounding Insights, and Orca Milestone alignment.
- **Auto-Trigger:** Every non-trivial bug fix, feature request, or multi-topic user stream; auto-escalates when `git diff` touches sensitive paths (`auth/`, `rbac/`, `billing/`, `payment`, `payout`, `migrations/`, `.env`, `security/`).
- **Required Content Blocks:** 3-lane table, `<= 60`-line Dual Contract, Verify Before Speaking & Micro-Evidence Pack, `[1]/[2]/[3]` decomposition + 1–2 compounding Insights, 4 Universal Red Lines, Orca Project/Milestone/Item 4-state ledger.
- **Borrowed Practice:** Trunk-based short-lived PRs (`<= 2d`), reversible autonomy, and anti-bureaucracy fast paths.
- > **Review Notes:** _(Add edits or feedback here)_

### [S4] `y-discover` — Fuzzy Idea Co-Thinking & Expert Panel
- **Role:** Turn rough product instincts into sharp, principle-aligned specs before coding.
- **Auto-Trigger:** Vague requirement, "help me figure out what I want", or new product surface.
- **Required Content Blocks:** Load `PRINCIPLES.md`/`GOALS.md`/`DESIGN.md`, query pluggable `peer_bots.radar` (if configured), convene 4-lens virtual Expert Advisory Panel (Product Architect / End User / Design Director / Security & Reliability), lock `<= 40`-line `01-brief.md`, compound validated insights.
- **Borrowed Practice:** Multi-perspective pre-mortem + living decision logs.
- > **Review Notes:** _(Add edits or feedback here)_

### [S5] `y-research` — Anti-Reinvention Research Pipeline
- **Role:** Prevent reinventing wheels by vetting existing OSS/tools empirically before building.
- **Auto-Trigger:** "Is there an existing tool?", library/framework selection, or architecture fork.
- **Required Content Blocks:** Weighted Criteria Table anchored to `P<n>`/`G<n>`, parallel dual-source scan (live code + real user sentiment), `ystack vet` bloat/license filter (`Adopt / Borrow / Reject`), disposable container live trial for top 1–2, 1-row-per-product comparison with explicit `Unverified` column, saved `docs/research/` verdict.
- **Borrowed Practice:** `empirical-research` falsifiable claims + supply-chain vetting before dependency adoption.
- > **Review Notes:** _(Add edits or feedback here)_

### [S6] `y-climb` — Hill-Climbing & Controlled Experiment Harness
- **Role:** Run auditable, single-hypothesis optimization rounds for accuracy, latency, or eval scores.
- **Auto-Trigger:** Optimizing extraction rates, classifier accuracy, benchmark scores, or performance targets.
- **Required Content Blocks:** Freeze golden/holdout eval set + Round 0 baseline in `.ystack/experiments.tsv`, 1-hypothesis error-bucket rounds with keep/revert discipline, auto-pivot circuit breaker after 2 flat rounds, ONE complete final Micro-Evidence Ledger (`numerator/denominator`, curve, guardrails, remaining failures).
- **Borrowed Practice:** Scientific ablation discipline + Karpathy-style tight `experiments.tsv` loop.
- > **Review Notes:** _(Add edits or feedback here)_

### [S7] `y-stakeholder` — Stakeholder Comms, Evidence Ledger & Zero-Rework Handoff
- **Role:** Deliver send-ready business checklists, spreadsheets, docs, or Q&A sheets on the first pass.
- **Auto-Trigger:** Preparing client/finance/ops questions, Excel trackers, or stakeholder review docs.
- **Required Content Blocks:** 4-Gate Pre-Flight: (1) Evidence Index + 100% Dedup via `.ystack/stakeholders/<role>.md` (Verify Before Speaking), (2) Micro-Evidence Grounding (`file/sheet/row/page/date` or `[Assumed — confirm]`), (3) Plain-language Fill-in-the-Blank Readability (`Confirm / Your Answer` + default if blank), (4) Fast single-pass formatting + answer ingestion back into `y-climb`.
- **Borrowed Practice:** Zero-rework consulting checklists + structured evidence ledgers.
- > **Review Notes:** _(Add edits or feedback here)_

### [S8] `y-taste` — Personal Taste Constitution
- **Role:** Uphold high-craft, anti-slop UI quality on real routes with real data.
- **Auto-Trigger:** Any UI/CSS/component edit, visual critique, or polish request.
- **Required Content Blocks:** Real Data & Zero-Iframe verification, strict Objective Defects (fix immediately) vs Subjective Taste (max 2 polish rounds then `y-options`), anti-slop checklist, `1440px`/`390px`/`320px` checks, 1–2 compounding design Insights.
- **Borrowed Practice:** `impeccable` craft principles + `break-ui` worst-case data discipline.
- > **Review Notes:** _(Add edits or feedback here)_

### [S9] `y-options` — Parallel Multi-Option & Evolutionary Selection Engine
- **Role:** Generate genuinely divergent UI/design variants in parallel and evolve winners cleanly.
- **Auto-Trigger:** New UI/UX direction, "give me options", or unresolved subjective taste after 2 rounds.
- **Required Content Blocks:** Mandatory `0: Current State` baseline, 2–3 independent parallel subagents (`A/B/C`), **Zero-Iframe Hub** (frozen Before/After diff records on hub + top-level full-screen jump to `127.0.0.1` live app for native Design Mode picking — never embed live apps in `<iframe>`), evolutionary branching (`A/B/C -> Archive losers -> Round 2 A1/A2/A3 -> Take & Auto-Publish`), `decision.md` record.
- **Borrowed Practice:** Divergent parallel exploration + evolutionary selection trees.
- > **Review Notes:** _(Add edits or feedback here)_

### [S10] `y-orca` — Orca-Native Runtime & Interaction Playbook
- **Role:** Operate Orca's full runtime surface safely with graceful non-Orca fallback.
- **Auto-Trigger:** Browser preview, Annotate loop, remote server dispatch, mobile emulator, or choosing output surfaces.
- **Required Content Blocks:** Safe CLI resolution, `--environment local` / `--on <server> --repo id:<id>`, 2-layer `orca-per-workspace-env` snapshots, `127.0.0.1` zero-leak preview + 5-step Annotate 1–2s hot-sync, Mobile Browser Emulation (`pointer: coarse`, `390x844` & `320x568`), native iOS (`orca-emulator`) + Android (`orca-emulator-android`: adb, AVDs, permissions, logcat), Auto-Approval & Event-Driven Automations (`watch-pr`, 1-decision `Needs you` cards with 30-min fallback), and the Pluggable Interactive Output Surface routing table.
- **Borrowed Practice:** Hermetic sandboxed feedback loops (Poteto L6) + minimal-friction human-in-the-loop surfaces.
- > **Review Notes:** _(Add edits or feedback here)_

### [S11] `y-verify-factory` — Per-Project Verification Generator
- **Role:** Generate deterministic repo-local `.ystack/verify-<app>/` suites covering Poteto L1–L6.
- **Auto-Trigger:** Bootstrapping verification for an app or hardening CI/pre-push checks.
- **Required Content Blocks:** L1–L2 static/doctor gates, L3 temp-container integration + real-user E2E + Mobile Browser (`pointer: coarse`, `390x844`/`320x568`) + iOS/Android emulator + `break-ui` + mutation testing, L4 optional formal pack, L5 `blast-radius` runnable proof & rollback commands, L6 evidence retention in `03-verify.md`.
- **Borrowed Practice:** Poteto's inverted verification pyramid (integration & E2E first, fewer brittle unit mocks).
- > **Review Notes:** _(Add edits or feedback here)_

### [S12] `y-swarm` — High-Speed Multi-Agent & Cross-Model Verification
- **Role:** Coordinate parallel workers and cross-family blind verification without context bloat.
- **Auto-Trigger:** Full Lane fan-out, parallel `y-options`, or sensitive-diff blind security review.
- **Required Content Blocks:** Warm Worker reuse (iterative UI) vs fresh spawn (new task / blind review / options / `model=` drift), explicit model-tier ladder (never `inherit`), `<= 60`-line specs, `<= 6` disjoint write slices, `< 3 KB` handoffs + 40% auto-compact, Cross-Model Mutual Verification (Builder vs fresh cross-family Verifier), 2–4 round convergence cap.
- **Borrowed Practice:** Disjoint-slice parallelism + adversarial cross-model review.
- > **Review Notes:** _(Add edits or feedback here)_

### [S13] `y-gate` — Self-Recursive Evolution & 3-Track Self-Updating Loop
- **Role:** Continuously shrink Layer 7 prose into deterministic Layers 1–6 and evolve YStack itself.
- **Auto-Trigger:** Same mistake or manual workflow repeats `>= 2` times, or periodic skill audit.
- **Required Content Blocks:** Track 1 (recurring bug -> prove FAIL on old bug -> L1–L6 gate -> `no-prose` deletion -> script 3+ step manual sequences); Track 2 (recurring ASR/typo -> local `.ystack/owner-lexicon.md`); Track 3 (validated workflow upgrade -> local trial -> clean PR to `easygl1der/ystack` passing `doctor --strict`, `vet .`, zero-leak, blind review -> `ystack sync` rollout).
- **Borrowed Practice:** `pstack` `correct` + `no-prose` + continuous eval-driven skill pruning.
- > **Review Notes:** _(Add edits or feedback here)_

---

## 3. Upstream Shortcuts & Declarative Overlays (`[O1]` – `[O17]`)

All upstream skills are federated via declarative `overlays/*.overlay.json` (zero forks, `fm <= 300 B`, `disable-model-invocation` stripped, `disableNetworkAutoDownload: true`). `ketchup-video` is explicitly dropped in `ystack.json`.

| ID | Skill | Pack | Upstream Source | Overlay Policy |
|---|---|---|---|---|
| `[O1]` | `design-principles` | `core-meta` | `frankchu91/elemental-agent-skills` | `PRINCIPLES.md` (`P1..Pn`) + `ystack check` |
| `[O2]` | `project-goals` | `core-meta` | `frankchu91/elemental-agent-skills` | `GOALS.md` (`G1..Gn`) + dated baselines |
| `[O3]` | `empirical-research` | `core-meta` | `frankchu91/elemental-agent-skills` | Falsifiable research verdicts under `docs/research/` |
| `[O4]` | `reframe` | `core-shortcuts` | `poteto/pstack` | Challenge framing before coding |
| `[O5]` | `sharpen` | `core-shortcuts` | `poteto/pstack` | Tighten vague specs into falsifiable criteria |
| `[O6]` | `bro` | `core-shortcuts` | `poteto/pstack` | 3-line in-your-own-words restatement before work |
| `[O7]` | `how` | `core-shortcuts` | `poteto/pstack` | Cited runtime architecture walkthrough |
| `[O8]` | `why` | `core-shortcuts` | `poteto/pstack` | Cited rationale, ADRs, and tradeoffs |
| `[O9]` | `teach` | `core-shortcuts` | `poteto/pstack` | Mental model -> Mermaid -> concrete code walkthrough |
| `[O10]` | `ketchup` | `core-shortcuts` | `poteto/pstack` | Fast text + Mermaid catch-up (`ketchup-video` dropped) |
| `[O11]` | `blast-radius` | `core-shortcuts` | `poteto/pstack` | Enumerate callers + runnable safety proof |
| `[O12]` | `interrogate` | `core-shortcuts` | `poteto/pstack` | Adversarial cross-model review (reproduced findings only) |
| `[O13]` | `unslop` | `core-shortcuts` | `poteto/pstack` | Strip AI filler from prose, docs, and UI copy |
| `[O14]` | `impeccable` | `web` | `pbakaus/impeccable` | Web craft & audit; silent network auto-download stripped |
| `[O15]` | `break-ui` | `web` | `emilkowalski/skills` (`f2a50de0...`) | Realistic worst-case UI fixtures at 1440/390/320px |
| `[O16]` | `revyl-cli` | `mobile` | `revyl/revyl-cli` | Cloud iOS/Android device verification |
| `[O17]` | `expo-ui` | `mobile` | `expo/skills` | Native SwiftUI / Jetpack Compose `@expo/ui` controls |
