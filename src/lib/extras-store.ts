import { useCallback, useSyncExternalStore } from "react";
import { sanitizeExtras, type ExtraId } from "@/data/extras";

// The specific services the visitor chose, kept beside the main selection across the steps.
const storageKey = "anga-selected-extras-v1";
const EMPTY: ExtraId[] = [];

let current: ExtraId[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function getSnapshot() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      const serialized = window.sessionStorage.getItem(storageKey);
      if (serialized) current = sanitizeExtras(JSON.parse(serialized));
    } catch {
      // Storage can be unavailable; the in-memory selection still works.
    }
  }
  return current;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readExtras(): ExtraId[] {
  return getSnapshot();
}
export function writeExtras(next: ExtraId[]) {
  current = sanitizeExtras(next);
  loaded = true;
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(current));
  } catch {
    // See getSnapshot().
  }
  listeners.forEach((listener) => listener());
}

export function useExtras() {
  const extras = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  const setExtras = useCallback((next: ExtraId[]) => writeExtras(next), []);
  return { extras, setExtras };
}
