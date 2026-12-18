import { describe, expect, it } from "vitest";
import { monthYear, postDate } from "./format";

describe("postDate", () => {
  it("formats a published date without the weekday", () => {
    expect(postDate("2026-12-10")).toBe("10 Dec 2026");
  });
});

describe("monthYear", () => {
  it("spells out the month for an update stamp", () => {
    expect(monthYear("2026-12")).toBe("December 2026");
    expect(monthYear("2027-01")).toBe("January 2027");
  });
});
