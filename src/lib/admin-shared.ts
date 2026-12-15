// Values the admin screens and the server functions share. Safe for the browser.
export const PAGE_SIZE = 20;

export const estimateStatuses = ["draft", "sent", "accepted", "rejected", "cancelled"] as const;
export type EstimateStatus = (typeof estimateStatuses)[number];

export const activityActions = [
  "customer_created",
  "customer_updated",
  "quote_linked",
  "quote_unlinked",
  "estimate_created",
  "estimate_updated",
  "estimate_status",
  "job_created",
  "job_updated",
  "job_cancelled",
] as const;
export type ActivityAction = (typeof activityActions)[number];

export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && uuidPattern.test(value);
}
