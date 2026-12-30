# On-Demand Reference: Concrete Harness & Host Bindings

Read this file only when mapping the abstract `visualize` router rows to concrete tools available in your active harness (e.g., Orca, Antigravity, Claude Code, Codex, Cursor).

## Concrete Bindings
- **Image Carousel (Row 1)**: Emit a ```` ```carousel ```` block (or run `orca-chat-gallery` when installed) so clicking opens full-panel pan-and-zoom.
- **Diagrams (Row 2)**: Use native ```` ```mermaid ```` blocks inside Orca/Markdown chat; render via Pele PNG (`quick-diagram`) when delivering to Slack or Telegram where native Mermaid is unavailable.
- **Raster Generation & Eyes-On QA (Row 3)**: Invoke the `image-generator` subagent (Nano Banana) and inspect every output file with `read_file` (Antigravity) or `Read` (Claude Code / Codex) before presenting.
- **Interactive HTML Explainers (Row 4)**: Embed inline via `::orca-visual{file="name.html" title="Short title"}` or open standalone files in a right-side tab via `orca file open` / `orca browser tab create`.
- **Collaborative Cloud Docs (Row 5)**: Publish via `open-artifacts-cloud` and verify live read + outline before sharing the hosted URL.
- **Video & Motion (Row 6)**: Use external tools such as `human-recording`, `hyperframes`, or an independently installed narrated video skill, linking the output file path directly.
- **Slide Decks & Consulting Reports (Row 7)**: Check locally installed specialist deck/report skills first (e.g., 3-direction visual prototyping before full slide build) before falling back to a plain 1-claim-per-slide Markdown/HTML deck.
