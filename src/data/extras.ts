// Additional cleanings a client can add to the main services of a request. This file is the
// catalogue: add or remove an id here and give it its texts in src/i18n/extras.ts.
// ANGA evaluates each request itself: nothing here carries a price or a duration.
export const extraGroups = {
  kitchen: ["oven", "fridge", "appliances"],
  interiors: ["cabinets_inside", "walls_doors", "baseboards"],
  deep: ["deep_bathrooms", "hard_to_reach"],
  special: ["post_move", "post_construction"],
  other: ["basement", "garage"],
} as const;

export type ExtraGroup = keyof typeof extraGroups;
export const extraGroupIds = Object.keys(extraGroups) as ExtraGroup[];
export type ExtraId = (typeof extraGroups)[ExtraGroup][number];

export const extraIds = [
  "oven",
  "fridge",
  "appliances",
  "cabinets_inside",
  "walls_doors",
  "baseboards",
  "deep_bathrooms",
  "hard_to_reach",
  "post_move",
  "post_construction",
  "basement",
  "garage",
] as const satisfies readonly ExtraId[];

export function isExtraId(value: unknown): value is ExtraId {
  return typeof value === "string" && (extraIds as readonly string[]).includes(value);
}

/** Keeps the additional cleanings the catalogue defines, each one once, in catalogue order. */
export function sanitizeExtras(value: unknown): ExtraId[] {
  if (!Array.isArray(value)) return [];
  return extraIds.filter((id) => value.includes(id));
}

export function toggleExtra(selected: readonly ExtraId[], id: ExtraId): ExtraId[] {
  return selected.includes(id)
    ? selected.filter((item) => item !== id)
    : sanitizeExtras([...selected, id]);
}
