import { details } from "@/i18n/details";
import type { QuoteDetails } from "@/data/quote-details";
import { serviceCategories, type ServiceCategory } from "@/data/services";
import type { Lang } from "@/lib/types";

export type DetailLine = { label: string; value: string };
export type DetailSection = { group: ServiceCategory; title: string; lines: DetailLine[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * The answered questions of a quote as readable lines, in the given language. Accepts the form's
 * answers or what the database stores; unanswered questions and unknown keys are left out.
 */
export function detailSections(lang: Lang, value: unknown): DetailSection[] {
  if (!isRecord(value)) return [];
  const copy = details[lang];
  return serviceCategories.flatMap((group): DetailSection[] => {
    const answers = value[group];
    if (!isRecord(answers)) return [];
    const labels: Record<string, string> = copy.fields[group satisfies keyof QuoteDetails];
    const lines = Object.entries(labels).flatMap(([field, label]): DetailLine[] => {
      const answer = answers[field];
      const options = copy.options[`${group}.${field}`];
      const show = (item: unknown) =>
        typeof item === "string" ? (options?.[item] ?? item).trim() : "";
      const text = Array.isArray(answer)
        ? answer.map(show).filter(Boolean).join(", ")
        : show(answer);
      return text ? [{ label, value: text }] : [];
    });
    return lines.length > 0 ? [{ group, title: copy.groupTitles[group], lines }] : [];
  });
}
