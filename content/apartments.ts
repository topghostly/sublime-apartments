import type { Apartment } from "./types";
import { kobo } from "../lib/money";

// Placeholder details until the client confirms prices, size and rules.
// Photos are licensed stand-ins (docs/credits.md) until the real shoot.
export const apartments: Apartment[] = [
  {
    slug: "2-bedroom-lekki-phase-1",
    name: "2-Bedroom Apartment",
    area: "Lekki Phase 1",
    city: "Lagos",
    tagline: "Two bedrooms, steady power and a quiet street in Lekki Phase 1.",
    summary:
      "A two-bedroom apartment for up to four guests, ten minutes from Admiralty Way. Both bedrooms have their own bathroom, the power stays on, and someone answers the phone at any hour.",
    description: [
      "A two-bedroom apartment on a quiet street in Lekki Phase 1, set up for people who are in Lagos to get something done, whether that is a week of meetings, a family visit or a wedding weekend, and who want to come back to somewhere calm.",
      "The living room opens onto a balcony with afternoon light. The kitchen is fully equipped, so you can cook a proper meal or just make coffee before the traffic starts. There is a desk with a good chair by the window, and fibre internet that holds up on video calls.",
      "Both bedrooms have their own bathroom. The main bedroom has a king bed and the second has a queen, and each has its own air conditioning. Power runs on the grid with an inverter and a generator behind it, so the lights and the AC stay on.",
    ],
    pricePerNight: kobo(150_000),
    cleaningFee: kobo(20_000),
    cautionFee: kobo(100_000),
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
  {
    slug: "studio-lekki-phase-1",
    name: "Studio Apartment",
    area: "Lekki Phase 1",
    city: "Lagos",
    tagline: "An open-plan studio for one or two, with a proper desk and a view over the city.",
    summary:
      "A studio for up to two guests, set up for work trips and short stays. One open room with a queen bed, a desk by the window and a full kitchen, plus a dining corner and a walk-in shower.",
    description: [
      "One open room on a high floor in Lekki Phase 1, with the bed at one end and a desk at the other, by a window that looks across the city. It suits one person in Lagos for work, or a couple who want somewhere quiet and close to everything.",
      "The kitchen has walnut cabinets, a stone counter, an oven and a gas hob, so you can cook properly or just make breakfast at the bar. The dining corner seats four if a friend comes round.",
      "The bed is a queen with good linen. The bathroom has a walk-in shower with hot water. Power runs on the grid with an inverter and a generator behind it, and the fibre internet holds up on video calls.",
    ],
    pricePerNight: kobo(85_000),
    cleaningFee: kobo(15_000),
    cautionFee: kobo(50_000),
    minNights: 1,
    maxGuests: 2,
    bedrooms: 0,
    beds: 1,
    bathrooms: 1,
    sizeSqm: 48,
    images: [
      {
        src: "/images/studio/studio-room.webp",
        alt: "Open-plan studio with a wooden desk, a made bed and the city through tall windows",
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
        src: "/images/studio/dining.webp",
        alt: "Dining table by a wall of windows, with the living area beyond",
      },
      {
        src: "/images/studio/bathroom.webp",
        alt: "Bright bathroom with a walk-in shower, a bath and a white vanity",
      },
      {
        src: "/images/studio/bedside.webp",
        alt: "Bedside table and lamp in low evening light",
      },
      { src: "/images/studio/linen.webp", alt: "Soft white bedding and cushions on the queen bed" },
    ],
    amenities: [
      { icon: "power", label: "24-hour power: grid, inverter and generator" },
      { icon: "wifi", label: "Fibre Wi‑Fi, fine for video calls" },
      { icon: "desk", label: "Desk by the window and a proper chair" },
      { icon: "snowflake", label: "Air conditioning" },
      { icon: "kitchen", label: "Full kitchen with an oven and gas hob" },
      { icon: "shield", label: "Building with a guard and lift" },
      { icon: "tv", label: "Smart TV with Netflix" },
      { icon: "washer", label: "Washing machine and iron" },
      { icon: "droplets", label: "Hot walk-in shower" },
      { icon: "concierge", label: "Host on WhatsApp, any hour" },
    ],
    houseRules: [
      "No parties or events.",
      "No smoking inside the apartment.",
      "Up to two guests stay overnight. Day visitors are welcome until 10pm.",
      "Quiet hours are from 10pm to 7am.",
      "Bring a government photo ID to check in.",
      "We hold a ₦50,000 caution deposit and return it within 48 hours of check-out.",
    ],
    checkIn: "From 2pm",
    checkOut: "By 12 noon",
    booked: [],
  },
];

export function getApartment(slug: string): Apartment | undefined {
  return apartments.find((a) => a.slug === slug);
}
