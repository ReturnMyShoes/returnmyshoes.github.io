/* Theme bootstrap.
   Runs in <head> before first paint, so there is no flash of the wrong theme.
   States: "system" (follow the OS, the default) -> "light" -> "dark" -> "system".
   The stored choice is localStorage["markets.theme"] = "light" | "dark";
   an absent value means "system". Exposes window.rmsTheme for js/app.js. */
(function () {
  "use strict";
  const KEY = "markets.theme";
  const ORDER = ["system", "light", "dark"];
  const BG = { light: "#f4f1ea", dark: "#090b10" };

  let state = readState();

  function readState() {
    try {
      const stored = localStorage.getItem(KEY);
      if (stored === "light" || stored === "dark") return stored;
    } catch (err) {
      /* storage blocked */
    }
    return "system";
  }

  function systemPrefersLight() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: light)").matches
    );
  }

  function effective() {
    if (state === "light" || state === "dark") return state;
    return systemPrefersLight() ? "light" : "dark";
  }

  function apply() {
    const eff = effective();
    document.documentElement.setAttribute("data-theme", eff);
    const scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute("content", eff);
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", BG[eff]);
    const button = document.getElementById("theme-toggle");
    if (button) {
      button.dataset.state = state;
      button.title = "Theme: " + state + (state === "system" ? " (follows the OS)" : "");
    }
  }

  function store(next) {
    try {
      if (next === "system") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch (err) {
      /* keep the choice for this tab only */
    }
  }

  function cycle() {
    state = ORDER[(ORDER.indexOf(state) + 1) % ORDER.length];
    store(state);
    apply();
    return state;
  }

  const query =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: light)")
      : null;
  if (query && typeof query.addEventListener === "function") {
    query.addEventListener("change", () => {
      if (state === "system") apply();
    });
  }

  apply();
  window.rmsTheme = {
    apply,
    cycle,
    state: () => state,
  };
})();
