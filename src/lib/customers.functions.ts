import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PAGE_SIZE } from "@/lib/admin-shared";
import { failed, forbidden, isAdmin, logActivity, searchTerm } from "@/lib/admin.server";
import { findPossibleCustomers } from "@/lib/customers.server";

const text = (max: number) => z.string().trim().max(max).default("");

export const listCustomers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        q: z.string().max(200).default(""),
        type: z.enum(["", "new", "recurring"]).default(""),
        page: z.number().int().min(1).max(10_000).default(1),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    let query = context.supabase.from("customer_overview").select("*", { count: "exact" });
    const term = searchTerm(data.q);
    if (term) {
      const pattern = `%${term}%`;
      query = query.or(
        `full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern},company.ilike.${pattern}`,
      );
    }
    if (data.type) query = query.eq("is_recurring", data.type === "recurring");
    const from = (data.page - 1) * PAGE_SIZE;
    const { data: rows, count, error } = await query
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (error) {
      console.error("[ANGA] Customer list failed:", error.message);
      return failed;
    }
    return { ok: true as const, rows, total: count ?? rows.length };
  });

export const getCustomer = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ id: z.uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    const db = context.supabase;
    const [customer, quotes, estimates, jobs, activity] = await Promise.all([
      db.from("customers").select("*").eq("id", data.id).maybeSingle(),
      db
        .from("quotes")
        .select("id, reference, created_at, status, selected_services, preferred_date")
        .eq("customer_id", data.id)
        .order("created_at", { ascending: false })
        .limit(100),
      db
        .from("estimates")
        .select("id, number, issue_date, status, total, currency, quote_id")
        .eq("customer_id", data.id)
        .order("number", { ascending: false })
        .limit(100),
      db
        .from("jobs")
        .select("id, kind, title, starts_at, ends_at, status")
        .eq("customer_id", data.id)
        .order("starts_at", { ascending: false })
        .limit(100),
      db
        .from("activity_log")
        .select("id, created_at, actor_email, entity, action, detail")
        .eq("customer_id", data.id)
        .order("created_at", { ascending: false })
        .limit(60),
    ]);
    if (customer.error || quotes.error || estimates.error || jobs.error || activity.error) return failed;
    if (!customer.data) return { ok: false as const, reason: "not_found" as const };
    const activeJobs = jobs.data.filter((job) => job.kind !== "block" && job.status !== "cancelled").length;
    return {
      ok: true as const,
      customer: customer.data,
      quotes: quotes.data,
      estimates: estimates.data,
      jobs: jobs.data,
      activity: activity.data,
      recurring: quotes.data.length >= 2 || activeJobs >= 2,
    };
  });

const customerSchema = z.object({
  id: z.uuid().optional(),
  full_name: z.string().trim().min(2).max(120),
  company: text(160),
  email: z.union([z.literal(""), z.string().trim().max(254).pipe(z.email())]).default(""),
  phone: text(40),
  address: text(300),
  city: text(200),
  language: z.enum(["fr", "en", "es"]).default("fr"),
  notes: text(3000),
  // Set once the administrator has seen the possible duplicates and still wants a new customer.
  confirm: z.boolean().default(false),
  link_quote_id: z.uuid().optional(),
});

export const saveCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => customerSchema.parse(data))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    const db = context.supabase;
    const fields = {
      full_name: data.full_name,
      company: data.company || null,
      email: data.email.toLowerCase() || null,
      phone: data.phone || null,
      address: data.address || null,
      city: data.city || null,
      language: data.language,
      notes: data.notes || null,
    };
    if (data.id) {
      const { data: row, error } = await db.from("customers").update(fields).eq("id", data.id).select("id").maybeSingle();
      if (error || !row) return failed;
      await logActivity(context, { entity: "customer", entity_id: row.id, customer_id: row.id, action: "customer_updated" });
      return { ok: true as const, id: row.id };
    }
    if (!data.confirm) {
      const matches = await findPossibleCustomers(db, fields);
      if (matches === null) return failed;
      if (matches.length > 0) return { ok: false as const, reason: "duplicates" as const, matches };
    }
    const { data: created, error } = await db
      .from("customers")
      .insert({ ...fields, created_by: context.userId })
      .select("id")
      .single();
    if (error) {
      console.error("[ANGA] Customer could not be saved:", error.message);
      return failed;
    }
    await logActivity(context, { entity: "customer", entity_id: created.id, customer_id: created.id, action: "customer_created" });
    if (data.link_quote_id) {
      const { data: quote } = await db
        .from("quotes")
        .update({ customer_id: created.id })
        .eq("id", data.link_quote_id)
        .select("id, reference")
        .maybeSingle();
      if (quote) {
        await logActivity(context, { entity: "quote", entity_id: quote.id, customer_id: created.id, action: "quote_linked", detail: quote.reference });
      }
    }
    return { ok: true as const, id: created.id };
  });

/** The customer of a request, or the existing customers who may be the same person. */
export const getQuoteCustomer = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => z.object({ quote_id: z.uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    const db = context.supabase;
    const { data: quote, error } = await db
      .from("quotes")
      .select("id, full_name, email, phone, customer_id")
      .eq("id", data.quote_id)
      .maybeSingle();
    if (error || !quote) return failed;
    if (quote.customer_id) {
      const { data: linked, error: linkedError } = await db
        .from("customers")
        .select("id, full_name, company, email, phone, city")
        .eq("id", quote.customer_id)
        .maybeSingle();
      if (linkedError) return failed;
      if (linked) return { ok: true as const, linked, suggestions: [] };
    }
    const suggestions = await findPossibleCustomers(db, quote);
    if (suggestions === null) return failed;
    return { ok: true as const, linked: null, suggestions };
  });

/** Links a request to a customer the administrator chose, or removes the link. */
export const linkQuoteCustomer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ quote_id: z.uuid(), customer_id: z.uuid().nullable() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    if (!(await isAdmin(context))) return forbidden;
    const db = context.supabase;
    const { data: before, error: readError } = await db
      .from("quotes")
      .select("id, reference, customer_id")
      .eq("id", data.quote_id)
      .maybeSingle();
    if (readError || !before) return failed;
    const { data: updated, error } = await db
      .from("quotes")
      .update({ customer_id: data.customer_id })
      .eq("id", data.quote_id)
      .select("id")
      .maybeSingle();
    if (error || !updated) return failed;
    const customerId = data.customer_id ?? before.customer_id;
    if (customerId) {
      await logActivity(context, {
        entity: "quote",
        entity_id: before.id,
        customer_id: customerId,
        action: data.customer_id ? "quote_linked" : "quote_unlinked",
        detail: before.reference,
      });
    }
    return { ok: true as const };
  });
