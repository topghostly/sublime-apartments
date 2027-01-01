import { describe, expect, it } from "vitest";
import {
  bookedEverywhere,
  isAvailable,
  nightsBetween,
  parseBooking,
  quote,
  stayFit,
  bookingMessage,
} from "./booking";
import { telHref, whatsappHref } from "@/content/site";
import type { Apartment } from "@/content/types";

const apt = {
  slug: "2-bedroom-lekki-phase-1",
  name: "2-Bedroom Apartment",
  pricePerNight: 85000,
  cleaningFee: 15000,
  minNights: 2,
  maxGuests: 4,
} as Apartment;

const sp = (q: string) => new URLSearchParams(q);

describe("nightsBetween", () => {
  it("counts calendar nights", () => {
    expect(nightsBetween("2026-12-19", "2026-12-22")).toBe(3);
  });
  it("is 0 when check-out is on or before check-in", () => {
    expect(nightsBetween("2026-12-22", "2026-12-19")).toBe(0);
    expect(nightsBetween("2026-12-19", "2026-12-19")).toBe(0);
  });
  it("crosses month and year ends without timezone drift", () => {
    expect(nightsBetween("2026-12-30", "2027-01-02")).toBe(3);
    expect(nightsBetween("2027-03-28", "2027-03-29")).toBe(1);
  });
  it("is 0 for malformed dates", () => {
    expect(nightsBetween("nope", "2026-12-22")).toBe(0);
  });
});

describe("parseBooking", () => {
  it("reads valid dates and guests", () => {
    expect(parseBooking(sp("checkIn=2026-12-19&checkOut=2026-12-22&guests=3"), 4)).toEqual({
      checkIn: "2026-12-19",
      checkOut: "2026-12-22",
      guests: 3,
    });
  });
  it("drops reversed dates", () => {
    expect(parseBooking(sp("checkIn=2026-12-22&checkOut=2026-12-19&guests=2"), 4)).toEqual({ guests: 2 });
  });
  it("drops malformed dates", () => {
    expect(parseBooking(sp("checkIn=19-12-2026&checkOut=2026-12-22"), 4)).toEqual({ guests: 1 });
  });
  it("clamps guests to 1..maxGuests", () => {
    expect(parseBooking(sp("guests=abc"), 4).guests).toBe(1);
    expect(parseBooking(sp("guests=0"), 4).guests).toBe(1);
    expect(parseBooking(sp("guests=9"), 4).guests).toBe(4);
    expect(parseBooking(sp(""), 4).guests).toBe(1);
  });
});

describe("isAvailable", () => {
  const booked = [{ from: "2026-12-24", to: "2026-12-27" }];
  it("is false when the stay overlaps a booking", () => {
    expect(isAvailable(booked, "2026-12-23", "2026-12-25")).toBe(false);
    expect(isAvailable(booked, "2026-12-25", "2026-12-26")).toBe(false);
  });
  it("allows checking out on the day a booking starts", () => {
    expect(isAvailable(booked, "2026-12-20", "2026-12-24")).toBe(true);
  });
  it("allows checking in on the day a booking checks out", () => {
    expect(isAvailable(booked, "2026-12-27", "2026-12-29")).toBe(true);
  });
});

describe("quote", () => {
  it("adds nights and the cleaning fee", () => {
    expect(quote(apt, "2026-12-19", "2026-12-22")).toEqual({
      nights: 3,
      nightly: 85000,
      subtotal: 255000,
      cleaningFee: 15000,
      total: 270000,
    });
  });
  it("is null below the minimum stay", () => {
    expect(quote(apt, "2026-12-19", "2026-12-20")).toBeNull();
  });
  it("is null for reversed dates", () => {
    expect(quote(apt, "2026-12-22", "2026-12-19")).toBeNull();
  });
});

describe("bookingMessage", () => {
  it("writes out the stay details", () => {
    const text = bookingMessage(apt, {
      checkIn: "2026-12-19",
      checkOut: "2026-12-22",
      guests: 2,
    });
    expect(text).toContain("2-Bedroom Apartment");
    expect(text).toContain("Sat 19 Dec 2026");
    expect(text).toContain("Tue 22 Dec 2026");
    expect(text).toContain("2 guests");
  });
  it("still works without dates", () => {
    const text = bookingMessage(apt, { guests: 1 });
    expect(text).toContain("2-Bedroom Apartment");
    expect(text).toContain("1 guest");
  });
});

describe("whatsappHref and telHref", () => {
  it("turn a local number into its international form", () => {
    expect(whatsappHref("0807 908 0147")).toBe("https://wa.me/2348079080147");
    expect(whatsappHref("0803 848 9466", "Hi & hello")).toBe(
      "https://wa.me/2348038489466?text=Hi%20%26%20hello",
    );
    expect(telHref("0808 177 4281")).toBe("tel:+2348081774281");
  });
});

describe("searching across apartments", () => {
  it("says whether an apartment fits, and why not", () => {
    const stay = { checkIn: "2027-03-10", checkOut: "2027-03-13", guests: 2 };
    const free = { ...apt, booked: [] };
    const fit = stayFit(free, stay);
    expect(fit?.free).toBe(true);
    expect(stayFit(apt, { ...stay, guests: apt.maxGuests + 1 })).toEqual({
      free: false,
      reason: `For up to ${apt.maxGuests} people`,
    });
    expect(stayFit({ ...apt, booked: [{ from: "2027-03-12", to: "2027-03-14" }] }, stay)).toEqual({
      free: false,
      reason: "Some of those nights are already booked",
    });
    expect(stayFit({ ...free, minNights: 5 }, stay)).toEqual({
      free: false,
      reason: "You can book 5 nights or more",
    });
    expect(stayFit(apt, { guests: 2 })).toBeNull();
  });

  it("greys out only the nights every apartment is booked", () => {
    const a = [{ from: "2027-03-01", to: "2027-03-05" }];
    const b = [
      { from: "2027-03-03", to: "2027-03-04" },
      { from: "2027-03-04", to: "2027-03-08" },
    ];
    expect(bookedEverywhere([a, b])).toEqual([{ from: "2027-03-03", to: "2027-03-05" }]);
    expect(bookedEverywhere([a, []])).toEqual([]);
    expect(bookedEverywhere([])).toEqual([]);
  });
});
