# vehicle_web_gui

A web interface for [Vehicle](https://vehicle-lang.github.io/tutorial/) and the
[Marabou](https://github.com/NeuralNetworkVerification/Marabou) verifier, in a single Docker image.

## Why?

Vehicle installs with pip, but Marabou doesn't install everywhere easily. So Vehicle cannot verify
on Windows, on Apple Silicon or with a recent Python without extra work. Vehicle has its own
graphical interface, but it is not up to date.

## Quick start

1. Install and start Docker:
   [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) on Windows,
   [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/) on Mac, or
   [Docker Engine](https://docs.docker.com/engine/install/) on Linux.
2. Run this in a terminal (PowerShell on Windows). The first start downloads about 90 MB.

   ```bash
   docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 ghcr.io/ckessler2/vehicle-web-gui
   ```

3. Open the link it prints, `http://127.0.0.1:8765/#/verify?token=…`.
4. Close the tab to stop it.

## Options

- **Your folder:** add `-v "${PWD}:/work"` before the image name to open and save files in the
  folder you run the command from. On Linux also add `--user "$(id -u):$(id -g)"`, so saved files
  are yours. The container can read and write that folder, so use one that holds only your
  verification files.
- **Training:** end the image name with `:train`; see [Training](#training).
- **Offline:** drop `--pull=always` to start the image you already have.
- **Open the browser by itself:** add this to the end of the command.
  - Linux: `| while read -r l; do printf '%s\n' "$l"; case "$l" in http://*) (xdg-open "$l" >/dev/null 2>&1 &);; esac; done`
  - Mac: `| while read -r l; do printf '%s\n' "$l"; case "$l" in http://*) open "$l";; esac; done`
  - Windows (PowerShell): `| ForEach-Object { $_; if ($_ -match '^\s*(http://\S+)') { Start-Process $Matches[1] } }`

## Examples

**Open** lists the specifications of the [Vehicle tutorial](https://vehicle-lang.github.io/tutorial/)
that Marabou can verify, plus a tiny built-in network. Times are with the default 2 CPUs and 4 GB.

| Chapter | Example | Result |
| --- | --- | --- |
| 2 | ACAS Xu property 3, network 1_7 | counterexample, seconds |
| 2 | Iris classifier, sample answers to exercise 4 (properties 1–6) | 1 of 6 holds, seconds |
| 3 | MNIST robustness, 2 images, ε = 0.005 | both robust, ~40 s |
| 3 | Strong classification robustness (exercise 4) | both robust, ~5 s |
| 3 | Fashion-MNIST robustness, first 10 images (exercise 7) | all robust, ~50 s |
| 3 | Robustness over the box around 5 inputs (exercise 5 sample) | counterexample, seconds |
| 4 | ACAS Xu 1_8 before / after property-driven training, properties 1, 3, 4, 9 | 1 / 4 of 4 hold, 6 s / 20 s |
| 4 | Fashion-MNIST before / after property-driven training, first 10 images, ε = 0.02 | 6 / 8 of 10 robust, ~2 / ~3 min |
| 5 | Wind controller; with records (exercise 3); centred stability (exercise 4); with parameters (challenge) | all proved, seconds |

Left out because Marabou or Vehicle cannot run them: standard and Euclidean robustness (chapter
3, exercises 5 and 6), the compiler-bug reproducers, `spec2.vcl`, Iris property 0, the incomplete
exercises, and chapter 6 (a separate 5 GB download). Chapters 3 and 4 use the first 10 of their 50
images, since all 50 need about 8 GB.

## Reading the results

| Row | Meaning |
| --- | --- |
| ✓ proved | No counterexample exists. |
| ✗ counterexample | Inputs that break the property; open the row to see them. |
| ⏱ timeout | Undecided within the time limit. |
| ? unknown | Marabou could not decide, or reported an error; the row says which. |
| ○ pending · – not checked | Not reported yet; or the run stopped before this property. |

- **≤ badge:** Marabou has no strict inequalities, so Vehicle relaxes `x < y` to `x ≤ y`. A
  counterexample may then lie exactly on the boundary.
- **Datasets:** a property over a dataset is one row, e.g. "robust: 41 proved · 2 counterexamples".
- **Queries:** Vehicle turns each property into queries for Marabou; the progress bar counts them.
  In the graph, a green box supports the property and a red one breaks it.
- **Pictures:** 2-D values (or ones with 1 or 3 colour channels) are drawn as pictures: grey from
  0 to 1, or red and blue for positive and negative. Switch to Values for the numbers.
- **Errors:** Vehicle's errors replace the rows; Full output keeps everything.
- **Run record** (under Full output): the specification, input hashes, versions, verdicts and a
  `docker run` command that repeats the run with the same image.

## Training

The training image (`:train`; about 380 MB to download, 2 GB on disk) adds **Train**: Vehicle
turns each property into a loss, and PyTorch changes the network's weights on the CPU so the
properties hold more often. The Training examples under Open walk through it: verify, train,
verify again.

- **Settings:** properties, epochs, batch size, learning rate, and the loss (Vehicle's own logic,
  or DL2).
- **Result:** a new version under **Networks ▾**, chosen for Verify. Every version is kept with
  its last result, to compare, download or save to your folder.
- **Limits:** small networks and datasets, no GPU. Only the property's loss is used, so accuracy
  can drop. Common ONNX operations only (Gemm, MatMul, Conv, Relu, Reshape and similar). In
  Vehicle 0.30.0, `=>` between index comparisons (such as `j != label => …`) gives a loss that is
  always 0.

## Scripts and CI

Given a command, the image runs it instead of the app. `vehicle-web-gui-verify` takes the
arguments of `vehicle verify`, prints one line per property and exits 0 if all hold, 1 if any
does not, and 2 on an error. Run it in the folder with your files (on Windows, drop `--user …`):

```bash
docker run --rm --platform=linux/amd64 -v "${PWD}:/work" --user "$(id -u):$(id -g)" -w /work ghcr.io/ckessler2/vehicle-web-gui vehicle-web-gui-verify --specification spec.vcl --network f:model.onnx --solver Marabou
```

- **Pinned versions:** tag `vehicle-0.30.0` (one per Vehicle release, never overwritten) or a
  revision such as `2026-12-03-abc1234`. Without a tag you get the latest image.
- **Marabou's options** (`--num-workers`, `--timeout`, `--snc` …): add `--solver-args "…"`. The
  editor uses Marabou's defaults.
- **Plain Vehicle:** any command works, e.g. `… vehicle-web-gui vehicle --version`. Vehicle writes
  a cache file beside the specification, so the folder must be writable.
- **Speed:** each `docker run` takes a second or two to start; Apple Silicon is several times
  slower (emulated).

### JSON summary

Add `--json`: stdout is then one JSON object (the usual lines go to stderr). Add `--cache out` to
keep counterexamples as files in `out/`.

```json
{
  "result": "fails",
  "exitCode": 1,
  "held": 1,
  "failed": 1,
  "properties": [
    { "name": "belowTwoAndAHalf", "verdict": "holds", "errors": [] },
    { "name": "belowOneAndAHalf", "verdict": "fails", "errors": [], "counterexample": "out/belowOneAndAHalf-assignments" }
  ],
  "errors": [],
  "vehicle": "0.30.0",
  "image": "2026-12-16-abc1234"
}
```

`verdict` is `holds`, `fails`, `timeout` or `unknown`; `result` is `holds`, `fails` or `error`.
A property over a dataset or tensor has one entry per element, named like `robust!3`.

### From Python

```python
import json, os, subprocess

IMAGE = "ghcr.io/ckessler2/vehicle-web-gui:vehicle-0.30.0"  # pinned, so results don't change by themselves
USER = ["--user", f"{os.getuid()}:{os.getgid()}"] if hasattr(os, "getuid") else []  # not on Windows

def verify(*args):
    """Runs vehicle-web-gui-verify in this folder and returns its JSON summary."""
    command = ["docker", "run", "--rm", "--platform=linux/amd64", "-v", f"{os.getcwd()}:/work", "-w", "/work",
               *USER, IMAGE, "vehicle-web-gui-verify", "--json", *args]
    return json.loads(subprocess.run(command, capture_output=True, text=True, check=False).stdout)

report = verify("--specification", "spec.vcl", "--network", "f:model.onnx", "--solver", "Marabou", "--cache", "out")
for p in report["properties"]:
    print(p["name"], p["verdict"])
```

Counterexamples are IDX files, one per variable, in the folder `counterexample` names:

```python
import numpy as np

def read_idx(path):
    data = open(path, "rb").read()
    dtype = {0x08: ">u1", 0x09: ">i1", 0x0B: ">i2", 0x0C: ">i4", 0x0D: ">f4", 0x0E: ">f8"}[data[2]]
    shape = np.frombuffer(data, ">u4", data[3], 4)
    return np.frombuffer(data, dtype, offset=4 + 4 * data[3]).reshape(shape)
```

### Many runs, one container

To skip the start-up for each run, start one container, run each check in it, then remove it.
Several can run at once; give each its own `--cpus` and `--memory`.

```bash
docker run -d --name vwg --init --platform=linux/amd64 -v "${PWD}:/work" --user "$(id -u):$(id -g)" -w /work ghcr.io/ckessler2/vehicle-web-gui:vehicle-0.30.0 sleep infinity
docker exec vwg vehicle-web-gui-verify --json --specification spec.vcl --network f:model.onnx --solver Marabou
docker rm -f vwg
```

### GitHub Actions

A failing property fails the step:

```yaml
- name: Verify the network
  run: >
    docker run --rm -v "$PWD:/work" --user "$(id -u):$(id -g)" -w /work
    ghcr.io/ckessler2/vehicle-web-gui:vehicle-0.30.0
    vehicle-web-gui-verify --specification spec.vcl --network f:model.onnx --solver Marabou
```

## Known errors

- **WSL errors (Windows):** run `wsl --update`, and keep Docker Desktop's WSL 2 option.
- **docker not found / no daemon:** start Docker Desktop, or the Docker service
  (`sudo systemctl start docker`).
- **Port already allocated:** close the other vehicle_web_gui tab, or use another port:
  `-p 127.0.0.1:9000:8765 -e VEHICLE_WEB_GUI_HOST_PORT=9000`.
- **"Open the link from the terminal":** use the full link it printed; it holds the key.
- **Permission denied saving (Linux):** add `--user "$(id -u):$(id -g)"`.
- **A file is missing under Open:** your folder is read up to 4 folders deep (2000 files at most),
  skipping hidden folders.

## Removing it

Docker keeps the image (and old versions after updates) so the next start is quick. This removes
every vehicle_web_gui image and nothing else:

```bash
docker image prune -a -f --filter "label=org.opencontainers.image.source=https://github.com/ckessler2/vehicle_web_gui"
```

Images from before December 2026 carry an older label; remove those with
`docker rmi ghcr.io/ckessler2/vehicle-web-gui` (add `:train` for the training image).

## How it works

- **One container:** the image holds Vehicle, Marabou, the page and a small Python server, which
  serves the page and runs `vehicle --json verify` for it, like JupyterLab.
- **Offline:** the page comes from the image; only the tutorial examples are fetched from GitHub,
  at a pinned commit.
- **Lifetime:** it waits 10 minutes for its link to be opened, and stops 10 s after the last tab
  closes (a reload keeps it running), or 2 minutes after a tab was last heard from. After each
  run, every process the run started is killed and its files deleted.
- **Versions:** Marabou's latest release (2.0.0, April 2024) is x86-only, for Python 3.8–3.11, so
  the image is x86 on Python 3.11. A daily build tries the newest Vehicle and Marabou and publishes
  only if its tests and every tutorial example pass; the training image also has to train two
  examples that Marabou then proves. Each image is tagged with its revision, which run records
  name, and its Vehicle release.

## Security

- **Your computer only:** it listens on 127.0.0.1. Keep `-p 127.0.0.1:8765:8765`; `-p 8765:8765`
  would let other machines on your network reach it (they would still need the key).
- **Key:** made at each start and printed in the link; requests without it are refused. The
  server keeps only its SHA-256; the page keeps it in the tab's sessionStorage.
- **Other websites:** any page can send requests to localhost, so each request is checked first:
  same origin only (no CORS), Host header checked against DNS rebinding, JSON jobs only, repeated
  headers and chunked bodies refused, at most 32 connections.
- **Untrusted files:** the container is the wall: unprivileged user, read-only filesystem, no Linux
  privileges, capped resources, no folder unless you add one. The server builds every command
  itself, without a shell, and keeps folder paths inside `/work`. ONNX without external data,
  datasets only as IDX, 200 MB per run, one run at a time; output is shown as text, never HTML.
- **Accepted limits:** the container may connect to the internet (Docker's default). New Vehicle
  and Marabou releases arrive within a day, after automated tests only; pin a tag to wait. The key
  is visible to anyone who can read the terminal or Docker's logs, who can already control Docker.

## Reference

| Part of the start command | What it does |
| --- | --- |
| `--pull=always` | Fetch the latest published image (omit to start offline). |
| `--platform=linux/amd64` | The image is x86; other machines emulate it. |
| `--init` `--rm` | Clean up processes; delete the container when it stops. |
| `-p 127.0.0.1:8765:8765` | Only your machine can connect. |
| `--read-only` `--tmpfs …` `--cap-drop=ALL` `--security-opt=no-new-privileges` | No writes outside `/tmp`, no privileges. |
| `--memory` `--cpus` `--pids-limit` | Resource caps. |
| `-e VEHICLE_WEB_GUI_HOST_PORT=…` | Only with another host port (e.g. `-p 127.0.0.1:9000:8765`). |
| `-v "${PWD}:/work"` `--user …` | Only for your folder: the folder, and on Linux your user. |

| Server endpoint | What it does |
| --- | --- |
| `GET /status` | Versions, limits, busy, whether a folder is mounted. Also the tabs' heartbeat. |
| `POST /verify` | A JSON job; the reply streams Vehicle's events, query plans, counterexamples and the outcome. |
| `GET /files` `GET /file` `PUT /file` | Your folder: list it, read a file, save a `.vcl` (5 MB at most) or a trained `.onnx`. |
| `POST /shutdown` | A tab is closing (key and tab id as the body). |

## Developing

| Path | What it is |
| --- | --- |
| `index.html`, `src/`, `style.css`, `fonts/`, `logo.png` | The page (plain JavaScript, no libraries, no build step). |
| `runner/server.py` | The HTTP server (standard library only). |
| `runner/Dockerfile` | `python:3.11-slim` plus the newest `vehicle-lang` and `maraboupy`; target `train` adds CPU PyTorch and `runner/train.py`. |
| `runner/vehicle-web-gui-verify` | The command-line mode. |
| `runner/smoke_test.py` | Starts the image hardened and checks verification, the page, the request rules, your folder, the command-line mode and that the app stops itself. |
| `runner/tutorial_test.mjs` | Runs every example under Open and checks its verdicts. |
| `runner/check_parser.mjs` | Runs the page's output parser on real Vehicle output. |
| `src/vehicle/examples.js` | The examples under Open, and the tutorial commit they are fetched from. |
| `.github/workflows/runner-image.yml` | The daily build: newest packages, all the tests, then publishes if they pass and something changed. A failed scheduled build opens an issue. |

Build and test locally (needs Docker and Node; the tutorial test takes about 7 minutes):

```bash
npm test
docker build --platform linux/amd64 --target marabou -f runner/Dockerfile -t vehicle-web-gui .
python3 runner/smoke_test.py vehicle-web-gui
node runner/tutorial_test.mjs vehicle-web-gui
```

To try changes to the page without rebuilding, add `-v "$PWD":/app/site:ro` to the start command,
run from this folder. vehicle_web_gui was part of [ckessler2.github.io](https://github.com/ckessler2/ckessler2.github.io)
(as easyNNV) until December 2026.

## Licence and citation

MIT (see `LICENSE`). To cite it, see `CITATION.cff`. By [Colin Kessler](https://ckessler2.github.io/).
