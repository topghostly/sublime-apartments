import { z } from "zod";
import type { AmenityIcon } from "@/content/types";
import { BLOCK_REASONS, type AdminBooking } from "./types";

// One schema per form. The preview's server actions validate with these today;
// the connected version writes to Sanity and Neon after the same check.

export const AMENITY_OPTIONS: { icon: AmenityIcon; label: string }[] = [
  { icon: "power", label: "24-hour power" },
  { icon: "wifi", label: "Fibre Wi‑Fi" },
  { icon: "snowflake", label: "Air conditioning" },
  { icon: "shield", label: "Security" },
  { icon: "car", label: "Parking" },
  { icon: "kitchen", label: "Full kitchen" },
  { icon: "tv", label: "Smart TV" },
  { icon: "desk", label: "Desk for work" },
  { icon: "washer", label: "Washing machine" },
  { icon: "droplets", label: "Treated water, hot showers" },
  { icon: "sparkles", label: "Regular cleaning" },
  { icon: "concierge", label: "Host on WhatsApp" },
];

const amenityIcons = AMENITY_OPTIONS.map((a) => a.icon) as [AmenityIcon, ...AmenityIcon[]];

export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const text = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .min(
      min,
      min === 1
        ? `Add ${label}.`
        : `${label[0].toUpperCase()}${label.slice(1)} needs at least ${min} characters.`,
    )
    .max(max, `Keep ${label} under ${max} characters.`);

const whole = (min: number, max: number, message: string) =>
  z.coerce.number({ error: message }).int(message).min(min, message).max(max, message);

const icsLink = z
  .string()
  .trim()
  .refine((v) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return u.protocol === "https:" && u.pathname.endsWith(".ics");
    } catch {
      return false;
    }
  }, "Paste the calendar link from Airbnb. It starts with https:// and contains .ics.");

/** A ticked checkbox sends "on"; an unticked one sends nothing at all. */
const checkbox = z
  .union([z.literal("on"), z.boolean()])
  .optional()
  .transform((v) => v === "on" || v === true);

export const apartmentSchema = z.object({
  name: text(2, 60, "a name"),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes, like the-residence."),
  area: text(1, 60, "the area"),
  tagline: text(1, 80, "a tagline"),
  summary: text(20, 200, "the summary"),
  description: text(40, 4000, "the description"),
  pricePerNight: whole(1_000, 10_000_000, "Enter the nightly price in naira, for example 150000."),
  cleaningFee: whole(0, 1_000_000, "Enter the cleaning fee in naira, or 0."),
  cautionFee: whole(0, 5_000_000, "Enter the caution deposit in naira, or 0."),
  minNights: whole(1, 30, "Minimum stay is between 1 and 30 nights."),
  maxGuests: whole(1, 20, "Guests must be between 1 and 20."),
  bedrooms: whole(0, 10, "Bedrooms must be between 0 (studio) and 10."),
  beds: whole(1, 20, "Beds must be between 1 and 20."),
  bathrooms: whole(1, 10, "Bathrooms must be between 1 and 10."),
  sizeSqm: z
    .union([z.literal(""), whole(10, 2_000, "Size is in square metres, between 10 and 2000.")])
    .optional(),
  amenities: z.array(z.enum(amenityIcons)).min(1, "Pick at least one amenity."),
  houseRules: z.array(text(3, 200, "each rule")).max(20, "Keep it to 20 rules or fewer."),
  checkIn: text(1, 40, "a check-in time"),
  checkOut: text(1, 40, "a check-out time"),
  icalUrl: icsLink.optional(),
  listed: checkbox,
  photos: z
    .array(z.object({ name: z.string().min(1), alt: text(3, 150, "a short description of the photo") }))
    .min(1, "Add at least one photo. The first one is the cover."),
});

export type ApartmentInput = z.input<typeof apartmentSchema>;

export const blockSchema = z
  .object({
    apartment: z.string().min(1),
    from: z.iso.date("Pick the first night."),
    to: z.iso.date("Pick the day the block ends."),
    reason: z.enum(BLOCK_REASONS),
    note: z.string().trim().max(200).optional(),
  })
  .refine((v) => v.from < v.to, { message: "Block at least one night.", path: ["to"] });

/** A live booking that overlaps the range. Check-out day is free, as on the calendar. */
export function clashingBooking(
  range: { apartment: string; from: string; to: string },
  bookings: AdminBooking[],
): AdminBooking | undefined {
  return bookings.find(
    (b) =>
      b.status !== "cancelled" &&
      b.apartment === range.apartment &&
      b.checkIn < range.to &&
      range.from < b.checkOut,
  );
}

export const inviteSchema = z.object({
  name: text(1, 60, "their name"),
  email: z.email("Enter an email address, like name@example.com."),
});
