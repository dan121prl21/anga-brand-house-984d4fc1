import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  MAX_PHOTOS_PER_GROUP,
  MAX_PHOTO_BYTES,
  photoGroups,
  photoMimeTypes,
  pruneDetails,
} from "@/data/quote-details";
import type { Json } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isAdmin } from "@/lib/admin.server";
import { notifyQuote, storedQuoteAsSubmission } from "@/lib/quote-email.server";
import { QUOTE_PHOTO_BUCKET, linkPhotos, photoPath } from "@/lib/quotes.server";
import { pruneSpecific } from "@/data/specific-details";
import { quoteSchema } from "@/lib/validations/quote";

const uploadRequestSchema = z.object({
  request_id: z.uuid(),
  files: z
    .array(
      z.object({
        group: z.enum(photoGroups),
        type: z.enum(photoMimeTypes),
        size: z.number().int().positive().max(MAX_PHOTO_BYTES),
      }),
    )
    .min(1)
    .max(MAX_PHOTOS_PER_GROUP * photoGroups.length),
});

/**
 * Gives the quote form one single-use upload address per photo, inside the private folder of
 * this request. The photos are never public: only administrators can open them afterwards.
 */
export const createPhotoUploads = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => uploadRequestSchema.parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const uploads: { path: string; token: string }[] = [];
    for (const file of data.files) {
      const path = photoPath(data.request_id, file.type);
      if (!path) return { ok: false as const };
      const { data: signed, error } = await supabaseAdmin.storage
        .from(QUOTE_PHOTO_BUCKET)
        .createSignedUploadUrl(path);
      if (error || !signed) {
        console.error("[ANGA] Photo upload could not be prepared:", error?.message);
        return { ok: false as const };
      }
      uploads.push({ path: signed.path, token: signed.token });
    }
    return { ok: true as const, uploads };
  });

export const submitQuote = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => quoteSchema.parse(data))
  .handler(async ({ data }) => {
    // Honeypot field: a person never fills it. Answer as accepted and store nothing.
    if (data.website) return { ok: true as const, id: "accepted", reference: null, notified: false };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // The form sends one id per request, so a repeated send of the same request is stored once.
    const id = data.request_id ?? crypto.randomUUID();
    const stored = pruneDetails(data.details, data.selected_services);
    const { error } = await supabaseAdmin.from("quotes").insert({
      id,
      full_name: data.full_name,
      company: data.company || null,
      email: data.email,
      phone: data.phone,
      category: data.category,
      service: data.service,
      selected_services: data.selected_services.map(
        (item): Json => ({
          id: item.id,
          category: item.category,
          tasks: [...item.tasks],
        }),
      ),
      details: stored,
      location: data.location,
      space_size: data.space_size || null,
      frequency: data.frequency,
      preferred_date: data.preferred_date || null,
      requested_tasks: data.requested_tasks,
      message: data.message,
      language: data.language,
      consent_at: new Date().toISOString(),
      extras: data.extras,
      extras_details: pruneSpecific(data.extras_details, data.extras),
      client_type: data.client_type,
    });
    const duplicate = error?.code === "23505";
    if (error && !duplicate) {
      console.error("[ANGA] Quote could not be saved:", error.message);
      return { ok: false as const, error: "save_failed" };
    }
    // The confirmation is shown only once the stored request has been read back.
    const { data: saved, error: readError } = await supabaseAdmin
      .from("quotes")
      .select("id, reference")
      .eq("id", id)
      .maybeSingle();
    if (readError || !saved?.reference) {
      console.error("[ANGA] Stored quote could not be confirmed");
      return { ok: false as const, error: "save_failed" };
    }
    // Already stored by an earlier send of this same request: nothing is sent twice.
    if (duplicate) return { ok: true as const, id, reference: saved.reference, notified: false };

    const photoCount = await linkPhotos(supabaseAdmin, id, data.photos);
    const notified = await sendQuoteNotification(
      supabaseAdmin,
      id,
      saved.reference,
      { ...data, company: data.company || null, space_size: data.space_size || null, preferred_date: data.preferred_date || null, details: stored },
      photoCount,
    );
    return { ok: true as const, id, reference: saved.reference, notified };
  });

type Admin = typeof import("@/integrations/supabase/client.server").supabaseAdmin;

/** Sends the notification of a stored request and records the outcome. Never undoes the request. */
async function sendQuoteNotification(
  admin: Admin,
  id: string,
  reference: string,
  data: Parameters<typeof notifyQuote>[1],
  photoCount: number,
  attempts = 1,
): Promise<boolean> {
  let notified = false;
  let failure: string | null = null;
  try {
    notified = await notifyQuote(id, data, photoCount, reference);
    if (!notified) failure = "The notification was not accepted by the mail service.";
  } catch (cause) {
    failure = cause instanceof Error ? cause.message.slice(0, 300) : "Unknown error";
  }
  const { error } = await admin
    .from("quotes")
    .update({
      notified,
      notification_status: notified ? "sent" : "failed",
      notification_attempts: attempts,
      notification_last_at: new Date().toISOString(),
      notification_error: failure,
    })
    .eq("id", id);
  if (error) console.error("[ANGA] Notification status update failed");
  return notified;
}

export const MAX_NOTIFICATION_ATTEMPTS = 5;

/** An administrator sends the notification of a stored request again; the request is never duplicated. */
export const retryQuoteNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return { ok: false as const, reason: "forbidden" as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: quote, error } = await supabaseAdmin.from("quotes").select("*").eq("id", data.id).maybeSingle();
    if (error || !quote) return { ok: false as const, reason: "failed" as const };
    if (quote.notification_status === "sent" || quote.notification_status === "delivered" || quote.notification_status === "retry_pending") {
      return { ok: false as const, reason: "busy" as const };
    }
    if (quote.notification_attempts >= MAX_NOTIFICATION_ATTEMPTS) return { ok: false as const, reason: "limit" as const };
    // Claims the retry so two clicks cannot send two emails.
    const { data: claimed } = await supabaseAdmin
      .from("quotes")
      .update({ notification_status: "retry_pending" })
      .eq("id", data.id)
      .eq("notification_status", quote.notification_status)
      .select("id")
      .maybeSingle();
    if (!claimed) return { ok: false as const, reason: "busy" as const };
    const { count } = await supabaseAdmin.from("quote_photos").select("id", { count: "exact", head: true }).eq("quote_id", data.id);
    const sent = await sendQuoteNotification(
      supabaseAdmin,
      data.id,
      quote.reference ?? "",
      storedQuoteAsSubmission(quote),
      count ?? 0,
      quote.notification_attempts + 1,
    );
    return sent ? { ok: true as const } : { ok: false as const, reason: "send_failed" as const };
  });
