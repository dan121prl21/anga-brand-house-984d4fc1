import type { ServiceCategory, ServiceId } from "@/data/services";
import { recordEvent } from "@/lib/events.functions";
import type { AnalyticsEventName, Lang } from "./types";

/** Fire-and-forget usage event; a failure never affects the visitor. */
export function trackEvent(
  name: AnalyticsEventName,
  options: { service?: ServiceId; category?: ServiceCategory; lang?: Lang } = {},
) {
  if (typeof window === "undefined") return;
  const htmlLang = document.documentElement.lang;
  const language: Lang = options.lang ?? (htmlLang === "en" || htmlLang === "es" ? htmlLang : "fr");
  void recordEvent({
    data: {
      event_name: name,
      ...(options.service ? { service: options.service } : {}),
      ...(options.category ? { category: options.category } : {}),
      language,
      path: window.location.pathname.slice(0, 200),
    },
  }).catch(() => undefined);
}
