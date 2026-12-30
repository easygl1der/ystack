# YStack v1.2.0

> **Philosophy:** [PHILOSOPHY.md](PHILOSOPHY.md) | **Architecture & Blueprint:** [BLUEPRINT.md](BLUEPRINT.md) | **4-Arm Benchmark:** [evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md) | **Dogfood Contracts:** [PRINCIPLES.md](PRINCIPLES.md) · [GOALS.md](GOALS.md) · [INSIGHTS.md](INSIGHTS.md)

**Elemental, Orca-native, multi-harness personal multi-agent operating system** (MIT, zero runtime dependencies, Node >= 22 ESM + stdlib Python).

Backed by a 4-arm blinded benchmark ([evals/BENCHMARK-RESULTS.md](evals/BENCHMARK-RESULTS.md)), YStack collapses 13 legacy core skills into **3 Elemental Core Skills** (`design-principles`, `project-goals`, `empirical-research` — **663 B total frontmatter**), winning `#1 (15.0/20)` while cutting uncached input tokens by **23%** and tool steps by **42%** vs the 13-skill stack.

## 30-Second Quickstart

```bash
# 1. Verify byte budgets, strict YAML, overlays, and pure-Markdown hygiene
node bin/ystack.mjs doctor --strict

# 2. Prove the eval harness can fail on unfixed fixtures (Able-to-Fail smoke)
node bin/ystack.mjs eval

# 3. Audit repo hygiene & prune stale artifacts (read-only by default; --apply cleans safely)
node bin/ystack.mjs prune --dir . --strict

# 4. Initialize living contracts in your project (never overwrites existing files)
node bin/ystack.mjs init --profile elemental --dir /path/to/your-project

# 5. Preview cross-harness skill projection & safety hook generation
node bin/ystack.mjs sync --profile elemental --dry-run
node bin/ystack.mjs hooks --dry-run
```

## Measured Profile Byte Budgets (`ystack doctor --strict`)

| Profile | Packs Included | Skills | Rendered Frontmatter | Budget Ceiling |
|---|---|---|---|---|
| **`elemental`** (flagship) | `core-elemental` | 3 | **663 B** | 2,000 B |
| **`visual`** (thin router) | `core-elemental`, `visual` | 4 | **873 B** | 2,500 B |
| **`cli`** | `core-elemental`, `core-shortcuts` | 15 | **2,510 B** | 6,000 B |
| **`web`** | `core-elemental`, `core-shortcuts`, `visual`, `web` | 18 | **3,049 B** | 8,000 B |
| **`mobile`** | `core-elemental`, `core-shortcuts`, `visual`, `mobile` | 18 | **3,030 B** | 8,000 B |
| **`full`** | `core-elemental`, `core-shortcuts`, `visual`, `web`, `mobile`, `formal` | 21 | **3,552 B** | 12,000 B |

## Architecture Overview

```mermaid
flowchart LR
  User["User Intent / Git Diff"] --> DP["design-principles (Decision & Comms Compass)"]
  User --> PG["project-goals (Poteto L1-L7 & Able-to-Fail)"]
  User --> ER["empirical-research (Verify, Numbers & Insights)"]
  DP --> CLI["bin/ystack.mjs (init / status / sync / hooks / doctor / vet / check / eval / prune)"]
  PG --> CLI
  ER --> CLI
  CLI --> Harnesses["Antigravity / Claude Code / Codex / Cursor"]
```

## CLI Commands (`bin/ystack.mjs`)

| Command | Purpose |
|---|---|
| `ystack init [--profile elemental\|visual\|cli\|web\|mobile\|full] [--dir <path>]` | Detect stack, write `.ystack.json`, scaffold missing `PRINCIPLES.md`, `GOALS.md`, `INSIGHTS.md`, `DESIGN.md` |
| `ystack status [--dir <path>] [--json]` | Read `.ystack/active/` + `git diff`, compute lane (`fast\|standard\|full` with unioned sensitive-path auto-escalation), and surface the quota-aware dual cross-family review pool (`codex`/`claude`, max 2 rework rounds, adversarial security harness `antigravity`) |
| `ystack sync [--profile elemental\|visual\|cli\|web\|mobile\|full] [--dry-run] [--targets ...] [--dest <dir>]` | Apply declarative overlays, materialize owned pack `references/*.md` (pruning stale refs), prune stale managed symlinks, project per-skill symlinks (never touches `~/.agents/skills/`) |
| `ystack hooks [--dry-run] [--dest <dir>]` | Emit & non-destructively merge Antigravity `~/.gemini/config/hooks.json` and Claude/Codex `hooks.json` wired to fail-closed `ystack-guard.mjs` |
| `ystack doctor [--dir <path>] [--strict]` | Verify 3 core skills `fm <= 260 B`, optional pack skills `fm <= 249 B` (`< 250 B`), 17 overlays `fm <= 300 B`, strict YAML, all 6 profile budgets (`elemental`, `visual`, `cli`, `web`, `mobile`, `full`), pure-Markdown zero raw HTML, zero secrets |
| `ystack vet <dir>` | Run 6-gate supply-chain check (license allowlist, block pipe-to-shell, multiline silent downloads, credential reads, prompt injection) |
| `ystack check [--dir <path>]` | Run bundled stdlib `tools/elemental.py` structural check on `PRINCIPLES.md`, `GOALS.md`, and `docs/research/` |
| `ystack eval [smoke \| setup <dir> \| score <dir> [--json]]` | Run Able-to-Fail smoke test, scaffold S1–S4 synthetic fixtures, or score 20 deterministic objective probes |
| `ystack prune [--dir <path>] [--apply] [--strict] [--json]` | Audit repo hygiene (report-only for orphan overlays/templates, verify drift, renewal overdue); `--apply` safely mutates ONLY retired/promoted `INSIGHTS.md` cards plus broken symlinks & 0-byte `.tmp`/`.bak` files inside `.ystack/` |

## License & Attribution

Released under the [MIT License](LICENSE) (Copyright 2026 Yihua).
See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for upstream attributions (`elemental-agent-skills`, `poteto/pstack`, `pbakaus/impeccable`, `emilkowalski/skills`).
