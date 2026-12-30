# On-Demand Reference: Interactive HTML Visuals & Charts

Read this file only when building interactive charts, comparison dashboards, timelines, or mechanism explainers (`::orca-visual` / `visual-explainer`).

## 1. Strict Real-App vs Explainer Boundary (Iron Red Line)
- **Use HTML visuals for**: Interactive data charts, multi-column comparison matrices, architecture/mechanism explainers, and interactive calculators.
- **NEVER use HTML visuals for**: Fake static mockups of an existing real product's UI (always iterate directly on the real application route on `127.0.0.1` in Orca Browser) or displaying plain screenshots/images (use native carousel).

## 2. Self-Contained Page Rules (`< 512 KB`)
- **Theme Tokens**: Use Orca CSS theme variables with clean fallbacks so light and dark modes stay crisp:
  - Surface & ink: `var(--background, #fff)`, `var(--foreground, #171717)`, `var(--muted, #f4f4f5)`, `var(--border, #e4e4e7)`.
  - Data series: `var(--chart-1)` through `var(--chart-5)`.
- **Layout Discipline**:
  - Never use `100vh` (causes iframe clipping/scrollbars).
  - Do not add outer page card borders or heavy padding on `html` or `body`.
  - Keep the page responsive from `390px` mobile width up to `1440px` desktop.
- **Asset Isolation**: Never mix local file image paths with external CDN scripts or fonts on the same HTML page; prefer inline SVG and self-contained vanilla JS/CSS.
- **No Media Embeds**: Do not embed audio or video tags inside an HTML visual card; link recordings as clickable file paths instead.

## 3. Delivery & Side-Tab Opening
- Save a fresh self-contained `.html` file (`< 512 KB`) and embed inline via `::orca-visual{file="name.html" title="Short title"}` when inside Orca chat.
- For standalone visual explainers, open directly in a right-side tab via `orca file open` or `orca browser tab create`.
