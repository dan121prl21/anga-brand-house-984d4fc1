import type { PhotoGroup } from "@/data/quote-details";

export const QUOTE_PHOTO_BUCKET = "quote-photos";

const extensionByType: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
};

/** Where a new photo of a request goes: one private folder per request. */
export function photoPath(requestId: string, type: string): string | null {
  const extension = extensionByType[type];
  return extension ? `${requestId}/${crypto.randomUUID()}.${extension}` : null;
}

export type SubmittedPhoto = { group: PhotoGroup; path: string; name: string; size: number };

type Admin = typeof import("@/integrations/supabase/client.server").supabaseAdmin;

/** Links to the quote only the photos that really reached the private bucket. */
export async function linkPhotos(
  admin: Admin,
  quoteId: string,
  photos: readonly SubmittedPhoto[],
): Promise<number> {
  if (photos.length === 0) return 0;
  const { data: stored, error } = await admin.storage
    .from(QUOTE_PHOTO_BUCKET)
    .list(quoteId, { limit: 100 });
  if (error) {
    console.error("[ANGA] Photos could not be listed:", error.message);
    return 0;
  }
  const names = new Set(stored.map((file) => `${quoteId}/${file.name}`));
  const rows = photos
    .filter((photo) => names.has(photo.path))
    .map((photo) => ({
      quote_id: quoteId,
      service_group: photo.group,
      storage_path: photo.path,
      file_name: photo.name,
      size_bytes: photo.size,
    }));
  if (rows.length === 0) return 0;
  const { error: insertError } = await admin.from("quote_photos").insert(rows);
  if (insertError) {
    console.error("[ANGA] Photos could not be linked:", insertError.message);
    return 0;
  }
  return rows.length;
}
