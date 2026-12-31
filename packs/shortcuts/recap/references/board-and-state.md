# On-Demand Reference: Recap Watermark & Optional Interactive Board

Read only when running `/recap board` (`/recap 看板`) or managing incremental recap state.

## 1. Watermark State (`$YSTACK_HOME/recap-state.json`)
- Managed via `ystack recap-mark [--scope <name>] [--set] [--json]` (default scope: `default`).
- Stores only `{ "scopes": { "<name>": { "lastRecapAt": "<ISO-8601>" } } }` — zero PII, outside Git.
- If the user passes an explicit window (`3d`, `this week`, `since yesterday`), honor it without losing the watermark.

## 2. Optional Interactive Board (`/recap board` / `/recap 看板`)
- Follow `visualize` HTML rules (`< 512 KB`, host CSS theme tokens `var(--background)` / `var(--foreground)`, no `100vh`, no outer body padding, no fake product UI mockups).
- Include 3 scannable sections only:
  1. Top KPI strip: `Shipped (Delta)` / `Active Tracks` / `Waiting on You [D]` / `Ready Handoffs [H]`.
  2. Workstream swimlanes (clickable filter pills by track/status; collapse idle >7d items by default).
  3. Compact Mermaid dependency diagram (`<= 6` boxes) ONLY if cross-PR blockers exist.
- Always still print the plain-Markdown `[D1..Dn]` and `[H1..Hn]` queues in chat beneath the board so the user can reply in 1 line from desktop or mobile.
