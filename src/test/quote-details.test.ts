import { describe, expect, it } from "vitest";
import {
  detailIssues,
  emptyDetails,
  photoGroupsFor,
  pruneDetails,
  withSelectionDefaults,
  type QuoteDetails,
} from "@/data/quote-details";
import type { SelectedService } from "@/data/services";
import { langFromCookies } from "@/lib/lang-preference";
import { resolveTheme } from "@/lib/theme";
import { quoteFormSchema } from "@/lib/validations/quote";

const windows: SelectedService[] = [{ id: "exterior_windows", category: "windows", tasks: [] }];
const gutters: SelectedService[] = [{ id: "gutter_cleaning", category: "gutters", tasks: [] }];
const house: SelectedService[] = [{ id: "houses", category: "residential", tasks: ["kitchen"] }];

const base = {
  full_name: "Test Person",
  email: "test@example.com",
  phone: "5140000000",
  location: "Blainville",
  frequency: "tbd",
  message: "Message long enough.",
  consent: true,
  language: "es",
};
const filledWindows: QuoteDetails = {
  ...emptyDetails,
  windows: { ...emptyDetails.windows, types: ["sliding"], height: "second", size: "medium", access: "ladder" },
};

describe("questions that depend on the services chosen", () => {
  it("asks for window type, height, size and access only when windows are chosen", () => {
    const fields = detailIssues(emptyDetails, windows).map((issue) => issue.path.join("."));
    expect(fields).toEqual(["windows.types", "windows.height", "windows.size", "windows.access"]);
    expect(detailIssues(emptyDetails, house).some((issue) => issue.path[0] === "windows")).toBe(false);
    expect(detailIssues(filledWindows, windows)).toEqual([]);
  });

  it("asks for the number of storeys and the access when gutters are chosen", () => {
    const fields = detailIssues(emptyDetails, gutters).map((issue) => issue.path.join("."));
    expect(fields).toEqual(["gutters.stories", "gutters.access"]);
  });

  it("asks residential clients for the type of cleaning and takes the home type from the selection", () => {
    const details = withSelectionDefaults(emptyDetails, house);
    expect(details.residential.dwelling).toBe("house");
    expect(detailIssues(details, house).map((issue) => issue.path.join("."))).toEqual([
      "residential.cleaning_type",
      "residential.stories",
    ]);
  });

  it("asks for the number of floors for a house, never for an apartment", () => {
    const answers = (dwelling: "house" | "apartment", stories: "" | "three_plus"): QuoteDetails => ({
      ...emptyDetails,
      residential: { ...emptyDetails.residential, cleaning_type: "regular", dwelling, stories },
    });
    expect(detailIssues(answers("house", "three_plus"), house)).toEqual([]);
    expect(detailIssues(answers("apartment", ""), house)).toEqual([]);
    expect(pruneDetails(answers("house", "three_plus"), house).residential?.stories).toBe("three_plus");
    expect(pruneDetails(answers("apartment", "three_plus"), house).residential?.stories).toBeUndefined();
  });

  it("keeps the gutter measurements optional and stores the ones given", () => {
    const answers: QuoteDetails = {
      ...emptyDetails,
      gutters: { ...emptyDetails.gutters, stories: "two", access: "ladder", length: "25 m", sections: "4" },
    };
    expect(detailIssues(answers, gutters)).toEqual([]);
    expect(pruneDetails(answers, gutters)).toEqual({
      gutters: { stories: "two", access: "ladder", length: "25 m", sections: "4" },
    });
  });

  it("does not accept a windows quote without its required answers", () => {
    const incomplete = quoteFormSchema.safeParse({ ...base, selected_services: windows });
    expect(incomplete.success).toBe(false);
    const complete = quoteFormSchema.safeParse({ ...base, selected_services: windows, details: filledWindows });
    expect(complete.success).toBe(true);
  });

  it("stores only the answers of the services chosen", () => {
    const answers: QuoteDetails = {
      ...filledWindows,
      gutters: { ...emptyDetails.gutters, stories: "two", access: "easy" },
    };
    expect(pruneDetails(answers, windows)).toEqual({
      windows: { types: ["sliding"], height: "second", size: "medium", access: "ladder" },
    });
  });

  it("accepts photos for commercial spaces, windows and gutters, from this request's own folder", () => {
    expect(photoGroupsFor([{ id: "offices", category: "commercial", tasks: [] }])).toEqual(["commercial"]);
    expect(photoGroupsFor(house)).toEqual([]);
    expect(photoGroupsFor([...windows, ...gutters])).toEqual(["windows", "gutters"]);
    const requestId = "11111111-1111-4111-8111-111111111111";
    const photo = (folder: string) => ({
      group: "windows",
      path: `${folder}/22222222-2222-4222-8222-222222222222.jpg`,
      name: "ventana.jpg",
      size: 1000,
    });
    const input = { ...base, selected_services: windows, details: filledWindows, request_id: requestId };
    expect(quoteFormSchema.safeParse({ ...input, photos: [photo(requestId)] }).success).toBe(true);
    expect(
      quoteFormSchema.safeParse({ ...input, photos: [photo("33333333-3333-4333-8333-333333333333")] })
        .success,
    ).toBe(false);
  });
});

describe("theme and language preferences", () => {
  it("follows the device in automatic mode and the choice otherwise", () => {
    expect(resolveTheme("auto", true)).toBe("dark");
    expect(resolveTheme("auto", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("remembers only the three site languages", () => {
    expect(langFromCookies("a=1; anga-lang=es; b=2")).toBe("es");
    expect(langFromCookies("anga-lang=de")).toBeNull();
    expect(langFromCookies(undefined)).toBeNull();
  });
});
