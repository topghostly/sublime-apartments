import { describe, expect, it } from "vitest";
import type { AdminBooking } from "./types";
import { lagosDateTime, lagosGreeting, lagosToday } from "./time";
import {
  addDays,
  arrivals,
  departures,
  displayStatus,
  flatHeld,
  flatsTaken,
  inHouse,
  occupancy,
  owed,
  stayLabel,
  statusAfterPayment,
  totalOwed,
  upcoming,
} from "./bookings";
import {
  apartmentSchema,
  blockSchema,
  freeSlug,
  inviteSchema,
  paymentSchema,
  slugFor,
  slugify,
} from "./schemas";

const b = (over: Partial<AdminBooking>): AdminBooking => ({
  ref: "SA-1",
  apartment: "2-bedroom-oba-ile",
  checkIn: "2026-12-20",
  checkOut: "2026-12-23",
  guests: 2,
  source: "website",
  status: "confirmed",
  guest: { name: "Ada Obi", phone: "+234 800 000 0001" },
  total: 470_000,
  paid: 470_000,
  createdAt: "2026-12-01T10:00:00Z",
  ...over,
});

describe("lagosToday", () => {
  it("uses the Lagos calendar date, an hour ahead of UTC", () => {
    expect(lagosToday(new Date("2026-12-18T22:59:00Z"))).toBe("2026-12-18");
    expect(lagosToday(new Date("2026-12-18T23:30:00Z"))).toBe("2026-12-19");
  });
});

describe("lagosGreeting", () => {
  it("greets by the Lagos hour", () => {
    expect(lagosGreeting(new Date("2026-12-18T07:00:00Z"))).toBe("Good morning"); // 8am
    expect(lagosGreeting(new Date("2026-12-18T13:00:00Z"))).toBe("Good afternoon"); // 2pm
    expect(lagosGreeting(new Date("2026-12-18T18:00:00Z"))).toBe("Good evening"); // 7pm
  });
});

describe("addDays", () => {
  it("crosses month and year ends", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });
});

describe("booking views", () => {
  const list = [
    b({ ref: "now", checkIn: "2026-12-17", checkOut: "2026-12-20" }),
    b({ ref: "soon", checkIn: "2026-12-20", checkOut: "2026-12-23" }),
    b({ ref: "later", checkIn: "2026-12-30", checkOut: "2027-01-02" }),
    b({ ref: "gone", checkIn: "2026-12-10", checkOut: "2026-12-18" }),
    b({ ref: "cancelled", checkIn: "2026-12-18", checkOut: "2026-12-21", status: "cancelled" }),
  ];

  it("finds who is staying tonight, ignoring cancellations and check-out day", () => {
    expect(inHouse(list, "2026-12-18").map((x) => x.ref)).toEqual(["now"]);
  });

  it("lists arrivals within a window", () => {
    expect(arrivals(list, "2026-12-18", 7).map((x) => x.ref)).toEqual(["soon"]);
  });

  it("lists departures on a day", () => {
    expect(departures(list, "2026-12-18").map((x) => x.ref)).toEqual(["gone"]);
  });

  it("lists upcoming stays by check-in date", () => {
    expect(upcoming(list, "2026-12-18").map((x) => x.ref)).toEqual(["soon", "later"]);
  });

  it("labels a stay by where it is today", () => {
    expect(displayStatus(list[0], "2026-12-18")).toBe("In the apartment");
    expect(displayStatus(list[1], "2026-12-18")).toBe("Confirmed");
    expect(displayStatus(list[3], "2026-12-18")).toBe("Completed");
    expect(displayStatus(list[4], "2026-12-18")).toBe("Cancelled");
    expect(displayStatus(b({ status: "awaiting-payment", paid: 0 }), "2026-12-18")).toBe("Awaiting payment");
    expect(displayStatus(b({ status: "awaiting-payment", paid: 100 }), "2026-12-18")).toBe("Deposit paid");
    expect(displayStatus(b({ status: "awaiting-payment", paid: 0, holdExpired: true }), "2026-12-18")).toBe(
      "Hold expired",
    );
  });

  it("treats an expired hold as free nights", () => {
    const expired = b({ ref: "expired", status: "awaiting-payment", paid: 0, holdExpired: true });
    expect(inHouse([...list, expired], "2026-12-18").map((x) => x.ref)).toEqual(["now"]);
    expect(owed(expired)).toBe(0);
  });
});

