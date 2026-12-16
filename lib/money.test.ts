import { describe, expect, it } from "vitest";
import { formatCents } from "./money";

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
