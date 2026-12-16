/**
 * Format integer cents as USD currency without floating-point arithmetic.
 */
export function formatCents(cents: number): string {
  if (!Number.isInteger(cents)) {
    throw new RangeError(`Expected integer cents, received ${cents}`);
  }

  const sign = cents < 0 ? "-" : "";
  const absCents = Math.abs(cents);
  const dollars = Math.trunc(absCents / 100);
  const remainder = absCents % 100;

  return `${sign}$${dollars.toLocaleString("en-US")}.${String(remainder).padStart(2, "0")}`;
}

/**
 * Compute the guaranteed minimum retail value in whole cents, rounded up.
 * Scales the ratio (up to 3 decimal places from Postgres numeric(4,3)) into
 * integer thousandths to avoid IEEE-754 ceiling drift.
 */
export function calculateMinRetailCents(
  priceCents: number,
  minValueRatio: number
): number {
  if (!Number.isInteger(priceCents) || priceCents < 0) {
    throw new RangeError(`Expected non-negative integer cents, received ${priceCents}`);
  }
  if (!Number.isFinite(minValueRatio) || minValueRatio < 0) {
    throw new RangeError(`Expected non-negative ratio, received ${minValueRatio}`);
  }

  const ratioMilli = Math.round(minValueRatio * 1000);
  return Math.floor((priceCents * ratioMilli + 999) / 1000);
}

/**
 * Format the guaranteed retail value range from price and minimum value ratio.
 */
export function formatValueRange(
  priceCents: number,
  minValueRatio: number
): string {
  return `${formatCents(calculateMinRetailCents(priceCents, minValueRatio))}+`;
}
