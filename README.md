# YStack v2.4.0

> **Philosophy:** [PHILOSOPHY.md](PHILOSOPHY.md) | **Architecture & Blueprint:** [BLUEPRINT.md](BLUEPRINT.md) | **4-Arm Benchmark:** [evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md) | **Dogfood Contracts:** [PRINCIPLES.md](PRINCIPLES.md) · [GOALS.md](GOALS.md) · [INSIGHTS.md](INSIGHTS.md)

**Elemental, multi-harness personal multi-agent operating system** (MIT, zero runtime dependencies, Node >= 22 ESM + stdlib Python).

Backed by a 4-arm blinded benchmark ([evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)), YStack ships **4 Elemental Core Skills** (`design-principles`, `project-goals`, `empirical-research`, `orchestrate` — **821 B total frontmatter**), 14 self-contained optional pack skills (`packs/shortcuts/` incl. `/ystack`, `/ystack-help`, `/recap`, `/swarm` + `packs/visual/visualize` + `packs/colleague-qa/ask-colleague`), and strictly verified commit-pinned upstream overlays fetched via `ystack fetch` (**0 hollow stubs**).

## 30-Second Quickstart

```bash
# 1. Verify byte budgets, strict YAML, dead-ref checks, and pure-Markdown hygiene
node bin/ystack.mjs doctor --strict

# 2. Prove the eval harness can fail on unfixed fixtures (Able-to-Fail smoke)
node bin/ystack.mjs eval

# 3. Preview pinned upstream fetch & repo hygiene audit
node bin/ystack.mjs fetch --dry-run
node bin/ystack.mjs prune --dir . --strict

# 4. Initialize living contracts in your project (never overwrites existing files)
node bin/ystack.mjs init --profile elemental --dir /path/to/your-project

# 5. Preview cross-harness skill projection & safety hook generation
node bin/ystack.mjs sync --profile elemental --dry-run
node bin/ystack.mjs hooks --dry-run
```

## Measured Profile Byte Budgets (`ystack doctor --strict`)

| Profile | Packs Included | Skills | Rendered Frontmatter | Budget Ceiling | Unfetched Overlays |
|---|---|---|---|---|---|
| **`elemental`** (flagship) | `core-elemental` | 4 | **821 B** | 1,000 B | 0 |
| **`visual`** (thin router) | `core-elemental`, `visual` | 5 | **1,033 B** | 2,500 B | 0 |
| **`knowledge`** (docs/decks/Q&A) | `core-elemental`, `visual`, `colleague-qa` | 6 | **1,245 B** | 2,500 B | 0 |
| **`cli`** | `core-elemental`, `shortcuts` | 16 | **3,003 B** | 4,000 B | 0 |
| **`mobile`** | `core-elemental`, `shortcuts`, `visual` | 17 | **3,215 B** | 5,000 B | 0 |
| **`web`** | `core-elemental`, `shortcuts`, `visual`, `colleague-qa`, `web` | 19 | **3,591 B** | 5,000 B | 1 (`break-ui`, pinned) |
| **`full`** | `core-elemental`, `shortcuts`, `visual`, `colleague-qa`, `web` | 19 | **3,591 B** | 6,000 B | 1 (`break-ui`, pinned) |

## Architecture Overview

```mermaid
flowchart LR
  User["User Intent / Git Diff"] --> DP["design-principles (Decision & Comms Compass)"]
  User --> PG["project-goals (Tests First & Poteto L1-L7)"]
  User --> ER["empirical-research (Verify, Numbers & Insights)"]
  User --> OR["orchestrate (L0->L1->L2 & 6-Stage Loop)"]
  DP --> CLI["bin/ystack.mjs (init / status / task / handoff / curate / fetch / sync / hooks / doctor / vet / check / eval / prune)"]
  PG --> CLI
  ER --> CLI
  OR --> CLI
  CLI --> Harnesses["Antigravity / Claude Code / Codex / Cursor"]
```

## CLI Commands (`bin/ystack.mjs`)

