import { describe, expect, it } from "vitest";
import { kobo, naira, nairaInput, parseNaira } from "./money";

describe("money", () => {
  it("converts naira in code to kobo", () => {
    expect(kobo(150_000)).toBe(15_000_000);
    expect(kobo(0.1 + 0.2)).toBe(30);
  });

  it("shows kobo only when there are some", () => {
    expect(naira(15_000_000)).toBe("₦150,000");
    expect(naira(15_000_050)).toBe("₦150,000.50");
    expect(naira(5)).toBe("₦0.05");
    expect(naira(0)).toBe("₦0");
  });

  it("reads what people type", () => {
    expect(parseNaira("150000")).toBe(15_000_000);
    expect(parseNaira("₦150,000")).toBe(15_000_000);
    expect(parseNaira(" 1,200.5 ")).toBe(120_050);
    expect(parseNaira("1200.05")).toBe(120_005);
    expect(parseNaira("0.29")).toBe(29);
    expect(parseNaira("")).toBeNull();
    expect(parseNaira("12.345")).toBeNull();
    expect(parseNaira("-500")).toBeNull();
    expect(parseNaira("abc")).toBeNull();
  });

  it("round-trips through a form field", () => {
    for (const k of [0, 5, 100, 15_000_000, 15_000_050, 123_456_789]) {
      expect(parseNaira(nairaInput(k))).toBe(k);
    }
  });
});
