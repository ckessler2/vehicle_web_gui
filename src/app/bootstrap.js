// The page: a header (name and subtitle, About ↗ to the README, dark mode), the editor, and a footer.

import { el } from "../components/ui.js";
import { renderVehiclePage } from "../pages/vehicle-page.js";
import { REPO } from "../vehicle/command.js";

const APP_NAME = "vehicle_web_gui";
const DISPLAY = "vehicle-web-gui-display"; // remembered once chosen; until then the system decides

function setDark(dark, remember = true) {
  document.body.dataset.theme = dark ? "dark" : "light";
  if (!remember) return;
  try {
    localStorage.setItem(DISPLAY, JSON.stringify({ useDarkMode: dark }));
  } catch {
    /* storage unavailable: the setting lasts for this visit */
  }
}

function savedDark() {
  try {
    return JSON.parse(localStorage.getItem(DISPLAY) ?? "null")?.useDarkMode;
  } catch {
    return undefined;
  }
}

const link = (text, href, className = "inline-link") => Object.assign(el("a", className, text), { href });

function header() {
  // The README's title and subtitle.
  const tagline = el("span", "header-tagline");
  tagline.append(
    "A Dockerised web interface for ",
    link("Vehicle", "https://vehicle-lang.github.io/tutorial/"),
    " and ",
    link("Marabou", "https://github.com/NeuralNetworkVerification/Marabou"),
    ".",
  );
  const brand = el("h1", "header-brand");
  brand.append(el("span", "header-title", APP_NAME), tagline);
  const nav = el("nav", "subtabs");
  nav.setAttribute("aria-label", "Page");
  nav.append(Object.assign(link("About ↗", REPO, "subtab"), { target: "_blank", rel: "noopener noreferrer" }));
  const dark = Object.assign(document.createElement("input"), { type: "checkbox", checked: document.body.dataset.theme === "dark" });
  dark.addEventListener("change", () => setDark(dark.checked));
  const toggle = el("label", "header-check");
  toggle.append(dark, " Dark mode");
  const checks = el("div", "header-checks");
  checks.append(toggle);
  const bar = el("div", "header-bar");
  bar.append(nav, el("span", "header-spacer"), checks);
  const node = el("header", "site-header");
  node.append(brand, bar);
  return node;
}

function footer() {
  const node = el("footer", "site-footer");
  node.append(
    "By Colin Kessler · ",
    link("Homepage", "https://ckessler2.github.io/"),
    " · ",
    link("Source", REPO),
  );
  return node;
}

const saved = savedDark();
setDark(saved ?? window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false, false);
const main = el("main", "page-stack");
main.append(renderVehiclePage());
const shell = el("div", "site-shell");
shell.append(header(), main, footer());
document.getElementById("app").replaceChildren(shell);
