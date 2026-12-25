# Fontra Spacing Lab

Compact, horizontal-scroll-only workspace for typeface spacing analysis, Unicode language coverage checks, specimen previews, and heuristic kerning assistance with `.fea` export.

## Files
- `plugin.json` — Plugin manifest
- `init.js` — Sidebar UI, horizontal tabs/panels, Light/Dark/System theme system
- `core.js` — Defensive Fontra adapter, metrics analyzer, heuristic kerning, `.fea` export
- `languages.js` — Unicode character presets and coverage evaluator
- `icon.svg` — Sidebar icon
- `VERSION` — Version string
- `LICENSE` — MIT License

## Package as ZIP
Run from the folder containing these files:
```bash
zip -r fontra-spacing-lab.zip fontra-spacing-lab/