import type { Amenity, Apartment } from "./types";
import { kobo } from "../lib/money";
import { miniFlat, singleRoom, twoBedroom } from "./photos";

// The client's three unit types, from his flyer and house rules (December 2026). Prices are per
// night. The flyer gives no cleaning fee, deposit amount, minimum stay or room sizes, so those
// stay at zero or unset and the site leaves them out until he confirms them in the admin.
// Photos are the client's own, listed in ./photos.ts.

const shared: Amenity[] = [
  { icon: "power", label: "24-hour electricity" },
  { icon: "wifi", label: "24-hour internet" },
  { icon: "lock", label: "Smart lock on the door" },
  { icon: "snowflake", label: "Air conditioner (AC)" },
  { icon: "droplets", label: "Hot water for bathing" },
];

const setting: Amenity[] = [
  { icon: "shield", label: "Safe area" },
  { icon: "leaf", label: "Quiet area" },
];

/** The client's house rules, worded for the website. */
function houseRules(guests: number, { kitchen }: { kitchen: boolean }): string[] {
  return [
    `Only the people you told us about can stay. Not more than ${guests} people.`,
    "No pets or animals. If we find one, your booking ends and we will not return your money.",
    "Please don't move the furniture.",
    "Don't eat in the bedroom.",
    ...(kitchen ? ["Clean the kitchen after you use it."] : []),
    "Switch off the lights, water heater, AC and other electronics when you are not using them, and when you go out.",
    "Close the windows and lock the doors when you go out.",
    "Tell the house manager at least 30 minutes before you leave, so they can check the apartment. If you don't tell them, we may keep your caution fee.",
    "Leave by 12 noon. If you leave later, you will pay for one more day.",
    "If you damage anything, you will pay for it in full before you leave.",
  ];
}

/**
 * The flats of one type, in order. The seed creates them in the admin. These names are
 * placeholders until the door numbers are confirmed; rename them on each apartment's admin page.
 */
const flats = (...names: string[]) => ({ units: names.length, flats: names.map((name) => ({ name })) });

/** The type whose flats each have their own look (content/photos.ts). */
export const TWO_BEDROOM = "2-bedroom-oba-ile";

export const apartments: Apartment[] = [
  {
    slug: TWO_BEDROOM,
    name: "2-Bedroom Apartment",
    area: "Oba Ile",
    city: "Akure",
    tagline: "Two bedrooms, a living room and a full kitchen. For up to 4 people.",
    summary:
      "A 2-bedroom apartment in Oba Ile, Akure, with a living room, a kitchen and its own washing machine. Electricity and internet are on 24 hours a day, and the door has a smart lock.",
    description: [
      "This 2-bedroom apartment is in a quiet, safe part of Oba Ile, just inside First Gate. It is good for a family visiting Akure, for people who travel together for work, or for anyone who wants more space than a hotel room.",
      "The living room has a sofa, a dining table and a TV. The kitchen has its own washing machine, so you can cook and wash your clothes without going out.",
      "The two bedrooms have AC, and there is a water heater, so you can bathe with hot water. Electricity and internet are on 24 hours a day.",
    ],
    pricePerNight: kobo(120_000),
    cleaningFee: 0,
    cautionFee: 0,
    minNights: 1,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    ...flats("Flat 1", "Flat 2", "Flat 3", "Flat 4", "Flat 5", "Flat 6"),
    images: [
      twoBedroom.masksLiving,
      twoBedroom.masksBedroom,
      twoBedroom.masksDining,
      twoBedroom.masksBedroom2,
      twoBedroom.skylineLiving,
      twoBedroom.musiciansLiving,
      twoBedroom.riverLounge,
      twoBedroom.masksBathroom,
    ],
    amenities: [
      ...shared,
      { icon: "kitchen", label: "Kitchen for cooking" },
      { icon: "washer", label: "Washing machine" },
      { icon: "tv", label: "TV in the living room" },
      ...setting,
    ],
    houseRules: houseRules(4, { kitchen: true }),
    checkIn: "From 2pm",
    checkOut: "By 12 noon",
    booked: [],
  },
  {
    slug: "mini-flat-oba-ile",
    name: "Mini Flat",
    area: "Oba Ile",
    city: "Akure",
    tagline: "One bedroom, with its own living room and kitchen. For up to 2 people.",
    summary:
      "A mini flat for up to 2 people. It has a bedroom, a living room, and a kitchen with a washing machine. Electricity and internet are on 24 hours a day.",
    description: [
      "A mini flat has one bedroom, and its own living room and kitchen. You can sleep in one room, and sit, eat or work in the other. It is good for two people, or for one person who is staying in Akure for some days.",
      "The kitchen has a gas cooker, a fridge, a microwave and a washing machine. The bedroom has AC. There is a water heater, so you can bathe with hot water, and the door has a smart lock.",
      "Electricity and internet are on 24 hours a day. It is in a quiet, safe part of Oba Ile, just inside First Gate.",
    ],
    pricePerNight: kobo(100_000),
    cleaningFee: 0,
    cautionFee: 0,
    minNights: 1,
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    ...flats("Flat 7", "Flat 8"),
    images: [miniFlat.living, miniFlat.bedroom, miniFlat.kitchen, miniFlat.lounge, miniFlat.bedroomWindow],
    amenities: [
      ...shared,
      { icon: "kitchen", label: "Kitchen for cooking" },
      { icon: "washer", label: "Washing machine" },
      ...setting,
    ],
    houseRules: houseRules(2, { kitchen: true }),
    checkIn: "From 2pm",
    checkOut: "By 12 noon",
    booked: [],
  },
  {
    slug: "single-room-oba-ile",
    name: "Single Room",
    area: "Oba Ile",
    city: "Akure",
    tagline: "A private room for one or two people, for one night or a few days.",
    summary:
      "Our lowest price: a private room for up to 2 people. It has AC, a smart lock on the door, and electricity and internet 24 hours a day.",
    description: [
      "This is a private room for one night or a few days in Akure. It is good for one person, or for two people who need a good bed and not a whole flat.",
      "The room has AC, a TV, a fridge, a microwave and a wardrobe. There is a water heater, so you can bathe with hot water, and the door has a smart lock.",
      "Electricity and internet are on 24 hours a day. It is in a quiet, safe part of Oba Ile, just inside First Gate.",
    ],
    pricePerNight: kobo(50_000),
    cleaningFee: 0,
    cautionFee: 0,
    minNights: 1,
    maxGuests: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    ...flats("Room 1"),
    images: [singleRoom.room, singleRoom.bed, singleRoom.wardrobe],
    amenities: [...shared, ...setting],
    houseRules: houseRules(2, { kitchen: false }),
    checkIn: "From 2pm",
    checkOut: "By 12 noon",
    booked: [],
  },
];

export function getApartment(slug: string): Apartment | undefined {
  return apartments.find((a) => a.slug === slug);
}
