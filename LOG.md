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

## 2026-12-17

- Publishing fixed: owner gave the repo Write access to the GHCR package; run 50037263376 published `latest` and `train`; issue #1 closed.
- README cut to ~1,700 words and reordered (Why?, Quick start, Options, Examples, Reading the results, Training, Known errors, then reference); screenshot removed; recipes pinned to `2026-12-17-a397b91` (`vehicle-0.30.0` predates `--json`).
- Three review agents (README, project, examples). A suspected dataset-counterexample bug was not real (Vehicle names the folder `robust!3-assignments`); smoke test now checks it (65/70 checks).
- Examples: added Iris robustness (`runner/example/iris-robust.vcl`) and an ACAS Xu 60 s timeout run; dropped `mnist-scr`, `wind-records`, `wind-centred`.
- Results: verdict grid per dataset element, image counterexample beside its dataset entry (only when one dataset matches; no rebuilding, specs use `image - perturbation`).
- Removed router/nav/state, the Editor tab and Sans serif toggle. CI: issue on any failed build on main; keep-alive job for the schedule. Run 50076751637 passed and published.
- Decided: keep the query graph (owner declined 2026-12-16) and Networks ▾ versions (training walkthroughs use them). Removed from CLAUDE.md: the "give write access" wait.
