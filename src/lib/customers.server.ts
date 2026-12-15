import { likeTerm, type AdminCaller } from "@/lib/admin.server";
import { matchReasons, normalizeEmail, phoneKey, type Identity, type MatchReason } from "@/lib/customer-match";

export type CustomerMatch = {
  id: string;
  full_name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  reasons: MatchReason[];
};

/**
 * Existing customers who may be the same person, each with the reason. Only suggestions: the
 * administrator decides, nothing is merged or linked here. Returns null when the search failed.
 */
export async function findPossibleCustomers(
  supabase: AdminCaller["supabase"],
  identity: Identity,
  excludeId?: string,
): Promise<CustomerMatch[] | null> {
  const filters: string[] = [];
  const email = likeTerm(normalizeEmail(identity.email));
  if (email) filters.push(`email.ilike.${email}`);
  const phone = phoneKey(identity.phone);
  if (phone) filters.push(`phone_digits.like.%${phone}`);
  const name = likeTerm(identity.full_name ?? "");
  if (name) filters.push(`full_name.ilike.${name}`);
  if (filters.length === 0) return [];
  const { data, error } = await supabase
    .from("customers")
    .select("id, full_name, company, email, phone, city")
    .or(filters.join(","))
    .order("created_at", { ascending: true })
    .limit(25);
  if (error) {
    console.error("[ANGA] Customer lookup failed:", error.message);
    return null;
  }
  return data.flatMap((row): CustomerMatch[] => {
    if (row.id === excludeId) return [];
    const reasons = matchReasons(identity, row);
    return reasons.length > 0 ? [{ ...row, reasons }] : [];
  });
}
