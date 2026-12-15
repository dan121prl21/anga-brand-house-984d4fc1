import { sanitizeExtras, type ExtraId } from "@/data/extras";
import { specificFields } from "@/data/specific-details";
import { extras as extrasCopy } from "@/i18n/extras";
import { specific } from "@/i18n/specific";
import type { Lang } from "@/lib/types";

export type SpecificSection = { id: ExtraId; title: string; lines: { label: string; value: string }[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function specificLabel(lang: Lang, id: ExtraId): string {
  return extrasCopy[lang].items[id].label;
}

/** The specific services of a request with their answers, readable in the given language. */
export function specificSections(lang: Lang, chosen: unknown, details: unknown): SpecificSection[] {
  const copy = specific[lang];
  return sanitizeExtras(chosen).map((id) => {
    const answers = isRecord(details) && isRecord(details[id]) ? details[id] : {};
    const lines = specificFields[id].flatMap((field) => {
      const value = answers[field.key];
      if (typeof value !== "string" || value.trim() === "") return [];
      const shown = field.kind === "select" ? (copy.options[value] ?? value) : value;
      return [{ label: copy.fields[field.key] ?? field.key, value: shown }];
    });
    return { id, title: specificLabel(lang, id), lines };
  });
}
