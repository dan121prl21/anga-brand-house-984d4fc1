import { notifyOwner } from "@lovable.dev/email-js";
import { serviceLabels } from "@/data/services";
import { content } from "@/i18n/content";
import { frequencies, type Frequency, type SelectedService, type TaskId } from "@/data/services";
import { detailSections } from "@/lib/detail-labels";
import { isTaskId, sanitizeSelection } from "@/lib/selection";
import { specificSections } from "@/lib/specific-labels";
import type { Lang } from "@/lib/types";

/** What a notification needs from a request, whether it was just sent or read back from storage. */
export type NotifyData = {
  full_name: string;
  company: string | null;
  email: string;
  phone: string;
  location: string;
  selected_services: SelectedService[];
  requested_tasks: TaskId[];
  space_size: string | null;
  frequency: Frequency;
  preferred_date: string | null;
  language: Lang;
  /** Already reduced to the answers of the services chosen. */
  details: unknown;
  extras: readonly string[];
  extras_details: unknown;
  message: string;
};

/** A stored request in the shape the notification uses. */
export function storedQuoteAsSubmission(row: {
  full_name: string; company: string | null; email: string; phone: string; location: string;
  selected_services: unknown; requested_tasks: string[]; space_size: string | null; frequency: string | null;
  preferred_date: string | null; language: string; details: unknown; extras: string[]; extras_details: unknown; message: string;
}): NotifyData {
  return {
    full_name: row.full_name,
    company: row.company,
    email: row.email,
    phone: row.phone,
    location: row.location,
    selected_services: sanitizeSelection(row.selected_services),
    requested_tasks: row.requested_tasks.filter(isTaskId),
    space_size: row.space_size,
    frequency: frequencies.find((item) => item === row.frequency) ?? "tbd",
    preferred_date: row.preferred_date,
    language: row.language === "en" || row.language === "es" ? row.language : "fr",
    details: row.details,
    extras: row.extras,
    extras_details: row.extras_details,
    message: row.message,
  };
}

function escapeHtml(value: string) {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => map[character] ?? character);
}

function quoteFields(data: NotifyData, photoCount: number, reference: string): [string, string][] {
  const copy = content[data.language];
  const serviceSummary = data.selected_services.map((selection) => {
    const category = copy.categories[selection.category];
    const serviceLabel = serviceLabels[data.language][selection.id];
    const tasks = selection.tasks.map((task) => copy.taskLabels[task]).join(", ");
    return `${category} — ${serviceLabel}${tasks ? ` (${tasks})` : ""}`;
  });
  return [
    ["Reference", reference || "—"],
    ["Name", data.full_name],
    ["Company", data.company || "—"],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Location", data.location],
    ["Services", serviceSummary.join("\n") || "—"],
    ...specificSections(data.language, data.extras, data.extras_details).map(
      (section): [string, string] => [
        section.title,
        section.lines.map((line) => `${line.label}: ${line.value}`).join("\n") || "✓",
      ],
    ),
    [
      "Categories",
      [
        ...new Set(data.selected_services.map((selection) => copy.categories[selection.category])),
      ].join(", "),
    ],
    ["Tasks", data.requested_tasks.map((task) => copy.taskLabels[task]).join(", ") || "—"],
    ["Size", data.space_size || "—"],
    ["Frequency", copy.form.frequencyOptions[data.frequency]],
    ["Date", data.preferred_date || "—"],
    ["Language", data.language],
    ...detailSections(data.language, data.details).map(
      (section): [string, string] => [
        section.title,
        section.lines.map((line) => `${line.label}: ${line.value}`).join("\n"),
      ],
    ),
    ["Photos", photoCount > 0 ? `${photoCount} (see the admin panel)` : "—"],
    ["Message", data.message],
  ];
}

/**
 * Tells the business about a stored quote. Uses the business's own Resend account when its
 * secrets are set (as the original site did), otherwise the Lovable owner notification.
 */
export async function notifyQuote(
  id: string,
  data: NotifyData,
  photoCount = 0,
  reference = "",
): Promise<boolean> {
  const fields = quoteFields(data, photoCount, reference);
  const subject = `ANGA quote request ${reference} · ${data.full_name}`.replace("  ", " ");
  const resendKey = process.env["RESEND_API_KEY"];
  const from = process.env["RESEND_FROM_EMAIL"];
  const recipients = [
    process.env["QUOTE_NOTIFY_EMAIL"],
    process.env["QUOTE_NOTIFY_EMAIL_2"],
    process.env["QUOTE_NOTIFY_EMAIL_3"],
  ].filter((email): email is string => Boolean(email?.trim()));

  if (resendKey && from && recipients.length > 0) {
    try {
      const html = `<h2>New ANGA quote request</h2>${fields
        .map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`)
        .join("")}`;
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: recipients, reply_to: data.email, subject, html }),
      });
      if (response.ok) return true;
      console.error("[ANGA] Notification delivery failed");
    } catch {
      console.error("[ANGA] Notification delivery failed");
    }
    return false;
  }

  const result = await notifyOwner(
    {
      subject: `New ANGA quote request ${reference}`.trim(),
      text: fields.map(([label, value]) => `${label}: ${value}`).join("\n"),
      replyTo: data.email,
    },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `quote-${id}-${Date.now()}` },
  );
  return result.sent;
}
