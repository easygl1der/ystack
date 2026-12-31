---
name: ystack-help
description: "Guides you through YStack setup, /ystack usage, picking the right skill or CLI command, fixing noisy runs, and recording habits. Type /ystack-help with a question."
disable-model-invocation: true
---

# YStack Help

Answer the user's question about YStack, hand them **one ready-to-send example prompt** in a code block, and link the exact file the answer came from. **Never start heavy coding or agent work on a help question** — let the user send the prompt when ready.

If the user actually asks to *do* work (e.g. "use YStack to fix this bug"), switch to `/ystack` / `orchestrate` and execute the task instead.

## 1. Check Live State First (Mention Only What Matters)

Before answering setup, troubleshooting, or workflow questions, inspect the real environment quietly and mention only what changes the answer:
- **Harness wiring:** check whether `~/.claude/skills/ystack`, `~/.gemini/skills/ystack`, `~/.codex/skills/ystack` exist (missing = needs `ystack sync` or symlink; new slash commands appear in a fresh chat).
- **Project contracts:** check whether the current repo has `.ystack.json`, `PRINCIPLES.md`, `GOALS.md`, `INSIGHTS.md` (missing = suggest `ystack init --dir .`).
- **Private habits:** check whether `~/.ystack/notes.jsonl` exists (missing = suggest `ystack note`).

## 2. Find Out What They Need

If the user named a specific situation ("how do I sharpen a prompt?", "why did review loop?", "how do I vet an OSS skill?"), jump straight to that section. If unclear, offer these 5 choices and answer only what they pick:
1. **Get set up** (install / sync / init a project)
2. **Start a task or sharpen a prompt** (`/ystack`, `/sharpen`, `/reframe`)
3. **Pick the right skill or CLI command**
4. **Fix a run that went wrong** (slow, noisy, looping, or slash command not showing)
5. **Make YStack your own** (personal habits, curating OSS skills, pruning)

## 3. Get Set Up

- **Sync skills & safety hooks on any machine:**
  ```bash
  git clone https://github.com/easygl1der/ystack.git && cd ystack
  node bin/ystack.mjs sync --profile full && node bin/ystack.mjs hooks
  ```
- **Initialize an existing or new repo (zero overwrites, auto-updates `.gitignore`):**
  ```bash
  ystack init --dir /path/to/repo
  ```
- **Verify everything is healthy:** `ystack doctor --strict && ystack prune --dir . --strict`
- Profiles: `elemental` (4 core skills, `821 B`), `visual` (+`visualize`), `knowledge` (+`visualize` + `ask-colleague`), `cli` (+12 shortcuts), `web` / `mobile` / `full`.

## 4. Pick the Right Skill or CLI Command

Normally you do **not** need to type skill names — the 4 elemental core skills (`orchestrate`, `design-principles`, `project-goals`, `empirical-research`) run automatically. Name a skill explicitly when you want a specific lens:

