# LOG

## 2026-12-16

- Moved here from `ckessler2/ckessler2.github.io` (`vehicle_web_gui/`, 30 commits kept); earlier
  entries are in that repository's LOG.md.
- README rewritten as the landing page and user guide. Removed the site-only pages (Get started,
  About, docs layout, `docs.css`, `llms.txt`, the site.css sync test).
- Router: one tab (Editor) plus "About ↗" to the README; ⓘ links go to README sections.
- Image label and CITATION.cff point here; workflow paths updated. STATE.md moved here.
- Trim (owner): `site.css`, `style.css` and `css/vehicle.css` merged into one `style.css`, dropping
  rules the app never uses (about 260 lines; screenshots before and after identical at 1280/375,
  light/dark); italic font removed; `easynnv-runner` publishing, the `easynnv-verify` alias and the
  old-label prune command removed; screenshot 276 → 103 KB. Train hint no longer names Get started.
- Links (owner): colinkessler.space → https://ckessler2.github.io/ (footer Homepage, README, smoke test's foreign origin, notes).
- CI: first build passed every test but could not publish (write_package: owner to grant access);
  the next two failed pulling python:3.11-slim from Docker Hub (429 rate limit). Base image now from
  AWS's public copy in CI (`ARG BASE`; local builds unchanged).
- Automation (owner): `vehicle-web-gui-verify --json` summary; smoke test checks it (64/69 checks);
  README recipes (Python, IDX, one container, GitHub Actions), tested with a stand-in vehicle.
