import { describe, expect, it } from "vitest";
import { matchReasons } from "@/lib/customer-match";
import { computeTotals, estimateNumber, lineTotal, parseTaxes } from "@/lib/estimate-math";
import { employeeBusy, findConflicts, shiftDay, toYmd, viewRange, type Slot } from "@/lib/schedule";

describe("estimate totals", () => {
  it("adds the lines the administrator typed and applies each configured tax to the subtotal", () => {
    const totals = computeTotals(
      [
        { quantity: 2, unit_price: 150 },
        { quantity: 1.5, unit_price: 80.5 },
      ],
      [
        { name: "A", rate: 5 },
        { name: "B", rate: 9.975 },
      ],
    );
    expect(totals.subtotal).toBe(420.75);
    expect(totals.taxes.map((tax) => tax.amount)).toEqual([21.04, 41.97]);
    expect(totals.tax_total).toBe(63.01);
    expect(totals.total).toBe(483.76);
  });

  it("has no tax when none is configured", () => {
    const totals = computeTotals([{ quantity: 1, unit_price: 99.99 }], []);
    expect(totals).toEqual({ subtotal: 99.99, taxes: [], tax_total: 0, total: 99.99 });
  });

  it("rounds a line to the cent and never accepts a negative price", () => {
    expect(lineTotal({ quantity: 3, unit_price: 0.335 })).toBe(1.02);
    expect(lineTotal({ quantity: 1, unit_price: -20 })).toBe(0);
  });

  it("reads stored taxes and drops unnamed ones", () => {
    expect(parseTaxes([{ name: " TPS ", rate: "5", number: "123" }, { name: "", rate: 3 }, "x"])).toEqual([
      { name: "TPS", rate: 5, number: "123" },
    ]);
  });

  it("prints the consecutive number with six digits", () => {
    expect(estimateNumber(12)).toBe("000012");
  });
});

describe("possible duplicate customers", () => {
  it("recognises the same email whatever its case", () => {
    expect(matchReasons({ email: "Ana@Example.com" }, { email: " ana@example.com" })).toEqual(["email"]);
  });
  it("recognises the same phone written differently", () => {
    expect(matchReasons({ phone: "(514) 555-0101" }, { phone: "+1 514 555 0101" })).toEqual(["phone"]);
  });
  it("recognises the same name without accents or case", () => {
    expect(matchReasons({ full_name: "José  Pérez" }, { full_name: "jose perez" })).toEqual(["name"]);
  });
  it("finds nothing in common between different people or empty fields", () => {
    expect(matchReasons({ full_name: "Ana", email: "", phone: "" }, { full_name: "Luc", email: "", phone: null })).toEqual([]);
  });
});

const slot = (patch: Partial<Slot>): Slot => ({
  id: "a",
  kind: "job",
  title: "Job",
  starts_at: "2026-03-02T14:00:00Z",
  ends_at: "2026-03-02T16:00:00Z",
  status: "scheduled",
  employee_ids: [],
  ...patch,
});

describe("agenda conflicts", () => {
  const candidate = slot({ id: "new", employee_ids: ["e1"] });

  it("detects the same employee in two overlapping jobs", () => {
    const other = slot({ id: "b", starts_at: "2026-03-02T15:00:00Z", ends_at: "2026-03-02T17:00:00Z", employee_ids: ["e1", "e2"] });
    expect(findConflicts(candidate, [other])).toEqual([{ slot: other, reason: "employee", employee_ids: ["e1"] }]);
  });
  it("lets different employees work at the same time", () => {
    expect(findConflicts(candidate, [slot({ id: "b", employee_ids: ["e2"] })])).toEqual([]);
  });
  it("does not count a job that ends exactly when the next one starts", () => {
    const before = slot({ id: "b", starts_at: "2026-03-02T12:00:00Z", ends_at: "2026-03-02T14:00:00Z", employee_ids: ["e1"] });
    expect(findConflicts(candidate, [before])).toEqual([]);
  });
  it("detects a blocked time for the whole company", () => {
    const block = slot({ id: "b", kind: "block" });
    expect(findConflicts(candidate, [block]).map((conflict) => conflict.reason)).toEqual(["blocked"]);
  });
  it("ignores cancelled entries and the entry being edited", () => {
    const cancelled = slot({ id: "b", status: "cancelled", employee_ids: ["e1"] });
    const itself = slot({ id: "new", employee_ids: ["e1"] });
    expect(findConflicts(candidate, [cancelled, itself])).toEqual([]);
  });
  it("tells what keeps an employee busy", () => {
    const other = slot({ id: "b", employee_ids: ["e1"] });
    expect(employeeBusy("e1", candidate, [other])).toEqual([other]);
    expect(employeeBusy("e2", candidate, [other])).toEqual([]);
  });
});

describe("agenda views", () => {
  it("shows one day, one Sunday-to-Saturday week, or the full weeks of a month", () => {
    const range = (view: "day" | "week" | "month") => {
      const { from, to } = viewRange(view, "2026-03-04");
      return [toYmd(from), toYmd(to)];
    };
    expect(range("day")).toEqual(["2026-03-04", "2026-03-05"]);
    expect(range("week")).toEqual(["2026-03-01", "2026-03-08"]);
    expect(range("month")).toEqual(["2026-03-01", "2026-04-05"]);
  });
  it("moves to the previous or next view", () => {
    expect(shiftDay("month", "2026-01-31", 1)).toBe("2026-02-01");
    expect(shiftDay("week", "2026-03-04", -1)).toBe("2026-02-25");
    expect(shiftDay("day", "2026-03-01", -1)).toBe("2026-02-28");
  });
});