| You want to | Skill / Command | Example prompt to send |
|---|---|---|
| Run any task end-to-end with YStack rigor | `/ystack` or `orchestrate` | `/ystack <your raw idea or multi-topic task>` |
| Cover many sources or slices in parallel and get one report | `/swarm` | `Use swarm: 6 workers, one slice each, every finding needs a link and a date.` |
| Summarize recent shipped outcomes, active tracks, and items waiting on you | `/recap` | `/recap last 24h` or `总结最近做了什么` |
| Tighten a vague prompt into Goal / Out-of-Scope / Done Means before coding | `/sharpen` | `Use sharpen on this request before coding: ...` |
| Challenge the premise & get simpler industry framing | `/reframe` | `Use reframe — am I solving the wrong problem here?` |
| Trace how existing code runs & where logic belongs | `/how` | `Use how to trace how release approval checks work.` |
| Find why a decision or threshold exists in history | `/why` | `Use why to check why this limit is set to 2 rounds.` |
| Learn a complex diff or subsystem in 3 minutes | `/teach` | `Use teach to explain this module with a quick diagram.` |
| Try to break a diff with concrete counterexamples | `/interrogate` | `Use interrogate to stress-test this PR before merge.` |
| Prove a small diff will not break callers outside it | `/blast-radius` | `Run blast-radius on this change with real code proof.` |
| Turn prose rules into deterministic checks & delete bloat | `/no-prose` | `Run no-prose on our rules and cut redundant text.` |
| Pick the right visual, chart, image, or PPT workflow | `/visualize` | `Visualize this architecture / generate a clean diagram.` |
| Draft a 3-min colleague Q&A with zero duplicate questions | `/ask-colleague` | `Use ask-colleague to dedup history and draft questions for <person>.` |
| Score or compare 2 external OSS skills/tools | `ystack curate --compare <A> <B>` | `Curate and compare these two open-source skills.` |
| Record a cross-project personal habit (private `~/.ystack/`) | `ystack note --kind habit --text '...'` | `Save to my YStack habits: always lead with a 1-line verdict.` |
| Audit & auto-clean stale artifacts, retired insights, low-utility skills | `ystack prune --dir . --strict` (`--apply`) | `Run ystack prune on this repo and clean safe stale files.` |
| Benchmark whether a rule still beats baseline on a new model | `ystack eval` / `ystack eval compare <base> <cand>` | `Run a blinded baseline-vs-YStack eval on S1-S6.` |

**Close calls:**
- `/sharpen` tightens *how* you state the task and acceptance criteria; `/reframe` questions *whether* you are solving the right problem at all.
- `/how` traces current runtime behavior; `/why` digs up historical rationale; `/teach` explains either one clearly from mental model to examples.
- `/swarm` splits wide work across parallel workers; `/orchestrate` decides whether any worker is needed at all.
- `/interrogate` tries to break your diff adversarially; `/blast-radius` proves callers *outside* your diff stay safe.

## 5. Fix a Run That Went Wrong

| Symptom | Cause & Fix |
|---|---|
| `/ystack` or `/ystack-help` does not appear in `/` menu | Slash menus load at session start. Start a fresh chat (or reload session) after `ystack sync`. |
| Agent asks 3 rounds of vague clarifying questions | Start with `/sharpen` or ask for the 3-line intake (`Goal / Out of Scope / Done Means`) + `0: Baseline` + A/B/C options. |
| Agent loops 4+ review rounds on the same PR | Enforce `maxReworkRounds: 2` (`ystack handoff <slug>`) — stop looping, write 1 paragraph on root cause, split or restart clean. |
| Agent uses multi-turn LLM for deterministic work (dedup/sums/checks) | Invoke the FDE ladder: `L0 Code/SQL/Formulas -> L1 Single-Shot Extract -> L2 Agent Last`. |
| Rich Markdown Editor says read-only / cannot comment | Raw HTML tags (`<details>`, `<br>`, `<!--`) were emitted or file is outside a Git repo. Run `ystack doctor --strict` (pure Markdown check). |
| Too many skills or bloated context slowing turns | Run `ystack prune --dir . --strict` and switch to `--profile elemental` (`821 B` core) or `--profile knowledge`. |

## 6. Make YStack Your Own

- **Save personal habits (never enters public Git):** `ystack note --kind habit|preference|anti-pattern|friction --text '...'`
- **Track & prune low-value skills:** log overrides with `ystack log-event --skill <name> --outcome overridden`, then let `ystack prune` flag skills that hurt more than they help.
- **Auto-discover missing skills safely:** when no installed skill fits, run 2 independent OSS search scouts -> `ystack vet` + `ystack curate --compare` -> blind isolated A/B trial -> adopt, extract 1 pattern, or reject.
- **Quarterly model-upgrade renewal:** follow `templates/renewal-checklist.md` and `ystack eval compare` to delete rules that newer models no longer need.

## Reply Style

Lead with the direct answer in plain language. Give **at most one** copy-pasteable prompt or command block, link the exact source doc (`README.md`, `BLUEPRINT.md`, `PHILOSOPHY.md`), and keep it brief unless the user asks for the full map.