describe("occupancy", () => {
  it("counts only the nights that fall inside the month", () => {
    const list = [
      b({ checkIn: "2026-12-24", checkOut: "2026-12-28" }), // 4 nights
      b({ checkIn: "2026-12-31", checkOut: "2027-01-03" }), // 1 night in December
      b({ checkIn: "2026-12-05", checkOut: "2026-12-07", status: "cancelled" }),
      b({ checkIn: "2026-12-10", checkOut: "2026-12-12", apartment: "another" }),
    ];
    expect(occupancy(list, [{ slug: "2-bedroom-oba-ile", units: 1 }], "2026-12")).toEqual({
      nights: 5,
      capacity: 31,
      percent: 16,
    });
  });

  it("measures against every flat's nights", () => {
    const list = [
      b({ checkIn: "2026-12-01", checkOut: "2026-12-11" }), // 10 nights
      b({ checkIn: "2026-12-05", checkOut: "2026-12-10" }), // 5 more, in a second flat
    ];
    expect(occupancy(list, [{ slug: "2-bedroom-oba-ile", units: 6 }], "2026-12")).toEqual({
      nights: 15,
      capacity: 186,
      percent: 8,
    });
  });
});

describe("flatsTaken", () => {
  const apartment = {
    slug: "2-bedroom-oba-ile",
    flats: [
      { id: "f1", name: "Flat 1" },
      { id: "f2", name: "Flat 2" },
    ],
  };
  const blocks = [
    {
      id: "blk",
      apartment: "2-bedroom-oba-ile",
      from: "2027-01-08",
      to: "2027-01-10",
      reason: "Maintenance" as const,
      unitId: "f2",
      unitName: "Flat 2",
    },
  ];

  it("gives each flat its own live stays and blocks, and lists stays with no flat", () => {
    const list = [
      b({ ref: "in-1", unitId: "f1", checkIn: "2027-01-02", checkOut: "2027-01-05" }),
      b({ ref: "gone", unitId: "f1", status: "cancelled" }),
      b({ ref: "airbnb", source: "airbnb", checkIn: "2027-01-06", checkOut: "2027-01-09" }),
      b({ ref: "other", apartment: "mini-flat-oba-ile", unitId: "f1" }),
    ];
    const { flats, unplaced } = flatsTaken(apartment, list, blocks);
    expect(flats).toEqual([
      { id: "f1", name: "Flat 1", taken: [{ from: "2027-01-02", to: "2027-01-05" }] },
      { id: "f2", name: "Flat 2", taken: [{ from: "2027-01-08", to: "2027-01-10", blocked: true }] },
    ]);
    expect(unplaced.map((x) => x.ref)).toEqual(["airbnb"]);
  });
});

describe("flatHeld", () => {
  const today = "2026-12-29";
  const stays = [
    { from: "2027-01-10", to: "2027-01-12" },
    { from: "2026-12-28", to: "2027-01-02" },
  ];

  it("says nothing about a flat that is free for the nights asked", () => {
    expect(flatHeld({ taken: stays }, "2027-01-02", "2027-01-10", today)).toBeNull();
  });

  it("says until when a flat with someone in it now is occupied", () => {
    expect(flatHeld({ taken: stays }, today, "2026-12-30", today)).toBe("occupied until Sat 2 Jan");
  });

  it("gives the dates of a stay that hasn't started", () => {
    expect(flatHeld({ taken: stays }, "2027-01-11", "2027-01-14", today)).toBe("booked 10 to 12 Jan");
  });

  it("names the earliest stay in the way", () => {
    expect(flatHeld({ taken: stays }, "2027-01-01", "2027-01-14", today)).toBe("occupied until Sat 2 Jan");
  });

  it("tells blocked nights from a guest's", () => {
    const now = [{ from: "2026-12-28", to: "2026-12-31", blocked: true }];
    const later = [{ from: "2027-01-08", to: "2027-01-10", blocked: true }];
    expect(flatHeld({ taken: now }, today, "2026-12-30", today)).toBe("blocked until Thu 31 Dec");
    expect(flatHeld({ taken: later }, "2027-01-08", "2027-01-09", today)).toBe("blocked 8 to 10 Jan");
  });
});

