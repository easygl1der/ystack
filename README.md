# YStack

> **Living Design & Skill Master:** [BLUEPRINT.md](BLUEPRINT.md) (`[S1]`–`[S13]` core skills & `[O1]`–`[O17]` overlays) | **Architecture Spec:** [ARCHITECTURE.md](ARCHITECTURE.md)

**Orca-native, multi-harness personal multi-agent operating system** (MIT, zero runtime dependencies, Node >= 22 ESM + stdlib Python).

YStack unifies **Product Discovery & Taste**, **Anti-Reinvention Research**, **3-Lane Multi-Agent Execution & Cross-Model Verification**, and **Self-Recursive Gate Evolution** into one lightweight skill stack usable across **Antigravity (Gemini)**, **Claude Code**, **Codex**, and **Cursor** — inside Orca or standalone in any local Git repo.

## 30-Second Quickstart

```bash
# 1. Verify the stack & byte budgets
node bin/ystack.mjs doctor --strict

# 2. Initialize living contracts in your project (never overwrites existing files)
node bin/ystack.mjs init --profile web --dir /path/to/your-project

# 3. Preview cross-harness skill projection & hook generation
node bin/ystack.mjs sync --profile web --dry-run
node bin/ystack.mjs hooks --dry-run

# 4. Inspect active lane & next step (<= 10-line router)
node bin/ystack.mjs status --dir /path/to/your-project
```

## Architecture Overview

```mermaid
flowchart LR
  User["User Intent / Git Diff"] --> Router["y-help / y-lane (Fast / Standard / Full)"]
  Router --> Discover["y-discover + y-research"]
  Router --> Taste["y-taste + y-options (Parallel Variants)"]
  Router --> Exec["y-swarm + y-orca (Worktrees & Browser)"]
  Exec --> Verify["y-verify-factory (Poteto L1-L6 + Cross-Model)"]
  Verify --> Gate["y-gate (Shift-Left L7 -> L1-L6)"]
  Gate --> Router
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full v1.0 specification.

## CLI Commands (`bin/ystack.mjs`)

| Command | Purpose |
|---|---|
| `ystack init [--profile cli\|web\|mobile] [--dir <path>]` | Detect stack, write `.ystack.json`, scaffold missing `PRINCIPLES.md`, `GOALS.md`, `DESIGN.md` |
| `ystack status [--dir <path>] [--json]` | Read `.ystack/active/` + `git diff`, compute lane (`fast\|standard\|full` with sensitive-path auto-escalation), print <=10-line router |
| `ystack sync [--profile cli\|web\|mobile] [--dry-run] [--targets ...] [--dest <dir>]` | Apply declarative overlays, render skills, project per-skill symlinks (never touches `~/.agents/skills/`) |
| `ystack hooks [--dry-run] [--dest <dir>]` | Emit native Antigravity named-object `hooks.json` and Claude/Codex flat `{ "hooks": ... }` from one canonical safety IR |
| `ystack doctor [--dir <path>] [--strict]` | Verify core `fm <= 260 B`, rendered `fm <= 300 B`, zero duplicates, zero broken symlinks, `ketchup-video` dropped, zero secret leaks |
| `ystack vet <dir>` | Run 6-gate supply-chain check (license allowlist, block pipe-to-shell scripts, silent binary downloads, credential reads, prompt injection) |
| `ystack check [--dir <path>]` | Run bundled stdlib `tools/elemental.py` structural check on `PRINCIPLES.md`, `GOALS.md`, and `docs/research/` |

## Orca-Native + Non-Orca Fallback

- **Inside Orca**: Projects per-skill symlinks into `~/.gemini/skills`, `~/.claude/skills`, `~/.codex/skills`, and `~/.cursor/skills` without touching Orca's built-in `~/.agents/skills/`. Supports Orca Browser `127.0.0.1` zero-leak previews, Annotate 1–2s hot-sync, Warm Workers, and Emulator/Computer Use fallbacks (`y-orca`).
- **Outside Orca**: All CLI commands (`init`, `status`, `sync`, `hooks`, `doctor`, `vet`, `check`) run cleanly with standard Node >= 22 and Python 3 stdlib, falling back to local Git worktrees and Playwright/headless checks.

## License & Attribution

Released under the [MIT License](LICENSE) (Copyright 2026 Yihua).
See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for upstream attributions (`elemental-agent-skills`, `poteto/pstack`, `pbakaus/impeccable`, `emilkowalski/skills`).
