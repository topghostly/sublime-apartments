import type { Apartment } from "./types";

// Placeholder details until the client confirms prices, size and rules.
// Photos are licensed stand-ins (docs/credits.md) until the real shoot.
export const apartments: Apartment[] = [
  {
    slug: "the-residence",
    name: "The Residence",
    area: "Lekki Phase 1",
    city: "Lagos",
    tagline: "Two bedrooms, steady power and a quiet street in Lekki Phase 1.",
    summary:
      "A two-bedroom apartment for up to four guests, ten minutes from Admiralty Way. Both bedrooms have their own bathroom, the power stays on, and someone answers the phone at any hour.",
    description: [
      "The Residence is a two-bedroom apartment on a quiet street in Lekki Phase 1. It is set up for people who are in Lagos to get something done, whether that is a week of meetings, a family visit or a wedding weekend, and who want to come back to somewhere calm.",
      "The living room opens onto a balcony with afternoon light. The kitchen is fully equipped, so you can cook a proper meal or just make coffee before the traffic starts. There is a desk with a good chair by the window, and fibre internet that holds up on video calls.",
      "Both bedrooms have their own bathroom. The main bedroom has a king bed and the second has a queen, and each has its own air conditioning. Power runs on the grid with an inverter and a generator behind it, so the lights and the AC stay on.",
    ],
    pricePerNight: 150000,
    cleaningFee: 20000,
    cautionFee: 100000,
    minNights: 2,
    maxGuests: 4,
    bedrooms: 2,
    beds: 2,
    bathrooms: 2,
    sizeSqm: 120,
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
      { src: "/images/residence/workspace.webp", alt: "Desk by the window, set up for work" },
      {
        src: "/images/residence/linen.webp",
        alt: "Fresh white bed linen striped with light from the blinds",
      },
      { src: "/images/residence/towels.webp", alt: "Folded towels in a patch of evening sun" },
    ],
    amenities: [
      { icon: "power", label: "24-hour power: grid, inverter and generator" },
      { icon: "wifi", label: "Fibre Wi‑Fi, fine for video calls" },
      { icon: "snowflake", label: "Air conditioning in every room" },
      { icon: "shield", label: "Gated street with a guard at night" },
      { icon: "car", label: "Parking for one car" },
      { icon: "kitchen", label: "Full kitchen with a gas cooker and microwave" },
      { icon: "tv", label: "Smart TV with Netflix and DStv" },
      { icon: "desk", label: "Desk and proper chair" },
      { icon: "washer", label: "Washing machine and iron" },
      { icon: "droplets", label: "Treated water and hot showers" },
      { icon: "sparkles", label: "Cleaning every three days" },
      { icon: "concierge", label: "Host on WhatsApp, any hour" },
    ],
    houseRules: [
      "No parties or events.",
      "No smoking inside the apartment. The balcony is fine.",
      "Up to four guests stay overnight. Day visitors are welcome until 10pm.",
      "Quiet hours are from 10pm to 7am.",
      "Bring a government photo ID to check in.",
      "We hold a ₦100,000 caution deposit and return it within 48 hours of check-out.",
    ],
    checkIn: "From 2pm",
    checkOut: "By 12 noon",
    booked: [
      { from: "2026-12-16", to: "2026-12-20" },
      { from: "2026-12-24", to: "2026-12-28" },
      { from: "2026-12-31", to: "2027-01-03" },
      { from: "2027-01-08", to: "2027-01-10" },
      { from: "2027-01-15", to: "2027-01-18" },
      { from: "2027-02-06", to: "2027-02-09" },
    ],
  },
];

export function getApartment(slug: string): Apartment | undefined {
  return apartments.find((a) => a.slug === slug);
}
