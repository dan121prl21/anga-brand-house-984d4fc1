import type { SelectedService, ServiceCategory } from "@/data/services";

// Extra answers the quote form asks for, depending on the services chosen. ANGA evaluates each
// request itself: nothing here computes a price.
export const cleaningTypes = [
  "regular",
  "deep",
  "pre_move",
  "post_move",
  "post_construction",
] as const;
export const dwellings = ["house", "apartment"] as const;
export const houseStories = ["one", "two", "three_plus"] as const;
export const residentialExtras = ["oven", "fridge", "cabinets"] as const;
export const commercialSpaces = ["office", "supermarket", "other"] as const;
export const schedules = ["business_hours", "after_hours", "flexible"] as const;
export const windowTypes = [
  "sliding",
  "casement",
  "fixed",
  "bay",
  "storefront",
  "skylight",
  "other",
] as const;
export const windowHeights = ["ground", "second", "third_plus"] as const;
export const windowSizes = ["small", "medium", "large", "mixed"] as const;
export const accessLevels = ["easy", "obstacles", "ladder", "unknown"] as const;
export const gutterStories = ["one", "two", "three_plus"] as const;

export const photoGroups = ["commercial", "windows", "gutters", "extras"] as const;
export type PhotoGroup = (typeof photoGroups)[number];

export const MAX_PHOTOS_PER_GROUP = 6;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const photoMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;
export const photoExtensions = ["jpg", "jpeg", "png", "webp", "heic", "heif"] as const;

type Choice<T extends readonly string[]> = T[number] | "";

export type QuoteDetails = {
  residential: {
    cleaning_type: Choice<typeof cleaningTypes>;
    dwelling: Choice<typeof dwellings>;
    /** Floors of the house; asked for houses only. */
    stories: Choice<typeof houseStories>;
    bedrooms: string;
    bathrooms: string;
    extras: (typeof residentialExtras)[number][];
    extras_other: string;
  };
  commercial: {
    space_type: Choice<typeof commercialSpaces>;
    space_other: string;
    area: string;
    levels: string;
    schedule: Choice<typeof schedules>;
  };
  windows: {
    types: (typeof windowTypes)[number][];
    height: Choice<typeof windowHeights>;
    height_note: string;
    size: Choice<typeof windowSizes>;
    dimensions: string;
    count: string;
    access: Choice<typeof accessLevels>;
    access_note: string;
  };
  gutters: {
    building: string;
    stories: Choice<typeof gutterStories>;
    /** Approximate height: a different answer from the number of floors. */
    height: string;
    length: string;
    dimensions: string;
    sections: string;
    roof: string;
    access: Choice<typeof accessLevels>;
    notes: string;
  };
};

export const emptyDetails: QuoteDetails = {
  residential: {
    cleaning_type: "",
    dwelling: "",
    stories: "",
    bedrooms: "",
    bathrooms: "",
    extras: [],
    extras_other: "",
  },
  commercial: { space_type: "", space_other: "", area: "", levels: "", schedule: "" },
  windows: {
    types: [],
    height: "",
    height_note: "",
    size: "",
    dimensions: "",
    count: "",
    access: "",
    access_note: "",
  },
  gutters: {
    building: "",
    stories: "",
    height: "",
    length: "",
    dimensions: "",
    sections: "",
    roof: "",
    access: "",
    notes: "",
  },
};

/** The groups of questions that apply to a selection: one per service category chosen. */
export function detailGroups(selection: readonly SelectedService[]): ServiceCategory[] {
  return [...new Set(selection.map((item) => item.category))];
}

/** Fills the answers the selection already implies (house or apartment, office or supermarket). */
export function withSelectionDefaults(
  details: QuoteDetails,
  selection: readonly SelectedService[],
): QuoteDetails {
  const ids = selection.map((item) => item.id);
  const homes = ids.filter((id) => id === "houses" || id === "apartments");
  const business = ids.filter((id) => id === "offices" || id === "supermarkets");
  const dwelling =
    details.residential.dwelling ||
    (homes.length === 1 ? (homes[0] === "houses" ? "house" : "apartment") : "");
  const spaceType =
    details.commercial.space_type ||
    (business.length === 1 ? (business[0] === "offices" ? "office" : "supermarket") : "");
  return {
    ...details,
    residential: { ...details.residential, dwelling },
    commercial: { ...details.commercial, space_type: spaceType },
  };
}

export type DetailIssue = { path: [keyof QuoteDetails, string]; kind: "required" };

/** The answers still missing for the services chosen. Other groups are never required. */
export function detailIssues(
  details: QuoteDetails,
  selection: readonly SelectedService[],
): DetailIssue[] {
  const groups = detailGroups(selection);
  const issues: DetailIssue[] = [];
  const need = (group: keyof QuoteDetails, field: string, filled: boolean) => {
    if (!filled) issues.push({ path: [group, field], kind: "required" });
  };
  if (groups.includes("residential")) {
    need("residential", "cleaning_type", details.residential.cleaning_type !== "");
    need("residential", "dwelling", details.residential.dwelling !== "");
    if (details.residential.dwelling === "house") {
      need("residential", "stories", details.residential.stories !== "");
    }
  }
  if (groups.includes("commercial")) {
    need("commercial", "space_type", details.commercial.space_type !== "");
    if (details.commercial.space_type === "other") {
      need("commercial", "space_other", details.commercial.space_other.trim() !== "");
    }
    need("commercial", "area", details.commercial.area.trim() !== "");
  }
  if (groups.includes("windows")) {
    need("windows", "types", details.windows.types.length > 0);
    need("windows", "height", details.windows.height !== "");
    need("windows", "size", details.windows.size !== "");
    need("windows", "access", details.windows.access !== "");
  }
  if (groups.includes("gutters")) {
    need("gutters", "stories", details.gutters.stories !== "");
    need("gutters", "access", details.gutters.access !== "");
  }
  return issues;
}

export type StoredDetails = Partial<{
  [Group in keyof QuoteDetails]: Partial<QuoteDetails[Group]>;
}>;

/** What is saved with the quote: only the groups of the services chosen, without empty answers. */
export function pruneDetails(
  details: QuoteDetails,
  selection: readonly SelectedService[],
): StoredDetails {
  const groups = detailGroups(selection);
  const stored: Record<string, Record<string, string | string[]>> = {};
  for (const group of groups) {
    const answers: Record<string, string | string[]> = {};
    for (const [field, value] of Object.entries(details[group])) {
      // The number of floors belongs to houses: an apartment never stores it.
      if (group === "residential" && field === "stories" && details.residential.dwelling !== "house") {
        continue;
      }
      if (Array.isArray(value) ? value.length > 0 : value.trim() !== "") {
        answers[field] = Array.isArray(value) ? [...value] : value.trim();
      }
    }
    if (Object.keys(answers).length > 0) stored[group] = answers;
  }
  return stored;
}

/** Photos can be attached for commercial spaces, windows, gutters and additional cleanings. */
export function photoGroupsFor(
  selection: readonly SelectedService[],
  extras: readonly string[] = [],
): PhotoGroup[] {
  const groups: string[] = detailGroups(selection);
  return photoGroups.filter((group) =>
    group === "extras" ? extras.length > 0 : groups.includes(group),
  );
}
