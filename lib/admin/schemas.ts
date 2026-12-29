import { z } from "zod";
import type { AmenityIcon } from "@/content/types";
import { BLOCK_REASONS } from "./types";
import { ALL_PERMISSIONS, type Permission } from "@/lib/auth/permissions";
import { parseNaira } from "@/lib/money";

// One schema per form. Server actions validate with these before writing to Neon.
// Amounts are typed in naira and come out of these schemas in kobo.

export const AMENITY_OPTIONS: { icon: AmenityIcon; label: string }[] = [
  { icon: "power", label: "24-hour electricity" },
  { icon: "wifi", label: "24-hour internet" },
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
  { icon: "lock", label: "Smart lock doors" },
  { icon: "leaf", label: "Quiet, serene area" },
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

/**
 * The web address made from an apartment's name and area, so two 2-bedrooms in different
 * areas never share one: "2-Bedroom Apartment", "Oba Ile" → 2-bedroom-apartment-oba-ile.
 * The area is left out when the name already says it.
 */
export function slugFor(name: string, area: string): string {
  const n = slugify(name);
  const where = slugify(area);
  if (!where || `-${n}-`.includes(`-${where}-`)) return n;
  return n ? `${n}-${where}` : where;
}

/** `base` if no other apartment uses it, otherwise the first free base-2, base-3 and so on. */
export function freeSlug(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!base || !used.has(base)) return base;
  let i = 2;
  while (used.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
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

/** An amount typed in naira ("150,000" or "₦150,000.50"), between `min` and `max` naira. Gives kobo. */
const money = (min: number, max: number, message: string) =>
  z.union([z.string(), z.number()]).transform((v, ctx) => {
    const k = parseNaira(String(v));
    if (k === null || k < min * 100 || k > max * 100) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return k;
  });

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `Keep ${label} under ${max} characters.`).optional();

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
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes, like 2-bedroom-oba-ile."),
  area: text(1, 60, "the area"),
  tagline: text(1, 80, "a tagline"),
  summary: text(20, 200, "the summary"),
  description: text(40, 4000, "the description"),
  pricePerNight: money(1_000, 10_000_000, "Enter the nightly price in naira, for example 150000."),
  cleaningFee: money(0, 1_000_000, "Enter the cleaning fee in naira, or 0."),
  cautionFee: money(0, 5_000_000, "Enter the security deposit in naira, or 0."),
  minNights: whole(1, 30, "Minimum stay is between 1 and 30 nights."),
  maxGuests: whole(1, 20, "Guests must be between 1 and 20."),
  bedrooms: whole(0, 10, "Bedrooms must be between 0 (studio) and 10."),
  beds: whole(1, 20, "Beds must be between 1 and 20."),
  bathrooms: whole(1, 10, "Bathrooms must be between 1 and 10."),
  flats: z
    .array(
      z.object({
        id: z.uuid().optional(),
        name: text(1, 30, "a name for each flat, like Flat 1"),
      }),
    )
    .min(1, "Add at least one flat.")
    .max(50, "Keep it to 50 flats or fewer.")
    .refine((flats) => new Set(flats.map((f) => f.name.toLowerCase())).size === flats.length, {
      message: "Give each flat its own name.",
    }),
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
    .array(
      z.object({
        key: z.string().regex(/^apartments\/[\w-]+\/[\w.-]+$/, "Upload the photo again."),
        alt: text(3, 150, "a short description of the photo"),
      }),
    )
    .min(1, "Add at least one photo. The first one is the cover.")
    .max(30, "Keep it to 30 photos or fewer."),
});

export type ApartmentInput = z.input<typeof apartmentSchema>;

export const blockSchema = z
  .object({
    apartment: z.string().min(1),
    from: z.iso.date("Pick the first night."),
    to: z.iso.date("Pick the day the block ends."),
    reason: z.enum(BLOCK_REASONS),
    /** The flats to take off sale. Empty for a one-flat apartment, whose form doesn't ask. */
    flats: z.array(z.uuid("Pick the flats again.")).max(50).default([]),
    note: z.string().trim().max(200).optional(),
  })
  .refine((v) => v.from < v.to, { message: "Block at least one night.", path: ["to"] });

/** Booking sources the admin can enter. Website bookings come from the site; Airbnb from its calendar. */
export const ADMIN_BOOKING_SOURCES = ["whatsapp", "phone"] as const;

export const newBookingSchema = z
  .object({
    apartment: z.string().min(1, "Pick an apartment."),
    checkIn: z.iso.date("Pick the check-in date."),
    checkOut: z.iso.date("Pick the check-out date."),
    guests: whole(1, 20, "Guests must be between 1 and 20."),
    guestName: text(2, 80, "the guest's name"),
    guestPhone: z
      .string()
      .trim()
      .refine((v) => /^\+?[\d\s()-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7, {
        message: "Enter a phone number with the country code, like +234 803 000 0000.",
      }),
    guestEmail: z
      .union([
        z.literal(""),
        z.string().trim().toLowerCase().pipe(z.email("Enter an email address, or leave it empty.")),
      ])
      .optional(),
    source: z.enum(ADMIN_BOOKING_SOURCES),
    /** Empty means the first flat free for every night. */
    flat: z.union([z.literal(""), z.uuid("Pick the flat again.")]).optional(),
    /** Empty means the usual price: nights × nightly rate, plus cleaning. */
    total: z
      .union([z.literal(""), money(0, 100_000_000, "Enter the agreed total in naira, like 470000.")])
      .optional(),
    note: optionalText(500, "the note"),
  })
  .refine((v) => v.checkIn < v.checkOut, {
    message: "Check-out must be after check-in.",
    path: ["checkOut"],
  });

export const MANUAL_PAYMENT_METHODS = ["transfer", "cash", "card"] as const;

export const paymentSchema = z.object({
  ref: z.string().regex(/^SA-\d+$/, "That booking no longer exists."),
  amount: money(1, 100_000_000, "Enter the amount received in naira, like 200000."),
  method: z.enum(MANUAL_PAYMENT_METHODS, "Pick how it was paid."),
  reference: optionalText(80, "the reference"),
  receivedOn: z.iso.date("Pick the day it was received."),
  note: optionalText(200, "the note"),
});

export const inviteSchema = z.object({
  name: text(1, 60, "their name"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter an email address, like name@example.com.")),
  permissions: z.array(z.enum(ALL_PERMISSIONS as [Permission, ...Permission[]])).default([]),
});
