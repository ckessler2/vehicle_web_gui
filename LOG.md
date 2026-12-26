# LOG

## 2026-12-16

- Moved here from `ckessler2/ckessler2.github.io` (`vehicle_web_gui/`, 30 commits kept; earlier history in its LOG.md). README rewritten as landing page and guide; site-only pages removed; the app's "About ↗" tab links to it.
- Trimmed: three stylesheets merged into `style.css` (unused rules dropped; screenshots identical before/after), italic font and old `easynnv` names removed, screenshot 276 → 103 KB.
- Links now go to https://ckessler2.github.io/ (colinkessler.space not used for now).
- CI: Docker Hub refused base-image pulls (429), so CI pulls from AWS's copy (`ARG BASE`); publishing still fails until the owner grants package access.
- Added `vehicle-web-gui-verify --json` and README recipes (Python, IDX, one container, GitHub Actions); smoke test checks it (CI passed).
- Removed from CLAUDE.md: the notes on the old names and on syncing `site.css` with the site.

## 2026-12-17

- Publishing fixed: owner gave the repo Write access to the GHCR package; run 50037263376 published `latest` and `train`; issue #1 closed.
- README cut to ~1,700 words and reordered (Why?, Quick start, Options, Examples, Reading the results, Training, Known errors, then reference); screenshot removed; recipes pinned to `2026-12-17-a397b91` (`vehicle-0.30.0` predates `--json`).
- Three review agents (README, project, examples). A suspected dataset-counterexample bug was not real (Vehicle names the folder `robust!3-assignments`); smoke test now checks it (65/70 checks).
- Examples: added Iris robustness (`runner/example/iris-robust.vcl`) and an ACAS Xu 60 s timeout run; dropped `mnist-scr`, `wind-records`, `wind-centred`.
- Results: verdict grid per dataset element, image counterexample beside its dataset entry (only when one dataset matches; no rebuilding, specs use `image - perturbation`).
- Removed router/nav/state, the Editor tab and Sans serif toggle. CI: issue on any failed build on main; keep-alive job for the schedule. Run 50076751637 passed and published.
- Decided: keep the query graph (owner declined 2026-12-16) and Networks ▾ versions (training walkthroughs use them). Removed from CLAUDE.md: the "give write access" wait.
- 2026-12-18: browser opens by default (Quick start: one command per system; Linux tested); tiny example left Open; Open twice as wide; opening clears old results; logo replaced by the README's title and subtitle, footer shortened; command-line mode removed (plain Vehicle in Docker does the same; smoke 60/65). Owner will offer the packaging, not the UI, to the official editor.

## 2026-12-21

- README checked as the Vehicle team would see it: added why it exists (Marabou's pip package is x86 Linux and Intel Mac, Python ≤ 3.11), a link to the official vehicle-specification-editor, the owner's screenshot (`docs/screenshot.png`) and a note that the start command's flags lock the container down; cut the pre-move `docker rmi` line. `docs/**` skips the image build.
- 2026-12-22: owner emailed Matthew Daggitt (Vehicle) offering the packaging, examples and daily tests; he replied positively ("join forces"); his GUI work is mostly compiler diagnostics.

## 2026-12-26

- The daily build failed (issue #3): not Vehicle (still 0.30.0) but GitHub's raw server answering 503 "Backend.max_conn reached" to the tutorial test. `fetchOk` (`src/vehicle/examples.js`) now retries busy answers (429, 5xx, network errors) after 2, 5 and 10 s; the page gets the same retries. Smoke test, all tutorial examples and a browser check passed; CI run 51951021338 passed and published; issue #3 closed.
