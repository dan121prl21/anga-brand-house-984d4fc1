import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { serviceCategories } from "@/data/services";
import { quoteStatuses } from "@/i18n/admin";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { failed, forbidden, isAdmin, requestOrigin, searchTerm } from "@/lib/admin.server";
import { QUOTE_PHOTO_BUCKET } from "@/lib/quotes.server";

export const ADMIN_PAGE_SIZE = 20;

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await isAdmin(context))) return forbidden;
    const count = async (status?: (typeof quoteStatuses)[number]) => {
      const query = context.supabase.from("quotes").select("id", { count: "exact", head: true });
      const { count: total, error } = await (status ? query.eq("status", status) : query);
      return error ? null : (total ?? 0);
    };
    const [total, ...byStatus] = await Promise.all([count(), ...quoteStatuses.map(count)]);
    if (total === null || byStatus.some((value) => value === null)) return failed;
    const counts: Record<string, number> = { total };
    quoteStatuses.forEach((status, index) => {
      counts[status] = byStatus[index] ?? 0;
    });
    return { ok: true as const, counts };
  });

const listSchema = z.object({
  q: z.string().max(200).default(""),
  status: z.union([z.literal(""), z.enum(quoteStatuses)]).default(""),
  service: z.union([z.literal(""), z.enum(serviceCategories)]).default(""),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.number().int().min(1).max(10_000).default(1),
});

export const listAdminQuotes = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => listSchema.parse(data))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    let query = context.supabase
      .from("quotes")
      .select("id, created_at, full_name, company, email, phone, location, status, selected_services", {
        count: "exact",
      });
    const term = searchTerm(data.q);
    if (term) {
      const pattern = `%${term}%`;
      query = query.or(
        `full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern},company.ilike.${pattern}`,
      );
    }
    if (data.status) query = query.eq("status", data.status);
    if (data.service) query = query.contains("selected_services", JSON.stringify([{ category: data.service }]));
    const from = (data.page - 1) * ADMIN_PAGE_SIZE;
    const { data: rows, count, error } = await query
      .order("created_at", { ascending: data.sort === "oldest" })
      .order("id", { ascending: true })
      .range(from, from + ADMIN_PAGE_SIZE - 1);
    if (error) {
      console.error("[ANGA] Admin list failed:", error.message);
      return failed;
    }
    return { ok: true as const, rows, total: count ?? rows.length };
  });

export const getAdminQuote = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    const { data: quote, error } = await context.supabase
      .from("quotes")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (error) return failed;
    if (!quote) return { ok: false as const, reason: "not_found" as const };
    const { data: photoRows, error: photoError } = await context.supabase
      .from("quote_photos")
      .select("id, service_group, storage_path, file_name")
      .eq("quote_id", data.id)
      .order("created_at", { ascending: true });
    if (photoError) return failed;

    // The files are private: the caller is a verified administrator, so short-lived links are
    // made for this view only.
    let photos: { id: string; group: string; name: string; url: string }[] = [];
    if (photoRows.length > 0) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: signed } = await supabaseAdmin.storage
        .from(QUOTE_PHOTO_BUCKET)
        .createSignedUrls(
          photoRows.map((row) => row.storage_path),
          60 * 30,
        );
      photos = photoRows.flatMap((row, index) => {
        const url = signed?.[index]?.signedUrl;
        return url ? [{ id: row.id, group: row.service_group, name: row.file_name, url }] : [];
      });
    }
    return { ok: true as const, quote, photos, photoCount: photoRows.length };
  });

export const setQuoteStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ id: z.uuid(), status: z.enum(quoteStatuses) }).parse(data),
  )
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    const { data: updated, error } = await context.supabase
      .from("quotes")
      .update({ status: data.status })
      .eq("id", data.id)
      .select("id")
      .maybeSingle();
    if (error || !updated) return failed;
    return { ok: true as const };
  });

/**
 * Sends an access link to an authorised administrator email: an invitation the first time, a
 * password reset afterwards. The answer is the same for any email, so it reveals nothing.
 */
export const requestAdminAccess = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ email: z.string().trim().toLowerCase().max(254).pipe(z.email()) }).parse(data),
  )
  .handler(async ({ data }) => {
    const origin = requestOrigin();
    if (!origin) return { ok: false as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: allowed, error } = await supabaseAdmin
      .from("admin_emails")
      .select("email")
      .eq("email", data.email)
      .maybeSingle();
    if (error) return { ok: false as const };
    if (!allowed) return { ok: true as const };

    const redirectTo = `${origin}/admin/set-password`;
    const invited = await supabaseAdmin.auth.admin.inviteUserByEmail(data.email, { redirectTo });
    if (!invited.error) return { ok: true as const };

    // The account already exists: send a password reset instead.
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return { ok: false as const };
    const publicClient = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
            headers.delete("Authorization");
          }
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const reset = await publicClient.auth.resetPasswordForEmail(data.email, { redirectTo });
    if (reset.error) {
      console.error("[ANGA] Admin access link failed:", reset.error.message);
      return { ok: false as const };
    }
    return { ok: true as const };
  });