describe("payments", () => {
  it("confirms a booking only once it is paid in full", () => {
    expect(statusAfterPayment(47_000_000, 20_000_000)).toBe("awaiting-payment");
    expect(statusAfterPayment(47_000_000, 47_000_000)).toBe("confirmed");
  });

  it("reads amounts in naira, with commas, a naira sign or kobo", () => {
    const amount = (v: string) =>
      paymentSchema.safeParse({ ref: "SA-2501", amount: v, method: "transfer", receivedOn: "2026-12-18" });
    expect(amount("200,000").data?.amount).toBe(20_000_000);
    expect(amount("₦1,500.50").data?.amount).toBe(150_050);
    expect(amount("0").success).toBe(false);
    expect(amount("abc").success).toBe(false);
  });
});

describe("money owed", () => {
  it("is the unpaid balance on live bookings", () => {
    expect(owed(b({ total: 470_000, paid: 100_000 }))).toBe(370_000);
    expect(owed(b({ total: 470_000, paid: 100_000, status: "cancelled" }))).toBe(0);
    expect(owed(b({ source: "airbnb", total: undefined, paid: 0, guest: undefined }))).toBe(0);
    expect(totalOwed([b({ paid: 0 }), b({ paid: 470_000 })])).toBe(470_000);
  });
});

const validApartment = {
  name: "2-Bedroom Apartment",
  slug: "2-bedroom-oba-ile",
  area: "Lekki Phase 1",
  tagline: "Two bedrooms on a quiet street",
  summary: "A calm two-bedroom apartment a few minutes from Oba Ile first gate.",
  description: "Two bedrooms, two bathrooms and a long living room with morning light.",
  pricePerNight: "150000",
  cleaningFee: "20000",
  cautionFee: "100000",
  minNights: "2",
  maxGuests: "4",
  bedrooms: "2",
  beds: "2",
  bathrooms: "2",
  flats: [{ name: "Flat 1" }, { id: "0b9f6a3e-6c1d-4f0e-9a52-3c2f1d7e8a10", name: "Flat 2" }],
  sizeSqm: "120",
  amenities: ["wifi", "power"],
  houseRules: ["No parties or events."],
  checkIn: "From 2pm",
  checkOut: "By 12 noon",
  icalUrl: "https://www.airbnb.com/calendar/ical/12345.ics?s=abc",
  listed: "on",
  photos: [{ key: "apartments/abc/lounge.webp", alt: "Green sofa by a window" }],
};

describe("apartmentSchema", () => {
  it("accepts a complete apartment and turns form strings into numbers", () => {
    const r = apartmentSchema.safeParse(validApartment);
    expect(r.success).toBe(true);
    if (r.success) {
      // Typed in naira, stored in kobo.
      expect(r.data.pricePerNight).toBe(15_000_000);
      expect(r.data.listed).toBe(true);
    }
  });

  const fails = (over: Record<string, unknown>) => {
    const r = apartmentSchema.safeParse({ ...validApartment, ...over });
    return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
  };

  it("rejects bad values with the field that is wrong", () => {
    expect(fails({ slug: "The Residence" })).toEqual(["slug"]);
    expect(fails({ pricePerNight: "0" })).toEqual(["pricePerNight"]);
    expect(fails({ minNights: "0" })).toEqual(["minNights"]);
    expect(fails({ flats: [] })).toEqual(["flats"]);
    expect(fails({ flats: [{ name: "" }] })).toEqual(["flats.0.name"]);
    expect(fails({ amenities: [] })).toEqual(["amenities"]);
    expect(fails({ photos: [] })).toEqual(["photos"]);
    expect(fails({ photos: [{ key: "apartments/abc/a.webp", alt: "" }] })).toEqual(["photos.0.alt"]);
    expect(fails({ photos: [{ key: "../secret", alt: "A good photo" }] })).toEqual(["photos.0.key"]);
  });

  it("gives each flat its own name, whatever the case", () => {
    expect(fails({ flats: [{ name: "Flat 1" }, { name: "flat 1" }] })).toEqual(["flats"]);
    expect(fails({ flats: [{ id: "not-an-id", name: "Flat 1" }] })).toEqual(["flats.0.id"]);
  });

  it("only accepts an https calendar link to an .ics file, or none", () => {
    expect(fails({ icalUrl: "http://www.airbnb.com/calendar/ical/1.ics" })).toEqual(["icalUrl"]);
    expect(fails({ icalUrl: "https://www.airbnb.com/rooms/1" })).toEqual(["icalUrl"]);
    expect(fails({ icalUrl: "" })).toEqual([]);
  });

  it("treats an unticked listed checkbox, which browsers leave out of the form, as hidden", () => {
    const unticked: Record<string, unknown> = { ...validApartment };
    delete unticked.listed;
    const r = apartmentSchema.safeParse(unticked);
    expect(r.success).toBe(true);
    expect(r.data?.listed).toBe(false);
  });
});

