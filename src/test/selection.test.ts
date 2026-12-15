import { describe, expect, it } from "vitest";
import {
  countSelected,
  isOptionSelected,
  optionsBySpace,
  spaceBelongsTo,
  spacesByCategory,
  summaryItems,
  toggleOption,
} from "@/lib/selection";
import { emptyDetails } from "@/data/quote-details";
import { quoteFormSchema } from "@/lib/validations/quote";

describe("step-by-step service selection", () => {
  it("shows each category only its own types of space", () => {
    expect(spacesByCategory.residential).toEqual(["houses", "apartments"]);
    expect(spacesByCategory.commercial).toEqual(["offices", "supermarkets"]);
    expect(spacesByCategory.specialized).toEqual(["windows", "gutters"]);
    expect(spaceBelongsTo("residential", "offices")).toBe(false);
    expect(spaceBelongsTo("commercial", "houses")).toBe(false);
    expect(spaceBelongsTo("specialized", "apartments")).toBe(false);
  });

  it("offers each type of space only its own services", () => {
    expect(optionsBySpace.windows).toEqual(["interior_windows", "exterior_windows"]);
    expect(optionsBySpace.gutters).toEqual(["gutter_cleaning", "downspout_cleaning"]);
    expect(optionsBySpace.houses).not.toContain("meeting_rooms");
    expect(optionsBySpace.offices).not.toContain("bedrooms");
    // A service from another space is ignored.
    expect(toggleOption([], "houses", "meeting_rooms")).toEqual([]);
    expect(toggleOption([], "windows", "gutter_cleaning")).toEqual([]);
  });

  it("selects several services and removes one without losing the others", () => {
    let selection = toggleOption([], "houses", "kitchen");
    selection = toggleOption(selection, "houses", "floors");
    selection = toggleOption(selection, "windows", "exterior_windows");
    expect(countSelected(selection)).toBe(3);

    selection = toggleOption(selection, "houses", "kitchen");
    expect(isOptionSelected(selection, "houses", "kitchen")).toBe(false);
    expect(isOptionSelected(selection, "houses", "floors")).toBe(true);
    expect(isOptionSelected(selection, "windows", "exterior_windows")).toBe(true);

    selection = toggleOption(selection, "houses", "floors");
    expect(selection.map((item) => item.id)).toEqual(["exterior_windows"]);
  });

  it("hands the quote form the category, type of space and services", () => {
    let selection = toggleOption([], "offices", "restrooms");
    selection = toggleOption(selection, "gutters", "downspout_cleaning");
    expect(summaryItems(selection)).toEqual([
      { category: "commercial", space: "offices", option: "restrooms" },
      { category: "specialized", space: "gutters", option: "downspout_cleaning" },
    ]);
    const parsed = quoteFormSchema.safeParse({
      full_name: "Test Person",
      email: "test@example.com",
      phone: "5140000000",
      location: "Blainville",
      frequency: "tbd",
      message: "Message long enough.",
      consent: true,
      language: "fr",
      selected_services: selection,
      // Each service chosen now brings its own required answers.
      details: {
        ...emptyDetails,
        commercial: { ...emptyDetails.commercial, space_type: "office", area: "2500 pi2" },
        gutters: { ...emptyDetails.gutters, stories: "two", access: "ladder" },
      },
    });
    expect(parsed.success).toBe(true);
  });

  it("does not accept a quote without any service", () => {
    const parsed = quoteFormSchema.safeParse({
      full_name: "Test Person",
      email: "test@example.com",
      phone: "5140000000",
      location: "Blainville",
      frequency: "tbd",
      message: "Message long enough.",
      consent: true,
      language: "fr",
      selected_services: [],
    });
    expect(parsed.success).toBe(false);
  });
});
