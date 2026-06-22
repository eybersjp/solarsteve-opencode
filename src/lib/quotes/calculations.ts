const VAT_RATE = 0.15;

export function calculateSubtotal(
  items: { quantity: number; unit_price: number }[]
): number {
  return items.reduce((sum, item) => {
    return sum + item.quantity * item.unit_price;
  }, 0);
}

export function calculateVAT(amount: number): number {
  return Math.round(amount * VAT_RATE * 100) / 100;
}

export function calculateTotal(amount: number): number {
  return amount + calculateVAT(amount);
}

export function calculateLineTotal(
  quantity: number,
  unitPrice: number
): number {
  return quantity * unitPrice;
}

export function generateQuoteNumber(slug: string, sequence: number): string {
  const clean = slug
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, "")
    .replace(/[-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 8);
  const prefix = clean || "COMPANY";
  return `Q-${prefix}-${sequence.toString().padStart(5, "0")}`;
}

export function parseQuoteSlug(companyName: string): string {
  return companyName
    .toUpperCase()
    .replace(/[^A-Z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 8) || "COMPANY";
}

export function generateProjectNumber(year: number, sequence: number): string {
  return `P-${year}-${sequence.toString().padStart(5, "0")}`;
}
