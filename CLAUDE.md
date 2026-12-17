# CLAUDE.md

## About

vehicle_web_gui is a web frontend for [Vehicle](https://github.com/vehicle-lang/vehicle) and
Marabou, run as one Docker image (`ghcr.io/ckessler2/vehicle-web-gui`, rebuilt daily by
`.github/workflows/runner-image.yml`). The container serves the page and runs Vehicle and Marabou,
like JupyterLab. `README.md` is the landing page and user guide; the site shows it at
`readme.html?repo=vehicle_web_gui`. `STATE.md` has the security model, CI, hard-won facts and the
backlog.

**History:** formerly "Verify", then easyNNV; lived in `vehicle_web_gui/` of
`ckessler2/ckessler2.github.io` until 2026-12-16 (its 30 commits were moved here with
`git subtree split`). Older decisions are in that repository's LOG.md.

**People:** Colin Kessler (owner). Claude sessions work on branches named `claude/…`.

**Owner's preferences** (don't re-open these):

- **A thin wrapper:** as little code as possible.
- **Always the newest tools:** Vehicle, Marabou and the image are unpinned and rebuilt daily.
  Reproducibility comes from revision tags (`vehicle-X.Y.Z`) and run records.
- **Minimal UI with details on demand:** ⓘ popovers and disclosures; short, plain text.
- **Names:** image `vehicle-web-gui`, CLI `vehicle-web-gui-verify`. Internal route key stays
  `verify`. The old names (image `easynnv-runner`, CLI `easynnv-verify`) were dropped 2026-12-16
  (owner); the last `easynnv-runner` image stays on GHCR but gets no updates.
- **Later, only when asked:** a GPU training image, and VNNLIB verifiers.
- **The app lives and dies with its tab:** beacon on close, heartbeat every 5 s, 120 s idle stop,
  Stop button.
- **Accepted, documented security limits:** no cooldown on new releases; outbound network allowed
  from the container.
- **Licence:** MIT, chosen by Claude; confirm with the owner if it comes up.
- **Honest status:** every claim in the README must hold without maintenance. The owner removed
  the README's "Not actively maintained" notice (2026-12-16); don't add it back.

**Conventions:**

- **Git:** finished, tested work goes to `main`. Keep model names out of commits and code; end
  commits with the attribution trailer from the session's instructions. The owner edits the README
  on GitHub directly: fetch before starting, and merge (never force-push) if a push is rejected.
- **README is public twice:** on GitHub and on ckessler2.github.io (`readme.html?repo=vehicle_web_gui`
  fetches it live, so edits show there at once). Check both render (tables, code blocks, #links).
  The app links to two of its headings, "Reading the results" (`src/pages/vehicle-page.js`) and
  "Training" (`src/vehicle/train.js`): rename those and update the links.
- **Look:** one stylesheet, `style.css`: its first part came from ckessler2.github.io's `site.css`
  (Inter upright only, colour tokens, header, tabs), then the app's rules (merged 2026-12-16,
  unused rules removed). No longer synced with the site.
- **Before reporting:** `npm test`, the smoke test, and a browser check at 1280 px and 375 px. If
  Docker can't run in the sandbox, say so; CI runs the smoke and tutorial tests on every push to
  `main` (`gh api repos/ckessler2/vehicle_web_gui/actions/runs` for results). Outside the app the
  page shows only a note; to see the editor, serve the folder and add `data-app="1"` to `<html>`
  (e.g. a Playwright route).
- **Commands:**
  - `npm test` (18 tests, no dependencies).
  - `docker build --platform linux/amd64 --target marabou -f runner/Dockerfile -t
    vehicle-web-gui:test .`, then `python3 runner/smoke_test.py vehicle-web-gui:test` (64 checks;
    69 on `--target train`), `node runner/check_parser.mjs <events file>`
    (`VEHICLE_WEB_GUI_SMOKE_OUTPUT`), and `node runner/tutorial_test.mjs vehicle-web-gui:test`
    (every example, about 7 min, port 8765; `--training` for the training rounds).
  - **Releasing a version:** the version and date live in `CITATION.cff`.
- **Cloud sandbox notes:** start Docker with `(dockerd > /tmp/dockerd.log 2>&1 &)`; pip inside
  `docker build` needs the proxy CA (re-tag a local `python:3.11-slim` with it added; never change
  the real Dockerfile for this); Playwright is preinstalled. Vehicle sources for reference: clone
  vehicle-lang/vehicle. The training image needs download.pytorch.org and download-r2.pytorch.org.

## Current state

- Moved to its own repository (2026-12-16, owner). The README replaced the site's Get started and
  About pages; the app has one tab, Editor, and "About ↗" links to the README. Code and
  config without `.md` files: 7,950 → 6,724 lines.
- Trimmed (2026-12-16, owner): three stylesheets merged into `style.css`, italic font and old
  `easynnv` names dropped, screenshot reduced to 256 colours (276 → 103 KB).
- Image label `org.opencontainers.image.source` is now this repository; the remove command prunes
  by that label only (the README gives `docker rmi` for images from before the move).
- Automation (2026-12-16, owner): scripts use the command-line mode, not a GUI session (that
  stays tied to its tab). `vehicle-web-gui-verify --json` prints a summary (verdict per property:
  holds/fails/timeout/unknown, counterexample folder with `--cache`); README "Scripts and CI" has
  Python, IDX-reading, one-container and GitHub Actions recipes. Exit codes unchanged.
- CI pulls the base image from `public.ecr.aws/docker/library/python:3.11-slim` (Dockerfile
  `ARG BASE`): Docker Hub refused anonymous pulls from GitHub's runners (429), 2026-12-16.
- Tested with Vehicle 0.30.0, Marabou 2.0.0, PyTorch 2.15.0 (2026-12-04).
- **Last CI run (2026-12-16, run 49901161500):** build, smoke test (incl. `--json`), parser check
  and every tutorial example passed; publishing failed (`permission_denied: write_package`), so the
  training-image steps were skipped and haven't run since the move.
- **Waiting on the owner:** give this repository write access to the GHCR package
  `vehicle-web-gui` (package settings, Manage Actions access), then re-run the workflow; until
  then the daily build can't publish and users keep the last image built from the old repository.
  Also: macOS (Apple Silicon) testing; contacting the Vehicle team.
- **Offered, owner said not now (2026-12-16):** moving CLAUDE.md, LOG.md and STATE.md to a private
  repository and rewriting history to drop them; cutting training (~600 lines, 2 GB image), the
  query graph and pictures (~180 lines) or the font; a separate exit code for timeouts. Advised
  against: a scriptable API for GUI sessions (scripts use the command-line mode instead).
- Key files: `runner/server.py`, `runner/vehicle-web-gui-verify`, `runner/Dockerfile`,
  `runner/smoke_test.py`, `runner/tutorial_test.mjs`, `src/vehicle/command.js`,
  `src/pages/vehicle-page.js`, `STATE.md`.
