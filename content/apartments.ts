import type { Amenity, Apartment } from "./types";
import { kobo } from "../lib/money";

// The client's three unit types, from his flyer and house rules (December 2026). Prices are per
// night. The flyer gives no cleaning fee, deposit amount, minimum stay or room sizes, so those
// stay at zero or unset and the site leaves them out until he confirms them in the admin.
// Photos are licensed stand-ins (docs/credits.md) until the real photos arrive.

const shared: Amenity[] = [
  { icon: "power", label: "24-hour electricity" },
  { icon: "wifi", label: "24-hour internet" },
  { icon: "lock", label: "Smart lock doors" },
  { icon: "snowflake", label: "Air conditioning" },
  { icon: "droplets", label: "Water heater for hot showers" },
];

const setting: Amenity[] = [
  { icon: "shield", label: "Safe, secure environment" },
  { icon: "leaf", label: "Quiet, serene area" },
];

/** The client's house rules, worded for the website. */
function houseRules(guests: number, { kitchen }: { kitchen: boolean }): string[] {
  return [
    `Only the guests registered with us may stay, up to ${guests}.`,
    "No pets or animals, for any reason. If one is found, the booking ends without a refund.",
    "Please don't rearrange the furniture.",
    "No eating in the bedrooms.",
    ...(kitchen ? ["Clean the kitchen after you use it."] : []),
    "Switch off the lights, water heater, air conditioning and electronics when you aren't using them or when you go out.",
    "Close the windows and lock the doors when you leave.",
    "Tell the house manager at least 30 minutes before you check out, so they can inspect the apartment. Without that, the security deposit may be kept.",
    "Leaving after 12 noon is charged as a full extra day.",
    "Any damage to the apartment is paid for in full before you leave.",
  ];
}

/**
 * The flats of one type, in order. The seed creates them in the admin. These names are
 * placeholders until the door numbers are confirmed; rename them on each apartment's admin page.
 */
const flats = (...names: string[]) => ({ units: names.length, flats: names.map((name) => ({ name })) });

export const apartments: Apartment[] = [
  {
    slug: "2-bedroom-oba-ile",
    name: "2-Bedroom Apartment",
    area: "Oba Ile",
    city: "Akure",
    tagline: "Two bedrooms, a living room and a full kitchen, for up to four guests.",
    summary:
      "A two-bedroom apartment in Oba Ile, Akure, with a living room, a fitted kitchen and a washing machine of its own. Electricity and internet run around the clock, and the doors open with a smart lock.",
    description: [
      "A two-bedroom apartment in a quiet, secure part of Oba Ile, just inside First Gate. It suits a family visiting Akure, colleagues on a work trip, or anyone who wants more room than a hotel gives them.",
      "The living room has a sofa, a dining table and a TV. The kitchen is fitted and has its own washing machine, so a longer stay is easy.",
      "Both bedrooms have air conditioning, and a water heater means hot showers. Electricity and internet are on 24 hours a day.",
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
      { src: "/images/residence/lounge.webp", alt: "Green sofa by a window with a view of city towers" },
      {
        src: "/images/residence/living.webp",
        alt: "Living room with a cream sofa and afternoon sun through tall windows",
      },
      {
        src: "/images/residence/bedroom-main.webp",
        alt: "Main bedroom with a low wooden bed and warm wall lights",
      },
      {
        src: "/images/residence/kitchen.webp",
        alt: "Kitchen with white cabinets, a gas cooker and morning light",
      },
      {
        src: "/images/residence/dining.webp",
        alt: "Dining table and chairs with sunlight through a glass-block wall",
      },
      {
        src: "/images/residence/bedroom-second.webp",
        alt: "Second bedroom with a queen bed and a window over the city",
      },
      {
        src: "/images/residence/bathroom.webp",
        alt: "Bright bathroom with a freestanding bath and twin basins",
      },
      { src: "/images/residence/towels.webp", alt: "Folded towels in a patch of evening sun" },
    ],
    amenities: [
      ...shared,
      { icon: "kitchen", label: "Fitted kitchen" },
      { icon: "washer", label: "Washing machine in the apartment" },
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
    tagline: "A one-bedroom flat with its own living room and kitchen, for up to two guests.",
    summary:
      "A mini flat for up to two guests: a bedroom, a separate living room and a fitted kitchen with a washing machine. Electricity and internet run around the clock.",
    description: [
      "A mini flat is a one-bedroom flat with its own living room and kitchen, so you get a private bedroom and somewhere separate to sit, eat and work. It suits a couple, or one person staying in Akure for more than a night or two.",
      "The kitchen is fitted and has a washing machine, and the bedroom has air conditioning. A water heater means hot showers, and the doors open with a smart lock.",
      "Electricity and internet are on 24 hours a day, in a quiet, secure part of Oba Ile, just inside First Gate.",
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
    images: [
      {
        src: "/images/studio/dining.webp",
        alt: "Dining table by a wall of windows, with the living area beyond",
      },
      {
        src: "/images/studio/kitchen.webp",
        alt: "Kitchen with walnut cabinets, a stone island and a built-in oven",
      },
      {
        src: "/images/studio/bedroom.webp",
        alt: "Queen bed with striped cushions against a warm brown wall",
      },
      {
        src: "/images/studio/breakfast-bar.webp",
        alt: "Breakfast bar with three white stools and a stone counter",
      },
      {
        src: "/images/studio/bathroom.webp",
        alt: "Bright bathroom with a walk-in shower, a bath and a white vanity",
      },
      { src: "/images/studio/linen.webp", alt: "Soft white bedding and cushions on the queen bed" },
    ],
    amenities: [
      ...shared,
      { icon: "kitchen", label: "Fitted kitchen" },
      { icon: "washer", label: "Washing machine in the flat" },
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
    tagline: "A private room for one or two guests, for a night or a short stay.",
    summary:
      "Our most affordable option: a private room for up to two guests, with air conditioning, a smart lock on the door, and electricity and internet around the clock.",
    description: [
      "A private room for a night or a short stay in Akure, for one person or a couple who need a comfortable bed rather than a whole flat.",
      "The room has air conditioning, a water heater for hot showers and a smart lock on the door. Electricity and internet are on 24 hours a day, in a quiet, secure part of Oba Ile, just inside First Gate.",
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
    images: [
      {
        src: "/images/studio/studio-room.webp",
        alt: "Room with a made bed, a wooden desk and tall windows",
      },
      {
        src: "/images/residence/linen.webp",
        alt: "Fresh white bed linen striped with light from the blinds",
      },
      { src: "/images/studio/bedside.webp", alt: "Bedside table and lamp in low evening light" },
      {
        src: "/images/residence/wall-light.webp",
        alt: "A warm wall light glowing beside the bed at night",
      },
      { src: "/images/residence/workspace.webp", alt: "Small desk by the window" },
    ],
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
