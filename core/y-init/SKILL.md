---
name: y-init
description: Bootstrap YStack in any repository. Detect stack, write .ystack.json, scaffold PRINCIPLES/GOALS/DESIGN templates without overwriting, and project skills.
---

# y-init — Project Bootstrapper

Initialize YStack in a repository without clobbering existing project docs.

## Steps
1. **Detect stack** from repo markers (`package.json`, `app.json`/`expo`, `pyproject.toml`, `Cargo.toml`, `go.mod`) -> choose profile `cli`, `web`, or `mobile`.
2. **Scaffold living contracts** via `ystack init --profile <profile> --dir <repo>`:
   - Creates `.ystack.json` if missing.
   - Copies missing `PRINCIPLES.md`, `GOALS.md`, and (for `web`/`mobile`) `DESIGN.md` from `templates/`. Never overwrites existing files.
   - Ensures `.ystack/owner-lexicon.md` is listed in `.gitignore` if the owner uses a local typo/ASR lexicon.
3. **Project skills across harnesses** via `ystack sync --profile <profile>`:
   - Materializes rendered skills into real directories and symlinks per-skill into `~/.gemini/skills`, `~/.claude/skills`, `~/.codex/skills`, and `~/.cursor/skills`.
   - Never touches `~/.agents/skills/`.
4. **Verify health** by running `ystack doctor --strict` and `ystack check`.
