// Money rules of an estimate. Prices and tax rates are always typed by the administrator; nothing
// here supplies a price or a rate. All sums are done in cents so they never drift.

export type EstimateItem = { description: string; quantity: number; unit_price: number };
export type EstimateTax = { name: string; rate: number; number?: string };
export type EstimateTotals = {
  subtotal: number;
  taxes: { name: string; rate: number; amount: number }[];
  tax_total: number;
  total: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function amount(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/** Cents of one line: quantity (two decimals) times unit price (two decimals). */
export function lineCents(item: Pick<EstimateItem, "quantity" | "unit_price">): number {
  return Math.round((Math.round(amount(item.quantity) * 100) * Math.round(amount(item.unit_price) * 100)) / 100);
}
export function lineTotal(item: Pick<EstimateItem, "quantity" | "unit_price">): number {
  return lineCents(item) / 100;
}

/** Subtotal, each tax on the subtotal (taxes are not compounded) and the total. */
export function computeTotals(
  items: readonly Pick<EstimateItem, "quantity" | "unit_price">[],
  taxes: readonly EstimateTax[],
): EstimateTotals {
  const subtotalCents = items.reduce((sum, item) => sum + lineCents(item), 0);
  const taxLines = taxes.map((tax) => ({
    name: tax.name,
    rate: tax.rate,
    cents: Math.round((subtotalCents * Math.round(amount(tax.rate) * 1000)) / 100000),
  }));
  const taxCents = taxLines.reduce((sum, tax) => sum + tax.cents, 0);
  return {
    subtotal: subtotalCents / 100,
    taxes: taxLines.map((tax) => ({ name: tax.name, rate: tax.rate, amount: tax.cents / 100 })),
    tax_total: taxCents / 100,
    total: (subtotalCents + taxCents) / 100,
  };
}

/** What the database stores, read back safely. */
export function parseItems(value: unknown): EstimateItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): EstimateItem[] =>
    isRecord(item) && typeof item["description"] === "string"
      ? [{ description: item["description"], quantity: amount(item["quantity"]), unit_price: amount(item["unit_price"]) }]
      : [],
  );
}
export function parseTaxes(value: unknown): EstimateTax[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): EstimateTax[] => {
    if (!isRecord(item) || typeof item["name"] !== "string" || !item["name"].trim()) return [];
    const number = typeof item["number"] === "string" && item["number"].trim() ? item["number"].trim() : null;
    return [{ name: item["name"].trim(), rate: amount(item["rate"]), ...(number ? { number } : {}) }];
  });
}

/** The estimate number as printed: at least six digits. */
export function estimateNumber(value: number): string {
  return String(value).padStart(6, "0");
}
