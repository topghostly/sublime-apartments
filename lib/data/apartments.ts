import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, eq, gte, inArray, isNotNull, isNull, ne, or, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { websitePhotos } from "@/lib/photos";
import { websiteWords } from "@/lib/website-words";
import { photoUrl } from "@/lib/storage-url";
import type { Apartment } from "@/content/types";
import { fullRanges, type Taken } from "@/lib/availability";

// Apartments as the website shows them. Cached and tagged: the admin calls
// updateTag(APARTMENTS_TAG) after any change to an apartment, booking or block, so the site
// updates straight away while ordinary visits never touch the database.

export const APARTMENTS_TAG = "apartments";

type Row = typeof schema.apartments.$inferSelect;

/** What holds flats: live bookings, unexpired holds and blocks, from a week ago on. Each takes one. */
async function takenRanges(ids: string[]): Promise<Map<string, Taken[]>> {
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
  const [booked, blocked] = await Promise.all([
    db
      .select({
        id: schema.bookings.apartmentId,
        from: schema.bookings.checkIn,
        to: schema.bookings.checkOut,
      })
      .from(schema.bookings)
      .where(
        and(
          inArray(schema.bookings.apartmentId, ids),
          ne(schema.bookings.status, "cancelled"),
          // An unpaid booking whose hold ran out no longer takes the dates.
          or(isNull(schema.bookings.holdUntil), sql`${schema.bookings.holdUntil} > now()`),
          gte(schema.bookings.checkOut, since),
        ),
      ),
    db
      .select({
        id: schema.blocks.apartmentId,
        from: schema.blocks.from,
        to: schema.blocks.to,
      })
      .from(schema.blocks)
      .where(and(inArray(schema.blocks.apartmentId, ids), gte(schema.blocks.to, since))),
  ]);
  const map = new Map<string, Taken[]>();
  for (const { id, ...range } of [...booked, ...blocked]) map.set(id, [...(map.get(id) ?? []), range]);
  return map;
}

const wordsOf = ({ tagline, summary, description, amenities, houseRules }: Row) => ({
  tagline,
  summary,
  description,
  amenities,
  houseRules,
});

/** Rows to the shape the pages already use. */
async function toApartments(rows: Row[], audience: "public" | "admin"): Promise<Apartment[]> {
  if (!rows.length) return [];
  const ids = rows.map((r) => r.id);
  const [photos, flats, taken] = await Promise.all([
    db
      .select()
      .from(schema.apartmentPhotos)
      .where(inArray(schema.apartmentPhotos.apartmentId, ids))
      .orderBy(asc(schema.apartmentPhotos.position)),
    db
      .select({
        apartmentId: schema.apartmentUnits.apartmentId,
        id: schema.apartmentUnits.id,
        name: schema.apartmentUnits.name,
      })
      .from(schema.apartmentUnits)
      .where(inArray(schema.apartmentUnits.apartmentId, ids))
      .orderBy(asc(schema.apartmentUnits.position), asc(schema.apartmentUnits.name)),
    takenRanges(ids),
  ]);
  const flatsOf = (id: string) =>
    flats.filter((f) => f.apartmentId === id).map(({ id, name }) => ({ id, name }));
  const photosOf = (id: string) =>
    photos.filter((p) => p.apartmentId === id).map((p) => ({ src: photoUrl(p.key), alt: p.alt, key: p.key }));
  return rows.map((r) => {
    const own = flatsOf(r.id);
    // Never zero: an apartment with no flats left would otherwise look free every night.
    const units = Math.max(1, own.length);
    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      area: r.area,
      city: r.city,
      pricePerNight: r.pricePerNight,
      cleaningFee: r.cleaningFee,
      cautionFee: r.cautionFee,
      minNights: r.minNights,
      maxGuests: r.maxGuests,
      bedrooms: r.bedrooms,
      beds: r.beds,
      bathrooms: r.bathrooms,
      units,
      flats: audience === "admin" ? own : undefined,
      sizeSqm: r.sizeSqm ?? undefined,
      images: audience === "public" ? websitePhotos(r.slug, photosOf(r.id)) : photosOf(r.id),
      ...(audience === "public" ? websiteWords(r.slug, r) : wordsOf(r)),
      checkIn: r.checkIn,
      checkOut: r.checkOut,
      // The Airbnb link exposes the calendar: never send it to the website.
      icalUrl: audience === "admin" ? (r.icalUrl ?? undefined) : undefined,
      listed: r.listed,
      archived: !!r.archivedAt,
      // Only nights where every unit is taken: the website never learns how many are left.
      booked: fullRanges(taken.get(r.id) ?? [], units),
    };
  });
}

const onWebsite = and(eq(schema.apartments.listed, true), isNull(schema.apartments.archivedAt));

/** Apartments shown on the website, in their set order. */
export async function getListedApartments(): Promise<Apartment[]> {
  "use cache";
  cacheTag(APARTMENTS_TAG);
  cacheLife("hours");
  const rows = await db
    .select()
    .from(schema.apartments)
    .where(onWebsite)
    .orderBy(asc(schema.apartments.position), asc(schema.apartments.createdAt));
  return toApartments(rows, "public");
}

/**
 * One apartment for its own page. Cached by its address rather than picked out of
 * getListedApartments: on a page whose address varies, Next keeps cached data that doesn't depend
 * on the address with the page's shell, and the first visitor after a change would be served the
 * old prices and dates.
 */
export async function getListedApartment(slug: string): Promise<Apartment | undefined> {
  "use cache";
  cacheTag(APARTMENTS_TAG);
  cacheLife("hours");
  const rows = await db
    .select()
    .from(schema.apartments)
    .where(and(onWebsite, eq(schema.apartments.slug, slug)));
  return (await toApartments(rows, "public"))[0];
}

/* ---------- Admin: every apartment, fresh on each request ---------- */

/** Apartments still in use, listed or hidden. Archived ones are left out. */
export async function getAllApartments(): Promise<Apartment[]> {
  const rows = await db
    .select()
    .from(schema.apartments)
    .where(isNull(schema.apartments.archivedAt))
    .orderBy(asc(schema.apartments.position), asc(schema.apartments.createdAt));
  return toApartments(rows, "admin");
}

export async function getArchivedApartments(): Promise<Apartment[]> {
  const rows = await db
    .select()
    .from(schema.apartments)
    .where(isNotNull(schema.apartments.archivedAt))
    .orderBy(asc(schema.apartments.name));
  return toApartments(rows, "admin");
}

/** Every apartment's web address and name, archived ones too: an address is never reused. */
export async function takenSlugs(): Promise<{ slug: string; name: string }[]> {
  return db.select({ slug: schema.apartments.slug, name: schema.apartments.name }).from(schema.apartments);
}

export async function getApartmentForAdmin(slug: string): Promise<Apartment | undefined> {
  const rows = await db.select().from(schema.apartments).where(eq(schema.apartments.slug, slug)).limit(1);
  return (await toApartments(rows, "admin"))[0];
}
