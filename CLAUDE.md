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
- **Names:** image `vehicle-web-gui`. Internal route key stays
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
  commits with the attribution trailer from the session's instructions.
- **Look:** one stylesheet, `style.css`: its first part came from ckessler2.github.io's `site.css`
  (Inter upright only, colour tokens, header, tabs), then the app's rules (merged 2026-12-16,
  unused rules removed). No longer synced with the site.
- **Before reporting:** `npm test`, the smoke test, and a browser check at 1280 px and 375 px.
- **Commands:**
  - `npm test` (18 tests, no dependencies).
  - `docker build --platform linux/amd64 --target marabou -f runner/Dockerfile -t
    vehicle-web-gui:test .`, then `python3 runner/smoke_test.py vehicle-web-gui:test` (60 checks;
    65 on `--target train`), `node runner/check_parser.mjs <events file>`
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
  `easynnv` names dropped.
- README shortened and reordered (2026-12-17, owner): intro, Why?, Quick start, Options,
  Examples, Reading the results, Training, then the reference sections; Features section and
  troubleshooting is now "Known errors".
- README intro (2026-12-21, owner): why it exists (Marabou's pip platforms), a link to the official
  editor, and a screenshot (`docs/screenshot.png`; `docs/**` doesn't trigger the image build).
- Review round (2026-12-17, owner asked "do them all"):
  - Examples: added Iris robustness on the test set (spec in `runner/example/iris-robust.vcl`)
    and an ACAS Xu timeout example; dropped `mnist-scr`, `wind-records`, `wind-centred` (same
    verdicts as their neighbours). The tutorial test accepts `expect.timeout`.
  - Results: dataset properties show a grid of verdict cells (solid/striped/hollow, not colour
    alone); an image counterexample shows beside its dataset entry when exactly one dataset
    matches by shape (`comparison` in `src/vehicle/renderers.js`). Nothing is rebuilt: the
    tutorial specs use `image - perturbation`, and the page can't know the sign.
  - Removed the router, nav and state modules and the Sans serif toggle; `bootstrap.js` builds
    the header. CI re-enables its schedule each run and opens an issue on any failed build.
  - Not done, on purpose: removing the query graph (owner declined 2026-12-16) and replacing
    Networks ▾ versions with Undo (the training walkthroughs rely on choosing the original).
- The start command opens the browser by default (2026-12-18, owner): the README's Quick start
  has one command per system (`buildCommand`'s `open`, now true by default; the stopped-app hint
  picks the system from the browser). Tested on Linux only.
- 2026-12-18 (owner): the tiny ReLU example left Open (the training examples still use its
  network), so the page starts on ACAS Xu property 3, fetched from GitHub; the Open menu is twice
  as wide; opening anything clears the last run's results (unless a run is going).
- 2026-12-18 (owner): no logo (`logo.png` deleted); the header shows the README's title and
  subtitle; the footer is "By Colin Kessler · Homepage · Source".
- Image label `org.opencontainers.image.source` is now this repository; the remove command prunes
  by that label only (the `docker rmi` line for pre-move images was cut 2026-12-21).
- Command-line mode removed (2026-12-18, owner): `vehicle-web-gui-verify`, README "Scripts and
  CI" and the run record's repeat command are gone; the image refuses a command. Reason: for the
  command line alone, plain Vehicle and Marabou in Docker do the same.
- The official Vehicle specification editor (PyQt6, Matthew Daggitt) was redesigned 2026-12-08…15
  and overlaps this UI; it is unreleased (needs Vehicle's dev branch) and needs Marabou installed.
  The owner offered Matthew the Docker/Marabou packaging, examples and daily tests (2026-12-21);
  he replied positively (2026-12-22: "join forces"); his GUI work is mostly in making the compiler
  produce readable diagnostics, so the GUI itself should be thin. Next step waits on the owner.
- CI pulls the base image from `public.ecr.aws/docker/library/python:3.11-slim` (Dockerfile
  `ARG BASE`): Docker Hub refused anonymous pulls from GitHub's runners (429), 2026-12-16.
- Tested with Vehicle 0.30.0, Marabou 2.0.0, PyTorch 2.15.0 (2026-12-04).
- Publishing works from this repository (2026-12-17): it has Write access to the GHCR package
  `vehicle-web-gui`; run 50037263376 published `latest` and `train`.
- **Waiting on the owner:** macOS (Apple Silicon) testing; agreeing with Matthew how to join forces.
- Key files: `runner/server.py`, `runner/Dockerfile`,
  `runner/smoke_test.py`, `runner/tutorial_test.mjs`, `src/vehicle/command.js`,
  `src/pages/vehicle-page.js`, `STATE.md`.
