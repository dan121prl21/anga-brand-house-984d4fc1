import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { serviceCategories, serviceIds } from "@/data/services";

const eventNames = [
  "whatsapp_click",
  "phone_click",
  "quote_cta_click",
  "quote_form_started",
  "quote_submitted",
  "service_category_selected",
  "service_selected",
  "service_removed",
  "selection_summary_opened",
  "quote_selection_completed",
] as const;

const eventSchema = z.object({
  event_name: z.enum(eventNames),
  service: z.enum(serviceIds).optional(),
  category: z.enum(serviceCategories).optional(),
  language: z.enum(["fr", "en", "es"]),
  path: z.string().trim().max(200).startsWith("/"),
});

export const recordEvent = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => eventSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { error } = await supabaseAdmin.from("analytics_events").insert({
        event_name: data.event_name,
        service: data.service ?? null,
        category: data.category ?? null,
        lang: data.language,
        path: data.path,
      });
      if (error) return { ok: true, recorded: false };
    } catch {
      return { ok: true, recorded: false };
    }
    return { ok: true, recorded: true };
  });
