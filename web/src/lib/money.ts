/** Net amount of one position in cents, rounded to the cent. */
export function positionNetCents(quantity: string | number, unitPriceCents: number): number {
  return Math.round(Number(quantity) * unitPriceCents);
}

export function offerTotals(
  positions: { quantity: string | number; unitPriceCents: number }[],
  vatPercent: number,
) {
  const net = positions.reduce((sum, p) => sum + positionNetCents(p.quantity, p.unitPriceCents), 0);
  const vat = Math.round((net * vatPercent) / 100);
  return { net, vat, gross: net + vat };
}

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

export function formatEuro(cents: number): string {
  return euro.format(cents / 100);
}

export function formatQuantity(quantity: string | number): string {
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 }).format(Number(quantity));
}

/** Parses German or English decimal input ("34,50" or "34.50") into cents. */
export function parseEuroToCents(input: string): number | null {
  const normalized = input.trim().replace(/\./g, "").replace(",", ".");
  // A plain "34.50" without comma: treat the dot as decimal separator.
  const value = input.includes(",") ? Number(normalized) : Number(input.trim());
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

export function parseQuantity(input: string): number | null {
  const value = Number(input.trim().replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100) / 100;
}

export function formatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value + (value.length === 10 ? "T00:00:00" : "")) : value;
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" }).format(d);
}

export function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short" }).format(value);
}
