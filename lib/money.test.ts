import { describe, expect, it } from "vitest";
import {
  calculateMinRetailCents,
  formatCents,
  formatValueRange,
} from "./money";

describe("formatCents", () => {
  it("formats zero cents", () => {
    expect(formatCents(0)).toBe("$0.00");
  });

  it("formats whole-dollar amounts", () => {
    expect(formatCents(5900)).toBe("$59.00");
  });

  it("formats mixed dollar and cent amounts", () => {
    expect(formatCents(6740)).toBe("$67.40");
  });

  it("formats sub-dollar amounts", () => {
    expect(formatCents(99)).toBe("$0.99");
  });

  it("formats large and negative amounts without float drift", () => {
    expect(formatCents(123456)).toBe("$1,234.56");
    expect(formatCents(-105)).toBe("-$1.05");
  });

  it("rejects non-integer cent values", () => {
    expect(() => formatCents(59.99)).toThrow(RangeError);
    expect(() => formatCents(Number.NaN)).toThrow(RangeError);
  });
});

describe("calculateMinRetailCents and formatValueRange", () => {
  it("computes 5900 * 0.85 as 5015 cents ($50.15)", () => {
    expect(calculateMinRetailCents(5900, 0.85)).toBe(5015);
    expect(formatValueRange(5900, 0.85)).toBe("$50.15+");
  });

  it("rounds fractional cents up to whole cents", () => {
    // 1999 * 0.85 = 1699.15 -> rounds up to 1700 ($17.00)
    expect(calculateMinRetailCents(1999, 0.85)).toBe(1700);
    expect(formatValueRange(1999, 0.85)).toBe("$17.00+");
  });

  it("avoids IEEE-754 ceiling drift on exact multiples", () => {
    // 5900 * 0.14 in float is 826.0000000000001; exact integer result is 826
    expect(calculateMinRetailCents(5900, 0.14)).toBe(826);
  });
});
