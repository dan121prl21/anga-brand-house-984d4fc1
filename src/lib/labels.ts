import { serviceLabels, type QuoteCategory} from "@/data/services";
import { content } from "@/i18n/content";
import {
  isServiceId,
  isTaskId,
  isTaskSpace,
  sanitizeSelection,
  summaryItems,
  type OptionId,
  type SpaceId,
} from "@/lib/selection";
import type { Lang } from "@/lib/types";

export function categoryLabel(lang: Lang, category: QuoteCategory): string {
  const copy = content[lang];
  return category === "specialized" ? copy.specializedCategory : copy.categories[category];
}
export function categoryDescription(lang: Lang, category: QuoteCategory): string {
  const copy = content[lang];
  return category === "specialized"
    ? copy.specializedDescription
    : copy.categoryDescriptions[category];
}
export function spaceLabel(lang: Lang, space: SpaceId): string {
  return isTaskSpace(space) ? serviceLabels[lang][space] : content[lang].categories[space];
}
export function spaceDescription(lang: Lang, space: SpaceId): string {
  const copy = content[lang];
  return isTaskSpace(space) ? copy.serviceDescriptions[space] : copy.categoryDescriptions[space];
}
export function optionLabel(lang: Lang, space: SpaceId, option: OptionId): string {
  if (isTaskSpace(space)) return isTaskId(option) ? content[lang].taskLabels[option] : "";
  return isServiceId(option) ? serviceLabels[lang][option] : "";
}
export function optionDescription(lang: Lang, space: SpaceId, option: OptionId): string | null {
  return isTaskSpace(space) || !isServiceId(option) ? null : content[lang].serviceDescriptions[option];
}

/** The services of a request, one line per type of space. */
export function serviceLines(lang: Lang, selected: unknown): { title: string; items: string }[] {
  const groups = new Map<string, string[]>();
  for (const item of summaryItems(sanitizeSelection(selected))) {
    const title = `${categoryLabel(lang, item.category)} · ${spaceLabel(lang, item.space)}`;
    groups.set(title, [...(groups.get(title) ?? []), optionLabel(lang, item.space, item.option)]);
  }
  return [...groups].map(([title, items]) => ({ title, items: items.join(", ") }));
}
