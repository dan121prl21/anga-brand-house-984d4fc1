import { useSyncExternalStore } from "react";

// A screen can change without a new address (the quote form becoming its confirmation).
// Announcing it shows the same loading cover a real navigation shows.
let changes = 0;
const listeners = new Set<() => void>();

export function announceScreenChange() {
  changes += 1;
  listeners.forEach((listener) => listener());
}

export function useScreenChanges() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => changes,
    () => 0,
  );
}
