# vehicle_web_gui

A Dockerised web interface for [Vehicle](https://vehicle-lang.github.io/tutorial/) and
[Marabou](https://github.com/NeuralNetworkVerification/Marabou).

Marabou's pip package exists only for x86 Linux and Intel Macs, on Python 3.11 or older, so this
puts Vehicle and Marabou in one image that runs anywhere that supports docker. The official GUI is
[vehicle-specification-editor](https://github.com/vehicle-lang/vehicle-specification-editor), a
desktop app that needs Marabou installed.

![ACAS Xu property 3: the editor on the left; on the right, a counterexample and its query](docs/screenshot.png)

## Quick start

1. Install and start Docker:
   [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) on Windows,
   [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/) on Mac, or
   [Docker Engine](https://docs.docker.com/engine/install/) on Linux.
2. Run the command for your system in a terminal. It opens vehicle_web_gui in your browser when
   it is ready. The extra flags lock the container down (see [Security](#security)).

   Windows (PowerShell):

   ```powershell
   docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 ghcr.io/ckessler2/vehicle-web-gui | ForEach-Object { $_; if ($_ -match '^\s*(http://\S+)') { Start-Process $Matches[1] } }
   ```

   Mac:

   ```bash
   docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 ghcr.io/ckessler2/vehicle-web-gui | while read -r l; do printf '%s\n' "$l"; case "$l" in http://*) open "$l";; esac; done
   ```

   Linux:

   ```bash
   docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 ghcr.io/ckessler2/vehicle-web-gui | while read -r l; do printf '%s\n' "$l"; case "$l" in http://*) (xdg-open "$l" >/dev/null 2>&1 &);; esac; done
   ```

3. If no browser opens, open the link it prints, `http://127.0.0.1:8765/#/verify?token=…`.
4. Close the tab to stop it.

## Options

- **Your folder:** add `-v "${PWD}:/work"` before the image name to open and save files in the
  folder you run the command from (on Linux also `--user "$(id -u):$(id -g)"`, so saved files
  are yours). Use a folder with only your verification files.
- **Training:** end the image name with `:train`; see [Training](#training).
- **No browser:** leave out everything from `|` on; then open the printed link yourself.
- **Offline:** drop `--pull=always` to start the image you already have (the first start needs
  the internet).

## Examples

**Open** lists examples from the [Vehicle tutorial](https://vehicle-lang.github.io/tutorial/). Times are with the default 2 CPUs and 4 GB of memory.

| Example | Result |
| --- | --- |
| ACAS Xu property 3, network 1_7 | counterexample, seconds |
| Iris classifier, sample answers to exercise 4 (properties 1–6) | 1 of 6 holds, seconds |
| Iris classifier, robustness on the 30 test flowers (ε = 0.1) | 24 robust, 6 not, seconds |
| MNIST robustness, 2 images, ε = 0.005 | both robust, under a minute |
| Fashion-MNIST robustness, first 10 images, ε = 0.005 (exercise 7) | all robust, about a minute |
| Robustness over the box around 5 inputs (exercise 5 sample) | counterexample, seconds |
| ACAS Xu 1_8 (properties 1, 3, 4, 9), before / after property-driven training | 1 / 4 of 4 hold, seconds |
| Fashion-MNIST, first 10 images, ε = 0.02, before / after property-driven training | 6 / 8 of 10 robust, a few minutes |
| ACAS Xu 1_8, properties 5 and 7, with a 60 s limit | a counterexample, then a timeout |
| Wind controller; with parameters (challenge) | proved, seconds |

## Reading the results

| Row | Meaning |
| --- | --- |
| ✓ proved | No counterexample exists. |
| ✗ counterexample | Inputs that break the property; open the row to see them. |
| ⏱ timeout | Undecided within the time limit. |
| ? unknown | Marabou could not decide, or reported an error; the row says which. |

- **≤ badge:** Marabou has no strict inequalities, so Vehicle relaxes `x < y` to `x ≤ y`. A
  counterexample may then lie exactly on the boundary.
- **Datasets:** a property over a dataset is one row, e.g. "robust — 6 of 10 proved · 4
  counterexamples", with a square per element (solid: proved, striped: not). `robust!3` is element
  3, counting from 0.
- **Queries:** the progress bar counts Marabou queries; in the graph, green supports and red breaks
  the property.
- **Pictures:** 2-D values are drawn as pictures; Values shows the numbers. If one dataset's
  entries have the counterexample's shape, the dataset entry is drawn beside it.
- **Errors:** Vehicle's errors replace the rows; Full output keeps everything.
- **Run record** (under Full output): the specification, input hashes, versions (with the image's
  revision tag) and verdicts.

## Training

The larger training image (`:train`) adds **Train**: Vehicle
turns each property into a loss, and PyTorch changes the network's weights on the CPU so the
properties hold more often. The Training examples under Open walk through it: verify, train,
verify again.

- **Settings:** properties, epochs, batch size, learning rate, and how a property becomes a loss
  (Vehicle's own logic, or DL2's).
- **Result:** a new version under **Networks ▾**, chosen for Verify. Every version is kept with
  its last result, to compare, download or save to your folder.
- **Limits:** small networks and datasets, no GPU. Only the property's loss is used, so accuracy
  can drop. Common ONNX layers only.

## Known errors

- **WSL errors (Windows):** run `wsl --update`, and keep Docker Desktop's WSL 2 option.
- **docker not found / no daemon:** start Docker Desktop, or the Docker service
  (`sudo systemctl start docker`).
- **Port already allocated:** close the other vehicle_web_gui tab, or use another port:
  `-p 127.0.0.1:9000:8765 -e VEHICLE_WEB_GUI_HOST_PORT=9000`.
- **"Open the link from the terminal":** use the full link it printed; it holds the key.
- **Permission denied saving (Linux):** add `--user "$(id -u):$(id -g)"`.
- **Slow on Apple Silicon:** the image runs emulated, several times slower. In Docker Desktop's
  settings, "Use Rosetta for x86_64/amd64 emulation" can help.
- **A file is missing under Open:** your folder is read up to 4 folders deep (2000 files at most),
  skipping hidden folders.


## Removing it

```bash
docker image prune -a -f --filter "label=org.opencontainers.image.source=https://github.com/ckessler2/vehicle_web_gui"
```

## How it works

- **One container:** the image holds Vehicle, Marabou, the page and a small Python server, which
  serves the page and runs `vehicle --json verify` for it, like JupyterLab.
- **Offline:** the page comes from the image; only the tutorial examples are fetched from GitHub,
  at a pinned commit.
- **Lifetime:** it waits 10 minutes for its link to be opened, and stops 10 s after the last tab
  closes (a reload keeps it running), or 2 minutes after a tab was last heard from. After each
  run, every process the run started is killed and its files deleted.
- **Versions:** the image is x86 with Python 3.11, because that is what Marabou is published for;
  other machines emulate it. A daily build tries the newest Vehicle and Marabou and publishes
  only if its tests and every tutorial example pass; the training image also has to train two
  examples that Marabou then proves. Each image is tagged with its revision, which run records
  name, and its Vehicle release.

## Security

- **Your computer only:** it listens on 127.0.0.1, and only pages holding the key printed in the
  link (new at each start) can use it; other websites are refused.
- **A locked-down container:** files you verify are parsed inside an unprivileged, read-only
  container with no Linux privileges, capped resources and no folder unless you add one. Details
  are in [STATE.md](STATE.md).
- **Accepted limits:** the container may connect to the internet (Docker's default). New Vehicle
  and Marabou releases arrive within a day, after automated tests only; pin a tag to wait. The key
  is visible to anyone who can read the terminal or Docker's logs.

| Part of the start command | What it does |
| --- | --- |
| `--pull=always` | Fetch the latest published image (omit to start offline). |
| `--platform=linux/amd64` | The image is x86; other machines emulate it. |
| `--init` `--rm` | Clean up processes; delete the container when it stops. |
| `-p 127.0.0.1:8765:8765` | Only your machine can connect (`-p 8765:8765` would open it to your network). |
| `--read-only` `--tmpfs …` `--cap-drop=ALL` `--security-opt=no-new-privileges` | No writes outside `/tmp`, no privileges. |
| `--memory` `--cpus` `--pids-limit` | Resource caps. |
| `-e VEHICLE_WEB_GUI_HOST_PORT=…` | Only with another host port (e.g. `-p 127.0.0.1:9000:8765`). |
| `-v "${PWD}:/work"` `--user …` | Only for your folder: the folder, and on Linux your user. |

## Developing

The page is plain JavaScript with no build step (`index.html`, `src/`, `style.css`); the server is
`runner/server.py` and the image `runner/Dockerfile`. [STATE.md](STATE.md) has the design, the
security model, CI and the backlog.

Build and test locally (needs Docker and Node; the tutorial test takes about 7 minutes):

```bash
npm test
docker build --platform linux/amd64 --target marabou -f runner/Dockerfile -t vehicle-web-gui .
python3 runner/smoke_test.py vehicle-web-gui
node runner/tutorial_test.mjs vehicle-web-gui
```

To try changes to the page without rebuilding, add `-v "$PWD":/app/site:ro` to the start command,
run from this folder.

## Licence and citation

MIT (see `LICENSE`). To cite it, see `CITATION.cff`. By [Colin Kessler](https://ckessler2.github.io/).
