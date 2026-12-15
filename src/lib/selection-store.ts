import { useCallback, useSyncExternalStore } from "react";
import type { SelectedService } from "@/data/services";
import { sanitizeSelection } from "@/lib/selection";

// Same key the original site used, so a visitor's in-progress selection survives the update.
const storageKey = "anga-selected-services-v1";
const EMPTY: SelectedService[] = [];

let current: SelectedService[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  loaded = true;
  try {
    const serialized = window.sessionStorage.getItem(storageKey);
    if (serialized) current = sanitizeSelection(JSON.parse(serialized));
  } catch {
    // Storage can be unavailable in private browsing; the in-memory selection still works.
  }
}

function getSnapshot() {
  if (!loaded && typeof window !== "undefined") load();
  return current;
}
function getServerSnapshot() {
  return EMPTY;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readSelection(): SelectedService[] {
  return getSnapshot();
}

export function writeSelection(next: SelectedService[]) {
  current = next;
  loaded = true;
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // See load().
  }
  listeners.forEach((listener) => listener());
}

const noop = () => () => {};

/** The visitor's selection, shared by every step and kept across reloads and language changes. */
export function useSelection() {
  const selection = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // False during server render and hydration, when the stored selection is not readable yet.
  const ready = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const setSelection = useCallback((next: SelectedService[]) => writeSelection(next), []);
  return { selection, setSelection, ready };
}
