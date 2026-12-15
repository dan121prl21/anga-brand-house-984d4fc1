import { useSyncExternalStore } from "react";

// Light or dark appearance. "auto" follows the device and keeps following it while the site is
// open; a manual choice is remembered for the next visits.
export type ThemePreference = "auto" | "light" | "dark";
export type ThemeName = "light" | "dark";
export type ThemeNoticeKind = "auto" | "light" | "dark";
export type ThemeState = {
  preference: ThemePreference;
  resolved: ThemeName;
  /** The last change to announce; the number makes two equal notices in a row distinct. */
  notice: { id: number; kind: ThemeNoticeKind } | null;
};

export const THEME_STORAGE_KEY = "anga-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
const SERVER_STATE: ThemeState = { preference: "auto", resolved: "light", notice: null };

let state: ThemeState = SERVER_STATE;
let started = false;
const listeners = new Set<() => void>();

/** Runs before the page paints, so a dark device never flashes the light theme. */
export const themeBootScript = `(function(){try{var p=localStorage.getItem("${THEME_STORAGE_KEY}");var d=p==="dark"||(p!=="light"&&window.matchMedia("${DARK_QUERY}").matches);document.documentElement.dataset.theme=d?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

export function resolveTheme(preference: ThemePreference, deviceIsDark: boolean): ThemeName {
  if (preference === "auto") return deviceIsDark ? "dark" : "light";
  return preference;
}

function toPreference(value: string | null): ThemePreference {
  return value === "light" || value === "dark" ? value : "auto";
}

function update(next: ThemeState) {
  state = next;
  document.documentElement.dataset["theme"] = next.resolved;
  listeners.forEach((listener) => listener());
}

/** Reads the saved choice and starts following the device. Called once, after the page loads. */
export function startTheme() {
  if (started || typeof window === "undefined") return;
  started = true;
  const device = window.matchMedia(DARK_QUERY);
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // Storage can be unavailable in private browsing: the theme then follows the device.
  }
  const preference = toPreference(saved);
  update({ preference, resolved: resolveTheme(preference, device.matches), notice: null });
  device.addEventListener("change", (event) => {
    if (state.preference !== "auto") return;
    const resolved = resolveTheme("auto", event.matches);
    if (resolved === state.resolved) return;
    update({ ...state, resolved, notice: { id: (state.notice?.id ?? 0) + 1, kind: resolved } });
  });
}

export function setThemePreference(preference: ThemePreference) {
  const resolved = resolveTheme(preference, window.matchMedia(DARK_QUERY).matches);
  try {
    if (preference === "auto") window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // The choice still applies to this visit.
  }
  update({
    preference,
    resolved,
    notice: { id: (state.notice?.id ?? 0) + 1, kind: preference === "auto" ? "auto" : resolved },
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme(): ThemeState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
}
