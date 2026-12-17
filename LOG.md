# LOG

## 2026-12-16

- Moved here from `ckessler2/ckessler2.github.io` (`vehicle_web_gui/`, 30 commits kept; earlier history in its LOG.md). README rewritten as landing page and guide; site-only pages removed; app tab "About ↗" links to it.
- Trimmed: three stylesheets merged into `style.css` (unused rules dropped; screenshots identical before/after), italic font and old `easynnv` names removed, screenshot 276 → 103 KB.
- Links now go to https://ckessler2.github.io/ (colinkessler.space not used for now).
- CI: Docker Hub refused base-image pulls (429), so CI pulls from AWS's copy (`ARG BASE`); publishing still fails until the owner grants package access.
- Added `vehicle-web-gui-verify --json` and README recipes (Python, IDX, one container, GitHub Actions); smoke test checks it (CI passed).
- Removed from CLAUDE.md: the old-names and site.css-sync notes. Handover notes added to CLAUDE.md for the next session.
