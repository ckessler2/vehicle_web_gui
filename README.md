# vehicle_web_gui

A web interface for [Vehicle](https://vehicle-lang.github.io/tutorial/) and the
[Marabou](https://github.com/NeuralNetworkVerification/Marabou) verifier, in one Docker image.
Write a specification in your browser, verify it, and read the results; everything runs on your
own computer.

![The vehicle_web_gui editor: a Vehicle specification beside its verdicts (one property proved, one with a counterexample) and the counterexample's query graph](screenshot.png)

## Quick start

1. Install Docker:
   [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) on Windows
   (keep the WSL 2 option; on WSL errors run `wsl --update`),
   [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/) on Mac, or
   [Docker Engine](https://docs.docker.com/engine/install/) on Linux (check it with
   `docker run hello-world`; if that needs `sudo`, put `sudo` before `docker` below). Docker
   Desktop must be running whenever you start vehicle_web_gui.
2. Run this in a terminal (PowerShell on Windows):

   ```bash
   docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 ghcr.io/ckessler2/vehicle-web-gui
   ```

   The first start downloads about 90 MB (650 MB on disk); later starts take a few seconds.
3. Open the link it prints, `http://127.0.0.1:8765/#/verify?token=…`. The token is a key made at
   each start, valid until vehicle_web_gui stops.
4. Close the tab to stop it (within 10 s; a reload keeps it running).

Options, each a change to that command:

- **Your folder:** to open and save files in the folder you run the command from, see
  [Your folder](#your-folder).
- **Open the browser by itself:** add the end below for your system. It prints Docker's output
  as before and opens the link when it appears.
  - Linux: `| while read -r l; do printf '%s\n' "$l"; case "$l" in http://*) (xdg-open "$l" >/dev/null 2>&1 &);; esac; done`
  - Mac: `| while read -r l; do printf '%s\n' "$l"; case "$l" in http://*) open "$l";; esac; done`
  - Windows (PowerShell): `| ForEach-Object { $_; if ($_ -match '^\s*(http://\S+)') { Start-Process $Matches[1] } }`
- **Training:** end the image name with `:train`; see [Training](#training).
- **Offline:** drop `--pull=always` to start the image you already have.

## Why vehicle_web_gui

Vehicle installs with pip, but its verifier, Marabou, does not install everywhere: its Python
package has builds only for x86 Linux and Intel Macs, on Python 3.8–3.11. So Vehicle cannot
verify on Windows, on Apple Silicon or with a recent Python without extra work. vehicle_web_gui
puts Vehicle and Marabou in one Docker image that runs anywhere Docker does, and adds an editor in
your browser. Vehicle's own graphical interface, [vehicle_gui](https://pypi.org/project/vehicle-gui/),
is a desktop app; in December 2026 its release 0.3.1 did not start with Vehicle 0.30.

## Features

- **Editor:** write, open or start a new `.vcl` file, or pick one of 15 examples (14 from the
  Vehicle tutorial; see [Examples](#examples)).
- **Inputs:** the networks, datasets and parameters the specification declares.
- **Your folder** (optional): open specifications, networks and datasets from a folder on your
  computer, and save there.
- **Results:** one row per property, a progress bar, and Vehicle's full output.
- **Counterexamples:** the values that break a property; image-shaped ones also as a picture.
- **Queries:** Compile shows each property's queries as a graph, with each query's text; after
  Verify the graph shows each answer.
- **Training** (optional, a larger image): change a network's weights so that a property holds
  more often, then verify the result. Networks ▾ keeps every version, to compare.
- **Run records:** versions, input hashes, verdicts and a command that repeats the run.
- **Scripts and CI:** the same image verifies from the command line, with an exit code for the
  verdict and, if you ask, a JSON summary.

## Using it

1. Start it (see [Quick start](#quick-start)) and open the link it prints.
2. Write a `.vcl` specification, or pick an example under **Open**.
3. Give each `@network`, `@dataset` and `@parameter` its input in the toolbar.
4. Choose the properties and the time limit. Press **Verify**, or **Compile** to see the queries
   only (or **Train**, in the training image). **Cancel** stops a run.
5. Close the tab to stop vehicle_web_gui.

## Reading the results

| Row | Meaning |
| --- | --- |
| ✓ proved | No counterexample exists. |
| ✗ counterexample | Inputs that break the property; open the row to see them. |
| ⏱ timeout | Undecided within the time limit. |
| ? unknown | Marabou could not decide, or reported an error; the row says which. |
| ○ pending · – not checked | Not reported yet; or the run stopped before this property. |

- **≤ badge:** Marabou has no strict inequalities, so Vehicle relaxes `x < y` to `x ≤ y`.
  Verdicts are exact up to the solver's tolerance, but a counterexample may lie exactly on the
  boundary.
- **Datasets:** a property over a dataset is checked per element and shown as one row, e.g.
  "robust: 41 proved · 2 counterexamples".
- **Queries:** Vehicle turns each property into queries for Marabou; the progress bar counts them.
  Under Queries, a green box supports the property and a red one breaks it (a counterexample, or
  no witness).
- **Pictures:** a 2-D value (or one with 1 or 3 colour channels) is drawn as a picture: grey from
  0 to 1, or red and blue for positive and negative values. Switch to Values for the numbers.
- **Errors:** Vehicle's errors replace the rows. Full output keeps everything.
- **Run record** (under Full output): a JSON file with the specification, input hashes, versions,
  limits, verdicts and a `docker run` command that repeats the run with the same image.

## Marabou

Marabou is an exact (SMT-based) verifier: light, and fast on small networks such as the
tutorial's. The editor runs it with its defaults; for its options (`--num-workers`, `--timeout`,
`--snc` …), use [the command line](#scripts-and-ci) with `--solver-args "…"`.

## Training

The larger image (about 380 MB to download, 2 GB on disk) adds **Train** to the toolbar:

```bash
docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 ghcr.io/ckessler2/vehicle-web-gui:train
```

Train changes a network's weights so that the chosen properties hold more often: Vehicle turns
each property into a loss, and PyTorch lowers their sum on the CPU. The Training examples under
Open walk through it: verify, train, verify again.

- **Settings:** the properties, epochs, batch size, learning rate, and how Vehicle turns the
  property into a loss (its own logic, or DL2). Datasets as long as the first one are split into
  batches.
- **Result:** the same network with new weights, added under **Networks ▾** and chosen for Verify.
  Networks ▾ lists every version with its last result: choose one and press Verify to compare.
  You can also download a version or save it in your folder.
- **Limits:** small networks and datasets; no GPU. Only the property's loss is used, with no
  ordinary loss on labels, so accuracy can drop. The network may use only common ONNX operations
  (Gemm, MatMul, Conv, Relu, Reshape and similar). In Vehicle 0.30.0, a property with `=>` between
  index comparisons (such as `j != label => …`) gives a loss that is always 0, so nothing changes;
  the tutorial's training specification avoids this.
- **Tested:** the daily build publishes a training image only if it trains two examples whose
  results Marabou then proves, and each Training example gives the verdicts its steps describe.

## Your folder

Run the command from a folder that holds your files, with the folder added: the container sees it
as `/work`. **Open** then lists its `.vcl` files, each input lists its `.onnx` or `.idx` files,
and **Save** writes the specification there.

Linux (`--user` runs the container as you, so saved files are yours):

```bash
docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 -v "${PWD}:/work" --user "$(id -u):$(id -g)" ghcr.io/ckessler2/vehicle-web-gui
```

Windows (PowerShell) and Mac:

```bash
docker run --rm --init --pull=always --platform=linux/amd64 -p 127.0.0.1:8765:8765 --read-only --tmpfs /tmp:size=2g --cap-drop=ALL --security-opt=no-new-privileges --memory=4g --cpus=2 --pids-limit=256 -v "${PWD}:/work" ghcr.io/ckessler2/vehicle-web-gui
```

It reaches files up to 4 folders deep (at most 2000), skipping hidden folders, and saves
specifications (`.vcl`) and trained networks (`.onnx`). The container can then read and write
that folder, so start it from a folder that holds only your verification files.

## Scripts and CI

Given a command, the image runs it instead of the app. `vehicle-web-gui-verify` takes the
arguments of `vehicle verify`, prints one line per property and exits 0 if all hold, 1 if any
does not, and 2 on an error (plain `vehicle verify` exits 0 whatever the verdicts). Run it in the
folder with your files:

```bash
docker run --rm --platform=linux/amd64 -v "${PWD}:/work" --user "$(id -u):$(id -g)" -w /work ghcr.io/ckessler2/vehicle-web-gui vehicle-web-gui-verify --specification spec.vcl --network f:model.onnx --solver Marabou
```

- **Windows:** drop `--user …`.
- **Pinned versions:** tag `vehicle-0.30.0` (one for each Vehicle release, never overwritten) or
  a revision such as `2026-12-03-abc1234` keeps a CI job on one version, e.g.
  `ghcr.io/ckessler2/vehicle-web-gui:vehicle-0.30.0`. Without a tag you get the latest image.
- **Plain Vehicle:** any command works, e.g. `… ghcr.io/ckessler2/vehicle-web-gui vehicle --version`.
  Vehicle writes a cache file beside the specification, so the folder must be writable.
- **Speed:** each `docker run` starts a container (a second or two); on Apple Silicon everything
  runs emulated, several times slower.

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

`verdict` is `holds`, `fails`, `timeout` or `unknown`; `result` is `holds`, `fails` or `error`,
matching the exit code. A property over a dataset or a tensor has one entry per element, named
like `robust!3`.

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

For loops over many networks or settings, start one container and run each check in it; this
skips the start-up each time.

```bash
docker run -d --name vwg --init --platform=linux/amd64 -v "${PWD}:/work" --user "$(id -u):$(id -g)" -w /work ghcr.io/ckessler2/vehicle-web-gui:vehicle-0.30.0 sleep infinity
```

```bash
docker exec vwg vehicle-web-gui-verify --json --specification spec.vcl --network f:model.onnx --solver Marabou
```

```bash
docker rm -f vwg
```

Several containers can run at once; give each its own `--cpus` and `--memory`.

### GitHub Actions

A failing property fails the step (exit code 1):

```yaml
- name: Verify the network
  run: >
    docker run --rm -v "$PWD:/work" --user "$(id -u):$(id -g)" -w /work
    ghcr.io/ckessler2/vehicle-web-gui:vehicle-0.30.0
    vehicle-web-gui-verify --specification spec.vcl --network f:model.onnx --solver Marabou
```

## How it works

- **One container:** the image holds Vehicle, Marabou, the page and a small Python server, which
  serves the page at `http://127.0.0.1:8765` and runs Vehicle for it, like JupyterLab.
- **Offline:** the page comes from the image. Only the tutorial examples under Open are read from
  GitHub, and the page's About links open this README.
- **Vehicle's output:** vehicle_web_gui runs `vehicle --json verify` and reads its events, query
  plans and saved counterexamples.
- **Lifetime:** it waits 10 minutes for its link to be opened, and stops 10 s after the last tab
  closes, or 2 minutes after the last tab was heard from. After each run, every process the run
  started is killed and its files deleted.
- **Versions:** Marabou's latest release (2.0.0, April 2024) is x86-only, for Python 3.8–3.11, so
  the image is x86 on Python 3.11; Apple Silicon runs it emulated, several times slower. A daily
  build tries the newest Vehicle and Marabou and publishes an image only if its tests and every
  tutorial example pass. Each image is tagged with its revision (e.g. `2026-12-03-abc1234`), which
  run records name, and with its Vehicle release (`vehicle-0.30.0`).

## Security

- Listens only on your computer (127.0.0.1). Keep `-p 127.0.0.1:8765:8765` as it is: `-p 8765:8765`
  would let other machines on your network reach it (they would still need the key).
- Only pages holding the key from the printed link can use it; other websites are refused.
- Files are deleted after each run, and the container when it stops.

Any page open in your browser can try to send requests to localhost. Browsers stop other sites
reading the replies, not sending, so every request is checked before any work is done:

- **Same origin only:** no CORS, and the Host header is checked against DNS rebinding.
- **Key:** made at each start, printed in the link and valid until vehicle_web_gui stops; the
  server keeps only its SHA-256. The page keeps it in the tab's sessionStorage.
- **Strict parsing:** JSON jobs only; repeated headers and chunked bodies refused; at most 32
  connections.

Vehicle and Marabou parse the files you give them; if a file came from someone else, the container
is the wall:

- **Locked down:** unprivileged user, read-only filesystem, no Linux privileges, capped
  resources; no folder unless you add one.
- **Fixed commands:** the server builds every command itself, without a shell, and picks every
  file name. Folder paths are checked to stay inside `/work`.
- **Limits:** ONNX without external data; datasets only as IDX; 200 MB of files per run; one run
  at a time. Output is shown as text, never HTML.

Known and accepted limits:

- **Internet:** the container may make outbound connections (Docker's default); blocking them
  needs a longer command.
- **New releases:** new Vehicle and Marabou code arrives within a day, after automated tests only.
  Pin a tag to wait.
- **The printed key:** visible to anyone who can read the terminal or Docker's logs; they can
  already control Docker.

## Troubleshooting

- **docker not found / no daemon:** start Docker Desktop, or the Docker service
  (`sudo systemctl start docker`).
- **Port already allocated:** close the other vehicle_web_gui tab, or use another port:
  `-p 127.0.0.1:9000:8765 -e VEHICLE_WEB_GUI_HOST_PORT=9000`.
- **"Open the link from the terminal":** use the full link it printed; it holds the key.
- **Permission denied saving (Linux):** add `--user "$(id -u):$(id -g)"`.

## Removing it

Docker keeps the image after vehicle_web_gui stops, so the next start is quick; updates also
leave old versions behind. This removes every vehicle_web_gui image (old versions and the
training image too) and nothing else:

```bash
docker image prune -a -f --filter "label=org.opencontainers.image.source=https://github.com/ckessler2/vehicle_web_gui"
```

Images from before this repository (December 2026) carry an older label; remove those with
`docker rmi ghcr.io/ckessler2/vehicle-web-gui` (add `:train` for the training image).

## Reference

The start command's parts:

| Part | What it does |
| --- | --- |
| `--pull=always` | Fetch the latest published image (omit to start offline). |
| `--platform=linux/amd64` | The image is x86; other machines emulate it. |
| `--init` `--rm` | Clean up processes; delete the container when it stops. |
| `-p 127.0.0.1:8765:8765` | Only your machine can connect. |
| `--read-only` `--tmpfs …` `--cap-drop=ALL` `--security-opt=no-new-privileges` | No writes outside `/tmp`, no privileges. |
| `--memory` `--cpus` `--pids-limit` | Resource caps. |
| `-e VEHICLE_WEB_GUI_HOST_PORT=…` | Only with another host port (e.g. `-p 127.0.0.1:9000:8765`). |
| `-v "${PWD}:/work"` `--user …` | Only for your folder: the folder, and on Linux your user. |

The server's endpoints:

| Endpoint | What it does |
| --- | --- |
| `GET /status` | Versions, limits, busy, whether a folder is mounted. Also the tabs' heartbeat. |
| `POST /verify` | A JSON job; the reply streams Vehicle's events, query plans, counterexamples and the outcome. |
| `GET /files` `GET /file` `PUT /file` | Your folder: list it, read a file, save a `.vcl` (5 MB at most) or a trained `.onnx`. |
| `POST /shutdown` | A tab is closing (key and tab id as the body). |

## Examples

Open lists the specifications of the [Vehicle tutorial](https://vehicle-lang.github.io/tutorial/)
that Marabou can verify, fetched from
[vehicle-lang/vehicle-tutorial](https://github.com/vehicle-lang/vehicle-tutorial) at a pinned
commit when chosen (see `src/vehicle/examples.js`), plus a built-in tiny network. Times are with
the default 2 CPUs and 4 GB.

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

Left out, because Marabou or Vehicle cannot run them: standard robustness (exercise 5: two
applications of the network), Euclidean robustness (exercise 6: non-linear), the compiler-bug
reproducers in `chapter-3/solutions/repro`, the second box specification (`spec2.vcl`, which does
not compile), the incomplete exercise files, Iris property 0, and chapter 6 (a separate 5 GB
artifact). The 50-image slices of chapters 3 and 4 need about 8 GB, so the examples use their
first 10 images.

## Developing

| Path | What it is |
| --- | --- |
| `index.html`, `src/`, `style.css`, `fonts/`, `logo.png` | The page (plain JavaScript, no libraries, no build step). |
| `runner/server.py` | The app's HTTP server (standard library only): serves the page, makes the key and prints the link, runs Vehicle and streams its output, checks every request, tracks open tabs, cleans up after each run. |
| `runner/Dockerfile` | `python:3.11-slim` plus the newest `vehicle-lang`, `maraboupy` and `typing-extensions` (`--no-deps`), as an unprivileged user; target `train` adds CPU PyTorch and `runner/train.py`. |
| `runner/vehicle-web-gui-verify` | The command-line mode. |
| `runner/smoke_test.py` | Starts the image hardened, verifies `runner/example/`, checks the page, the request rules, the folder endpoints, the command-line mode, and that the app stops itself. |
| `runner/tutorial_test.mjs` | Runs every example under Open through the image and checks its verdicts. |
| `runner/check_parser.mjs` | Runs the page's output parser on the smoke test's real Vehicle output. |
| `.github/workflows/runner-image.yml` | The daily build: newest packages, all the tests, then publishes `ghcr.io/ckessler2/vehicle-web-gui` only if they pass and something changed. A failed scheduled build opens an issue. |

Build and test locally (needs Docker and Node):

```bash
npm test
docker build --platform linux/amd64 --target marabou -f runner/Dockerfile -t vehicle-web-gui .
python3 runner/smoke_test.py vehicle-web-gui
node runner/tutorial_test.mjs vehicle-web-gui
```

The tutorial test takes about 7 minutes. To try changes to the page without rebuilding, add
`-v "$PWD":/app/site:ro` to the start command, run from this folder.

vehicle_web_gui was part of [ckessler2.github.io](https://ckessler2.github.io/) (and called easyNNV)
until December 2026; its earlier history is in
[that repository](https://github.com/ckessler2/ckessler2.github.io).

## Licence and citation

MIT (see `LICENSE`). To cite it, see `CITATION.cff`. By [Colin Kessler](https://ckessler2.github.io/).
