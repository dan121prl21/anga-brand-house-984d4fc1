import { useSyncExternalStore } from "react";
import {
  MAX_PHOTOS_PER_GROUP,
  MAX_PHOTO_BYTES,
  photoMimeTypes,
  type PhotoGroup,
} from "@/data/quote-details";

// The photos picked for the quote in progress. They live outside the form so a change of language
// or a failed send never loses them; they only reach the server when the request is sent.
export type PhotoItem = {
  id: string;
  group: PhotoGroup;
  file: File;
  type: string;
  preview: string;
  /** Set once the file is in the private bucket, so a retry does not upload it twice. */
  path?: string;
};
export type PhotoRejection = { name: string; reason: "type" | "size" | "limit" };

const EMPTY: PhotoItem[] = [];
let items: PhotoItem[] = EMPTY;
let requestId: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const typeByExtension: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
};

/** The accepted image type of a file; phones sometimes leave the type of a HEIC photo empty. */
export function photoType(file: File): string | null {
  const known: readonly string[] = photoMimeTypes;
  if (known.includes(file.type)) return file.type;
  if (file.type) return null;
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return typeByExtension[extension] ?? null;
}

/** Adds the valid files to a group and reports the ones left out, with the reason. */
export function addPhotos(group: PhotoGroup, files: readonly File[]): PhotoRejection[] {
  const rejected: PhotoRejection[] = [];
  const next = [...items];
  let count = next.filter((item) => item.group === group).length;
  for (const file of files) {
    const type = photoType(file);
    if (!type) {
      rejected.push({ name: file.name, reason: "type" });
    } else if (file.size > MAX_PHOTO_BYTES || file.size === 0) {
      rejected.push({ name: file.name, reason: "size" });
    } else if (count >= MAX_PHOTOS_PER_GROUP) {
      rejected.push({ name: file.name, reason: "limit" });
    } else {
      count += 1;
      next.push({
        id: crypto.randomUUID(),
        group,
        file,
        type,
        preview: URL.createObjectURL(file),
      });
    }
  }
  items = next;
  emit();
  return rejected;
}

export function removePhoto(id: string) {
  const target = items.find((item) => item.id === id);
  if (target) URL.revokeObjectURL(target.preview);
  items = items.filter((item) => item.id !== id);
  emit();
}

export function markUploaded(id: string, path: string) {
  items = items.map((item) => (item.id === id ? { ...item, path } : item));
  emit();
}

export function readPhotos(): PhotoItem[] {
  return items;
}

/** One id per request in progress: it names the photo folder and the stored quote. */
export function currentRequestId(): string {
  requestId ??= crypto.randomUUID();
  return requestId;
}

/** After a request is saved: the next one starts empty, with a new id. */
export function resetRequest() {
  items.forEach((item) => URL.revokeObjectURL(item.preview));
  items = EMPTY;
  requestId = null;
  emit();
}

export function usePhotos(): PhotoItem[] {
  return useSyncExternalStore(
    subscribe,
    () => items,
    () => EMPTY,
  );
}
