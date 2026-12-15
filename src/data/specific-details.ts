import { extraIds, type ExtraId } from "@/data/extras";

// What ANGA needs to know to evaluate each specific service. One definition for the form, the
// server check, the notification and the admin screens. Nothing here carries a price.
export type SpecificField = {
  key: string;
  kind: "number" | "select" | "text";
  options?: readonly string[];
  required: boolean;
};

const count: SpecificField = { key: "count", kind: "number", required: true };
const notes: SpecificField = { key: "notes", kind: "text", required: false };

export const specificFields: Record<ExtraId, readonly SpecificField[]> = {
  oven: [count, notes],
  fridge: [count, notes],
  appliances: [{ key: "list", kind: "text", required: true }, notes],
  cabinets_inside: [
    { key: "scope", kind: "select", options: ["kitchen", "bathroom", "whole_home"], required: true },
    notes,
  ],
  walls_doors: [{ key: "rooms", kind: "number", required: true }, notes],
  baseboards: [
    { key: "coverage", kind: "select", options: ["some_rooms", "whole_home"], required: true },
    notes,
  ],
  deep_bathrooms: [
    count,
    { key: "level", kind: "select", options: ["deep", "heavy_buildup"], required: true },
    notes,
  ],
  hard_to_reach: [{ key: "areas", kind: "text", required: true }],
  post_move: [
    { key: "move_type", kind: "select", options: ["move_in", "move_out"], required: true },
    { key: "property", kind: "select", options: ["house", "apartment", "condo", "commercial"], required: true },
    { key: "bedrooms", kind: "number", required: false },
    notes,
  ],
  post_construction: [
    { key: "space", kind: "select", options: ["house", "apartment", "commercial", "single_room"], required: true },
    { key: "work", kind: "select", options: ["rough", "final", "both"], required: true },
    { key: "area", kind: "text", required: false },
    notes,
  ],
  basement: [
    { key: "size", kind: "select", options: ["small", "medium", "large"], required: true },
    { key: "condition", kind: "select", options: ["finished", "unfinished", "cluttered"], required: true },
    notes,
  ],
  garage: [
    { key: "garage_size", kind: "select", options: ["single", "double", "triple_plus"], required: true },
    { key: "garage_cleaning", kind: "select", options: ["sweep", "wash", "full"], required: true },
    notes,
  ],
};

export type SpecificAnswers = Partial<Record<ExtraId, Record<string, string>>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function answer(details: unknown, id: ExtraId, key: string): string {
  if (!isRecord(details)) return "";
  const group = details[id];
  if (!isRecord(group)) return "";
  const value = group[key];
  return typeof value === "string" ? value.trim() : "";
}

function valid(field: SpecificField, value: string): boolean {
  if (value === "") return !field.required;
  if (field.kind === "select") return (field.options ?? []).includes(value);
  if (field.kind === "number") return /^\d{1,3}$/.test(value) && Number(value) >= 1;
  return true;
}

export type SpecificIssue = { id: ExtraId; key: string };

/** The answers still missing or invalid for the specific services chosen; others are never asked. */
export function specificIssues(details: unknown, chosen: readonly ExtraId[]): SpecificIssue[] {
  return chosen.flatMap((id) =>
    specificFields[id].flatMap((field): SpecificIssue[] =>
      valid(field, answer(details, id, field.key)) ? [] : [{ id, key: field.key }],
    ),
  );
}

/** What is stored: only the chosen services, only their own questions, without empty answers. */
export function pruneSpecific(details: unknown, chosen: readonly ExtraId[]): SpecificAnswers {
  const stored: SpecificAnswers = {};
  for (const id of extraIds) {
    if (!chosen.includes(id)) continue;
    const answers: Record<string, string> = {};
    for (const field of specificFields[id]) {
      const value = answer(details, id, field.key);
      if (value !== "" && valid(field, value)) answers[field.key] = value.slice(0, 500);
    }
    stored[id] = answers;
  }
  return stored;
}
