// Agenda rules: which programmed times collide, and the dates each calendar view covers.

export const jobKinds = ["job", "appointment", "block"] as const;
export type JobKind = (typeof jobKinds)[number];
export const jobStatuses = ["scheduled", "confirmed", "in_progress", "completed", "cancelled"] as const;
export type JobStatus = (typeof jobStatuses)[number];

export type Slot = {
  id?: string;
  kind: string;
  title: string;
  starts_at: string;
  ends_at: string;
  status: string;
  employee_ids: readonly string[];
};
export type Conflict = { slot: Slot; reason: "blocked" | "employee"; employee_ids: string[] };

export function overlaps(a: Pick<Slot, "starts_at" | "ends_at">, b: Pick<Slot, "starts_at" | "ends_at">): boolean {
  return Date.parse(a.starts_at) < Date.parse(b.ends_at) && Date.parse(b.starts_at) < Date.parse(a.ends_at);
}

/** A block with nobody assigned closes the time for the whole company. */
function isCompanyBlock(slot: Slot): boolean {
  return slot.kind === "block" && slot.employee_ids.length === 0;
}

/**
 * The programmed times that collide with a candidate: a blocked time, or the same employee in two
 * places at once. Cancelled entries never collide; two jobs with different staff can share a time.
 */
export function findConflicts(candidate: Slot, others: readonly Slot[]): Conflict[] {
  if (candidate.status === "cancelled") return [];
  return others.flatMap((slot): Conflict[] => {
    if (slot.status === "cancelled" || (candidate.id && slot.id === candidate.id)) return [];
    if (!overlaps(candidate, slot)) return [];
    if (isCompanyBlock(slot) || isCompanyBlock(candidate)) return [{ slot, reason: "blocked", employee_ids: [] }];
    const shared = candidate.employee_ids.filter((id) => slot.employee_ids.includes(id));
    return shared.length > 0 ? [{ slot, reason: "employee", employee_ids: shared }] : [];
  });
}

/** What keeps one employee busy during a time range. */
export function employeeBusy(
  employeeId: string,
  range: Pick<Slot, "starts_at" | "ends_at">,
  others: readonly Slot[],
  excludeId?: string,
): Slot[] {
  return others.filter(
    (slot) =>
      slot.status !== "cancelled" &&
      slot.id !== excludeId &&
      overlaps(range, slot) &&
      (slot.employee_ids.includes(employeeId) || isCompanyBlock(slot)),
  );
}

export const agendaViews = ["month", "week", "day"] as const;
export type AgendaView = (typeof agendaViews)[number];

const pad = (value: number) => String(value).padStart(2, "0");
export function toYmd(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function isYmd(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00`));
}
/** Local midnight of a calendar day. */
export function fromYmd(value: string): Date {
  const [year = 1970, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** The days a view shows, weeks starting on Sunday; `to` is the day after the last one. */
export function viewRange(view: AgendaView, day: string): { from: Date; to: Date } {
  const date = fromYmd(day);
  if (view === "day") return { from: date, to: addDays(date, 1) };
  if (view === "week") {
    const from = addDays(date, -date.getDay());
    return { from, to: addDays(from, 7) };
  }
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const from = addDays(first, -first.getDay());
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { from, to: addDays(last, 7 - last.getDay()) };
}
export function daysBetween(from: Date, to: Date): Date[] {
  const days: Date[] = [];
  for (let day = from; day < to; day = addDays(day, 1)) days.push(day);
  return days;
}
/** Moves the shown date one view backwards or forwards. */
export function shiftDay(view: AgendaView, day: string, direction: 1 | -1): string {
  const date = fromYmd(day);
  if (view === "month") return toYmd(new Date(date.getFullYear(), date.getMonth() + direction, 1));
  return toYmd(addDays(date, direction * (view === "week" ? 7 : 1)));
}
/** Minutes between two moments, for showing a duration. */
export function durationMinutes(startsAt: string, endsAt: string): number {
  return Math.round((Date.parse(endsAt) - Date.parse(startsAt)) / 60000);
}