| Command | Purpose |
|---|---|
| `ystack init [--profile elemental\|visual\|knowledge\|cli\|web\|mobile\|full] [--dir <path>]` | Detect stack (`knowledge` for docs/decks), write `.ystack.json` (`initializedAt`), scaffold missing contracts, and non-destructively update `.gitignore` |
| `ystack status [--dir <path>] [--json]` | Read `.ystack/active/` + `git diff`, compute lane, surface compact personal habits (`<= 200 B`) and dual cross-family review pool |
| `ystack task <start\|update\|done> <slug> [--lane ...] [--done ...] [--phase ...]` | Track pre-edit task state and acceptance criteria in `.ystack/active/<slug>/state.json` |
| `ystack handoff <slug> [--dir <path>] [--json]` | Emit `< 3 KB` sanitized review handoff packet and fail-closed above `review.maxReworkRounds` (default `2`) |
| `ystack note --kind habit\|preference\|anti-pattern\|friction\|lexicon --text '<text>'` | Record private cross-project habit/lexicon note in `$YSTACK_HOME/notes.jsonl` (outside git) |
| `ystack log-event --skill <name> --outcome used\|overridden\|friction` | Record zero-PII skill utility telemetry in `$YSTACK_HOME/events.jsonl` (audited by `ystack prune`) |
| `ystack recap-mark [--scope <name>] [--set] [--at <ISO>] [--json]` | Read or update incremental `/recap` delta watermark in `$YSTACK_HOME/recap-state.json` (zero PII, outside Git) |
| `ystack curate [--compare] <candA> [<candB>] [--json]` | 4-axis deterministic curation filter (`adopt` / `extract-pattern` / `reject`) and side-by-side A/B candidate pre-filter |
| `ystack fetch [--dry-run] [--skill <name>] [--local-fixture <dir>]` | Fail-closed fetch + 6-gate supply-chain vet for verified 40-hex commit-pinned upstreams in `ystack.lock.json` |
| `ystack sync [--profile elemental\|visual\|knowledge\|cli\|web\|mobile\|full] [--dry-run] [--targets ...] [--dest <dir>]` | Apply overlays, materialize owned `references/*.md` (pruning stale refs), prune stale managed symlinks, project per-skill symlinks (never touches `~/.agents/skills/`) |
| `ystack hooks [--dry-run] [--dest <dir>]` | Emit & non-destructively merge Antigravity `~/.gemini/config/hooks.json` and Claude/Codex `hooks.json` wired to fail-closed `ystack-guard.mjs` |
| `ystack doctor [--dir <path>] [--strict]` | Verify 4 core skills `fm <= 260 B`, 14 optional pack skills `fm <= 249 B`, 1 verified overlay `fm <= 300 B`, strict YAML, all 7 profile budgets, dead legacy ref bans, pure-Markdown zero raw HTML, zero secrets |
| `ystack vet <dir \| file --outbound [--dir <path>] [--json]>` | Run 6-gate supply-chain vet on a directory OR 4-gate outbound colleague boundary check (`forbidden-term`, `internal-jargon`, `raw-html`, `silence-approval`) on a single file |
| `ystack check [--dir <path>]` | Run bundled stdlib `tools/elemental.py` structural check on `PRINCIPLES.md`, `GOALS.md`, and `docs/research/` |
| `ystack eval [smoke \| setup <dir> \| score <dir> \| compare <base> <cand> [--json]]` | Run Tri-State Able-to-Fail smoke test, scaffold S1–S6 synthetic fixtures, score 26 deterministic probes, or compare baseline vs candidate deltas |
| `ystack prune [--dir <path>] [--apply] [--strict] [--json]` | Audit repo hygiene (report-only for orphan overlays/pack-skills/templates, verify drift, renewal overdue); `--apply` safely mutates ONLY retired/promoted `INSIGHTS.md` cards plus broken symlinks & 0-byte `.tmp`/`.bak` files inside `.ystack/` |

## License & Attribution

Released under the [MIT License](LICENSE) (Copyright 2026 Yihua).
See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for upstream attributions (`elemental-agent-skills`, `poteto/pstack`, `emilkowalski/skills`).
