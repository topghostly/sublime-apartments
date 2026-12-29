import { describe, expect, it } from "vitest";
import { flatFree, fullRanges, leastFree, peakUse, unitsTaken } from "./availability";

describe("fullRanges", () => {
  it("is every taken night when there is one unit, joining stays that meet", () => {
    expect(
      fullRanges(
        [
          { from: "2027-01-02", to: "2027-01-05" },
          { from: "2027-01-05", to: "2027-01-07" },
          { from: "2027-01-10", to: "2027-01-11" },
        ],
        1,
      ),
    ).toEqual([
      { from: "2027-01-02", to: "2027-01-07" },
      { from: "2027-01-10", to: "2027-01-11" },
    ]);
  });

  it("shows a night as booked only once every unit is taken", () => {
    const taken = [
      { from: "2027-01-01", to: "2027-01-05" },
      { from: "2027-01-03", to: "2027-01-08" },
    ];
    expect(fullRanges(taken, 2)).toEqual([{ from: "2027-01-03", to: "2027-01-05" }]);
    expect(fullRanges(taken, 3)).toEqual([]);
  });

  it("counts a block by the units it takes", () => {
    const taken = [
      { from: "2027-01-01", to: "2027-01-04", units: 5 },
      { from: "2027-01-02", to: "2027-01-03" },
    ];
    expect(fullRanges(taken, 6)).toEqual([{ from: "2027-01-02", to: "2027-01-03" }]);
  });
});

describe("leastFree", () => {
  const taken = [
    { from: "2027-01-01", to: "2027-01-04" },
    { from: "2027-01-02", to: "2027-01-03", units: 2 },
  ];

  it("finds the tightest night, treating check-out day as free", () => {
    expect(leastFree(taken, 6, "2027-01-01", "2027-01-05")).toEqual({ free: 3, night: "2027-01-02" });
    expect(leastFree(taken, 6, "2027-01-04", "2027-01-06")).toEqual({ free: 6, night: "2027-01-04" });
  });

  it("never goes below zero", () => {
    expect(leastFree(taken, 1, "2027-01-02", "2027-01-03")).toEqual({ free: 0, night: "2027-01-02" });
  });
});

describe("unitsTaken", () => {
  it("gives one row per night", () => {
    expect(unitsTaken([{ from: "2027-01-01", to: "2027-01-03" }], "2027-01-01", "2027-01-04")).toEqual([
      { night: "2027-01-01", used: 1 },
      { night: "2027-01-02", used: 1 },
      { night: "2027-01-03", used: 0 },
    ]);
  });
});

describe("peakUse", () => {
  it("finds the busiest night from a day on, ignoring what came before", () => {
    const taken = [
      { from: "2026-12-20", to: "2026-12-30" },
      { from: "2026-12-21", to: "2026-12-24" },
      { from: "2026-12-22", to: "2026-12-23", units: 2 },
      { from: "2027-01-02", to: "2027-01-04" },
    ];
    expect(peakUse(taken, "2026-12-22")).toEqual({ used: 4, night: "2026-12-22" });
    expect(peakUse(taken, "2026-12-24")).toEqual({ used: 1, night: "2026-12-24" });
    expect(peakUse([], "2026-12-24")).toEqual({ used: 0, night: "2026-12-24" });
  });
});

describe("flatFree", () => {
  const flat = { taken: [{ from: "2027-01-02", to: "2027-01-05" }] };

  it("is free when nothing in the flat overlaps", () => {
    expect(flatFree(flat, "2026-12-30", "2027-01-02")).toBe(true);
    expect(flatFree(flat, "2027-01-05", "2027-01-07")).toBe(true);
  });

  it("is taken when any night overlaps", () => {
    expect(flatFree(flat, "2027-01-01", "2027-01-03")).toBe(false);
    expect(flatFree(flat, "2027-01-04", "2027-01-06")).toBe(false);
    expect(flatFree(flat, "2026-12-30", "2027-01-10")).toBe(false);
  });
});