describe("slugify", () => {
  it("makes a URL-safe slug from a name", () => {
    expect(slugify("The Residence, Ikoyi!")).toBe("the-residence-ikoyi");
    expect(slugify("  Ọ̀kè   House  ")).toBe("oke-house");
  });

  it("adds the area, unless the name already says it", () => {
    expect(slugFor("2-Bedroom Apartment", "Lekki Phase 1")).toBe("2-bedroom-apartment-lekki-phase-1");
    expect(slugFor("2-Bedroom, Oba Ile", "Oba Ile")).toBe("2-bedroom-oba-ile");
    expect(slugFor("Ikoyi Studio", "Ikoyi")).toBe("ikoyi-studio");
    expect(slugFor("Studio", "")).toBe("studio");
    expect(slugFor("", "Ikoyi")).toBe("ikoyi");
  });

  it("moves to the next free address", () => {
    expect(freeSlug("studio-ikoyi", [])).toBe("studio-ikoyi");
    expect(freeSlug("studio-ikoyi", ["studio-ikoyi"])).toBe("studio-ikoyi-2");
    expect(freeSlug("studio-ikoyi", ["studio-ikoyi", "studio-ikoyi-2"])).toBe("studio-ikoyi-3");
    expect(freeSlug("", ["x"])).toBe("");
  });
});

describe("blockSchema", () => {
  it("needs at least one night", () => {
    const r = blockSchema.safeParse({
      apartment: "2-bedroom-oba-ile",
      from: "2027-01-10",
      to: "2027-01-10",
      reason: "Maintenance",
    });
    expect(r.success).toBe(false);
  });

  it("names the flats it blocks, or none for a one-flat apartment", () => {
    const base = { apartment: "x", from: "2027-01-10", to: "2027-01-12", reason: "Maintenance" };
    const id = "0b9f6a3e-6c1d-4f0e-9a52-3c2f1d7e8a10";
    expect(blockSchema.parse(base).flats).toEqual([]);
    expect(blockSchema.parse({ ...base, flats: [id] }).flats).toEqual([id]);
    expect(blockSchema.safeParse({ ...base, flats: ["Flat 1"] }).success).toBe(false);
  });
});

describe("inviteSchema", () => {
  it("needs a name and a real email", () => {
    expect(inviteSchema.safeParse({ name: "Tunde", email: "tunde@example.com" }).success).toBe(true);
    expect(inviteSchema.safeParse({ name: "Tunde", email: "tunde" }).success).toBe(false);
    expect(inviteSchema.safeParse({ name: "", email: "tunde@example.com" }).success).toBe(false);
  });

  it("keeps only known permissions and lowercases the email", () => {
    const ok = inviteSchema.safeParse({ name: "Tunde", email: " Tunde@Example.com ", permissions: ["blog"] });
    expect(ok.data).toMatchObject({ email: "tunde@example.com", permissions: ["blog"] });
    expect(
      inviteSchema.safeParse({ name: "Tunde", email: "t@example.com", permissions: ["root"] }).success,
    ).toBe(false);
  });
});

describe("stayLabel", () => {
  it("writes a stay as a short range without dashes", () => {
    expect(stayLabel("2026-12-24", "2026-12-28")).toBe("24 to 28 Dec");
    expect(stayLabel("2026-12-31", "2027-01-03")).toBe("31 Dec to 3 Jan");
  });
});

describe("lagosDateTime", () => {
  it("shows when something arrived, in Lagos time", () => {
    expect(lagosDateTime("2026-12-18T08:14:00Z")).toBe("18 Dec, 9:14am");
    expect(lagosDateTime("2026-12-17T19:05:00Z")).toBe("17 Dec, 8:05pm");
  });
});
