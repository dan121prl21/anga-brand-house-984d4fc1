// How a possible duplicate customer is recognised. These are only suggestions shown to the
// administrator: two people are never merged or linked automatically because they share a name,
// an email or a phone number.

export type MatchReason = "email" | "phone" | "name";
export type Identity = { full_name?: string | null; email?: string | null; phone?: string | null };

export function normalizeEmail(value: string | null | undefined): string {
  return (value ?? "").trim().toLowerCase();
}
export function phoneDigits(value: string | null | undefined): string {
  return (value ?? "").replace(/\D/g, "");
}
/** The national part of a phone number: its last ten digits, when it has at least seven. */
export function phoneKey(value: string | null | undefined): string {
  const digits = phoneDigits(value);
  return digits.length >= 7 ? digits.slice(-10) : "";
}
export function normalizeName(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Why two records may be the same person; an empty list means nothing in common. */
export function matchReasons(a: Identity, b: Identity): MatchReason[] {
  const reasons: MatchReason[] = [];
  const email = normalizeEmail(a.email);
  if (email && email === normalizeEmail(b.email)) reasons.push("email");
  const phone = phoneKey(a.phone);
  if (phone && phone === phoneKey(b.phone)) reasons.push("phone");
  const name = normalizeName(a.full_name);
  if (name && name === normalizeName(b.full_name)) reasons.push("name");
  return reasons;
}
