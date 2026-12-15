import { useSyncExternalStore } from "react";
import type { Lang } from "@/lib/types";

// The language the visitor last used, kept in a cookie so the bare address and the admin area
// (which have no language in their address) open in it.
const COOKIE = "anga-lang";
const listeners = new Set<() => void>();

export function langFromCookies(cookies: string | undefined): Lang | null {
  const match = cookies?.match(/(?:^|;\s*)anga-lang=(fr|en|es)(?:;|$)/);
  const value = match?.[1];
  return value === "fr" || value === "en" || value === "es" ? value : null;
}

export function rememberLang(lang: Lang) {
  if (typeof document === "undefined") return;
  if (langFromCookies(document.cookie) === lang) return;
  document.cookie = `${COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** For pages without a language in their address: the remembered language, French at first. */
export function usePreferredLang(): Lang {
  return useSyncExternalStore(
    subscribe,
    () => langFromCookies(document.cookie) ?? "fr",
    () => "fr",
  );
}
