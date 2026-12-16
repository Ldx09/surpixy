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
