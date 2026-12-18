# LOG

## 2026-12-16

- Moved here from `ckessler2/ckessler2.github.io` (`vehicle_web_gui/`, 30 commits kept; earlier history in its LOG.md). README rewritten as landing page and guide; site-only pages removed; the app's "About ↗" tab links to it.
- Trimmed: three stylesheets merged into `style.css` (unused rules dropped; screenshots identical before/after), italic font and old `easynnv` names removed, screenshot 276 → 103 KB.
- Links now go to https://ckessler2.github.io/ (colinkessler.space not used for now).
- CI: Docker Hub refused base-image pulls (429), so CI pulls from AWS's copy (`ARG BASE`); publishing still fails until the owner grants package access.
- Added `vehicle-web-gui-verify --json` and README recipes (Python, IDX, one container, GitHub Actions); smoke test checks it (CI passed).
- Removed from CLAUDE.md: the notes on the old names and on syncing `site.css` with the site.
- 2026-12-18: browser opens by default (Quick start: one command per system; Linux tested); tiny example left Open; Open twice as wide; opening clears old results.
