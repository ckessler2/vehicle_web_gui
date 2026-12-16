import { renderTabs } from "../components/nav.js";
import { el } from "../components/ui.js";
import { renderVehiclePage } from "../pages/vehicle-page.js";
import { REPO } from "../vehicle/command.js";

// One tab, the editor; About is the README on GitHub, which replaced the About tab (owner,
// 2026-12-16), so the guide is the same wherever it is read.
export const APP_NAME = "vehicle_web_gui";

const routes = {
  verify: { group: APP_NAME, label: "Editor", render: renderVehiclePage },
};

// Earlier tab names, so old links keep working.
const aliases = { vehicle: "verify" };

const DEFAULT_ROUTE = "verify";
const TITLE = "vehicle_web_gui: web interface for Vehicle and Marabou, in Docker";

function resolveRoute() {
  const key = window.location.hash.replace(/^#\/?/, "").split("?")[0] || DEFAULT_ROUTE;
  const routeKey = aliases[key] ?? key;
  return routes[routeKey] ? routeKey : DEFAULT_ROUTE;
}

function displayToggles(appState, state, render) {
  const toggle = (text, checked, onChange) => {
    const label = el("label", "header-check");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked;
    input.addEventListener("change", () => onChange(input.checked));
    label.append(input, " ", text);
    return label;
  };
  const box = el("div", "header-checks");
  box.append(
    toggle("Sans serif", appState.useSansSerif, (v) => {
      state.set("useSansSerif", v);
      render();
    }),
    toggle("Dark mode", appState.useDarkMode, (v) => {
      state.set("useDarkMode", v);
      render();
    }),
  );
  return box;
}

function footer() {
  const node = el("footer", "site-footer");
  const link = (text, href) => {
    const a = el("a", "inline-link", text);
    a.href = href;
    return a;
  };
  const vehicle = link("Vehicle", "https://vehicle-lang.readthedocs.io/");
  node.append(
    `${APP_NAME}: a web interface for `,
    vehicle,
    " and Marabou, running in Docker, by Colin Kessler (",
    link("Homepage", "https://ckessler2.github.io/"),
    ") · ",
    link("Source", REPO),
  );
  return node;
}

export function createRouter(root, state) {
  // The logo is as tall as the header, however the tabs and checkboxes wrap (owner, 2026-12-11):
  // CSS sizes it from the bar's height, kept in --logo-size.
  const barSize = new ResizeObserver(([entry]) =>
    entry.target.parentElement.style.setProperty("--logo-size", `${entry.target.offsetHeight}px`));

  function render() {
    const activeRoute = resolveRoute();
    const appState = state.getState();
    document.body.dataset.fontMode = appState.useSansSerif ? "sans" : "serif";
    document.body.dataset.theme = appState.useDarkMode ? "dark" : "light";
    try {
      localStorage.setItem(
        "vehicle-web-gui-display",
        JSON.stringify({ useDarkMode: appState.useDarkMode, useSansSerif: appState.useSansSerif }),
      );
    } catch {
      /* storage unavailable: the settings last for this visit */
    }
    root.replaceChildren();
    document.title = TITLE;

    const shell = el("div", "site-shell");
    const header = el("header", "site-header");
    const bar = el("div", "header-bar");
    // The logo is every page's main heading: its alt text is the name (the page has no title of its own).
    const logo = el("img", "page-image");
    logo.src = "logo.png";
    logo.alt = APP_NAME;
    const brand = el("h1", "header-brand");
    const title = el("a", "site-title");
    title.href = "#/verify";
    title.append(logo);
    brand.append(title);
    // The tabs sit in the bar beside the logo; the description is in the footer (owner, 2026-12-10, as FFPsim).
    const tabs = renderTabs(Object.entries(routes).map(([key, route]) => [key, route.label]), activeRoute);
    const about = el("a", "subtab", "About ↗");
    Object.assign(about, { href: REPO, target: "_blank", rel: "noopener noreferrer" });
    tabs.append(about);
    bar.append(tabs, el("span", "header-spacer"), displayToggles(appState, state, render));
    header.append(brand, bar);
    barSize.disconnect();
    barSize.observe(bar);

    const pageRoot = document.createElement("main");
    pageRoot.className = "page-stack";
    pageRoot.append(routes[activeRoute].render({ state, rerender: render }));

    shell.append(header, pageRoot, footer());
    root.append(shell);
  }

  return {
    start() {
      window.addEventListener("hashchange", render);
      render();
    },
  };
}
