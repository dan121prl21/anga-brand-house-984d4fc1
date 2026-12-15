import type { createClient } from "@supabase/supabase-js";
import { getRequest } from "@tanstack/react-start/server";
import type { Database } from "@/integrations/supabase/types";
import type { ActivityAction } from "@/lib/admin-shared";

/** The signed-in caller of an admin function: its own database client, so RLS applies. */
export type AdminCaller = {
  supabase: ReturnType<typeof createClient<Database>>;
  userId: string;
  claims?: object;
};

/** Every admin function checks the role on the server, as the signed-in caller. */
export async function isAdmin(context: AdminCaller): Promise<boolean> {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  return !error && data === true;
}

export const forbidden = { ok: false as const, reason: "forbidden" as const };
export const failed = { ok: false as const, reason: "failed" as const };

/** Records who did what. A failed record never undoes the action itself. */
export async function logActivity(
  context: AdminCaller,
  entry: {
    entity: "customer" | "quote" | "estimate" | "job";
    entity_id: string;
    action: ActivityAction;
    customer_id?: string | null;
    detail?: string | null;
  },
): Promise<void> {
  const claims = context.claims;
  const email = claims && "email" in claims && typeof claims.email === "string" ? claims.email : null;
  const { error } = await context.supabase.from("activity_log").insert({
    actor_id: context.userId,
    actor_email: email,
    customer_id: entry.customer_id ?? null,
    entity: entry.entity,
    entity_id: entry.entity_id,
    action: entry.action,
    detail: entry.detail ? entry.detail.slice(0, 500) : null,
  });
  if (error) console.error("[ANGA] Activity could not be recorded:", error.message);
}

/** A value inside a filter: characters with a meaning there match any single character. */
export function likeTerm(value: string): string {
  return value.replace(/[,()%*\\"'`:]/g, "_").trim().slice(0, 120);
}

/** Characters that would change the meaning of a search filter are dropped from the term. */
export function searchTerm(value: string): string {
  return value
    .replace(/[,()%*\\"'`:]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/** The site address the visitor is using, for the link sent by email. */
export function requestOrigin(): string | null {
  const request = getRequest();
  const candidate = request.headers.get("origin") ?? new URL(request.url).origin;
  try {
    const url = new URL(candidate);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    return url.protocol === "https:" || local ? url.origin : null;
  } catch {
    return null;
  }
}
