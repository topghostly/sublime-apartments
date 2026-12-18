"use server";

import type { z } from "zod";
import { after } from "next/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { and, count, eq, gt, inArray, isNull, lt, ne, notInArray, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import {
  AMENITY_OPTIONS,
  apartmentSchema,
  blockSchema,
  freeSlug,
  inviteSchema,
  newBookingSchema,
  paymentSchema,
} from "@/lib/admin/schemas";
import { HOLD_HOURS, stayLabel, statusAfterPayment } from "@/lib/admin/bookings";
import { holdExpiredSql } from "@/lib/data/admin";
import { lagosToday } from "@/lib/admin/time";
import { nightsBetween } from "@/lib/booking";
import { naira } from "@/lib/money";
import { APARTMENTS_TAG } from "@/lib/data/apartments";
import { requirePermission, requireUser, startSession, type CurrentUser } from "@/lib/auth/session";
import {
  ALL_PERMISSIONS,
  isPermission,
  PERMISSIONS,
  type Access,
  type Permission,
} from "@/lib/auth/permissions";
import { randomToken, sameHash, sha256 } from "@/lib/auth/tokens";
import { relyingParty } from "@/lib/auth/relying-party";
import { deletePhotos, photoExists, photoUploadUrl, PHOTO_TYPES, type PhotoType } from "@/lib/storage";
import { telegram } from "@/lib/alerts";

// Every admin form posts here. Each action checks the person's permission first, validates
// with the same schema the form shows errors from, then writes to Neon.

export type FormState = {
  status: "idle" | "error" | "saved";
  message?: string;
  /** First problem per field, keyed by field name (`photos.0.alt` for nested ones). */
  errors?: Record<string, string>;
  /** Extra result to show, such as a setup link. */
  detail?: string;
};

const saved = (message: string, detail?: string): FormState => ({ status: "saved", message, detail });
const failed = (message: string, errors?: Record<string, string>): FormState => ({
  status: "error",
  message,
  errors,
});

/**
 * What a non-owner may hand to someone else: only access they hold themselves, and never Team
 * (Team lets someone change everyone's access). Owners can give anything. Returns the
 * permissions that are out of reach, empty when the grant is allowed.
 */
function beyondReach(by: Access, permissions: readonly Permission[]): Permission[] {
  if (by.isOwner) return [];
  return permissions.filter((p) => p === "team" || !by.permissions.includes(p));
}

function outOfReach(beyond: Permission[]): FormState {
  const labels = beyond.map((p) => PERMISSIONS[p].label).join(", ");
  return failed(`Only the owner can give access you don't have yourself (${labels}).`, {
    permissions: "Ask the owner to give this.",
  });
}

function invalid(error: z.ZodError): FormState {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    errors[key] ??= issue.message;
  }
  return failed("Some details need fixing. They are marked in red.", errors);
}

const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

/** True when Postgres refused a write for breaking the named unique rule. Drizzle wraps the error. */
function uniqueViolation(err: unknown, constraint: string): boolean {
  for (let e: unknown = err; e && typeof e === "object"; e = (e as { cause?: unknown }).cause) {
    const pg = e as { code?: string; constraint?: string };
    if (pg.code === "23505") return pg.constraint === constraint;
  }
  return false;
}

/* ---------- Apartments ---------- */

/** A short-lived link for the browser to upload one (already resized) photo straight to storage. */
export async function requestPhotoUpload(
  type: string,
  folder: string,
): Promise<{ ok: true; key: string; url: string } | { ok: false; message: string }> {
  await requirePermission("apartments");
  if (!(type in PHOTO_TYPES)) return { ok: false, message: "Use JPG, PNG or WebP photos." };
  const safeFolder = /^[\w-]{1,64}$/.test(folder) ? folder : "new";
  return { ok: true, ...(await photoUploadUrl(safeFolder, type as PhotoType)) };
}

export async function saveApartment(_: FormState, form: FormData): Promise<FormState> {
  await requirePermission("apartments");
  let photos: unknown = [];
  try {
    photos = JSON.parse(String(form.get("photos") ?? "[]"));
  } catch {}
  const parsed = apartmentSchema.safeParse({
    ...Object.fromEntries(form),
    amenities: form.getAll("amenities"),
    houseRules: form.getAll("houseRules").filter((r) => String(r).trim()),
    photos,
  });
  if (!parsed.success) return invalid(parsed.error);
  const a = parsed.data;
  const id = String(form.get("id") ?? "");
  const editing = isUuid(id);

  const slugTaken = async () => {
    const others = await db
      .select({ slug: schema.apartments.slug, name: schema.apartments.name })
      .from(schema.apartments)
      .where(editing ? ne(schema.apartments.id, id) : undefined);
    const clash = others.find((o) => o.slug === a.slug);
    if (!clash) return null;
    const free = freeSlug(
      a.slug,
      others.map((o) => o.slug),
    );
    return failed("Another apartment already uses that web address.", {
      slug: `${clash.name} already uses this address. ${free} is free.`,
    });
  };
  const clash = await slugTaken();
  if (clash) return clash;

  // Every photo must really be in storage before the apartment points at it.
  const present = await Promise.all(a.photos.map((p) => photoExists(p.key)));
  const missing = present.findIndex((ok) => !ok);
  if (missing !== -1) {
    return failed("A photo didn't finish uploading. Remove it and add it again.", {
      photos: "A photo didn't finish uploading.",
    });
  }

  // Keep the longer amenity wording already written for an icon; use the default for new ones.
  const [current] = editing
    ? await db.select().from(schema.apartments).where(eq(schema.apartments.id, id)).limit(1)
    : [];
  if (editing && !current) return failed("This apartment no longer exists.");
  const amenities = a.amenities.map(
    (icon) =>
      current?.amenities.find((x) => x.icon === icon) ??
      AMENITY_OPTIONS.find((x) => x.icon === icon) ?? { icon, label: icon },
  );

  const values = {
    slug: a.slug,
    name: a.name,
    area: a.area,
    tagline: a.tagline,
    summary: a.summary,
    description: a.description
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter(Boolean),
    pricePerNight: a.pricePerNight,
    cleaningFee: a.cleaningFee,
    cautionFee: a.cautionFee,
    minNights: a.minNights,
    maxGuests: a.maxGuests,
    bedrooms: a.bedrooms,
    beds: a.beds,
    bathrooms: a.bathrooms,
    sizeSqm: a.sizeSqm === "" || a.sizeSqm === undefined ? null : a.sizeSqm,
    amenities,
    houseRules: a.houseRules,
    checkIn: a.checkIn,
    checkOut: a.checkOut,
    icalUrl: a.icalUrl || null,
    listed: a.listed,
    updatedAt: new Date(),
  };

  let removedKeys: string[] = [];
  try {
    await db.transaction(async (tx) => {
      const apartmentId = editing
        ? (await tx.update(schema.apartments).set(values).where(eq(schema.apartments.id, id)).returning())[0]
            .id
        : (await tx.insert(schema.apartments).values(values).returning())[0].id;

      const keep = a.photos.map((p) => p.key);
      const gone = await tx
        .delete(schema.apartmentPhotos)
        .where(
          and(
            eq(schema.apartmentPhotos.apartmentId, apartmentId),
            keep.length ? notInArray(schema.apartmentPhotos.key, keep) : undefined,
          ),
        )
        .returning({ key: schema.apartmentPhotos.key });
      removedKeys = gone.map((g) => g.key);
      await tx.delete(schema.apartmentPhotos).where(eq(schema.apartmentPhotos.apartmentId, apartmentId));
      await tx
        .insert(schema.apartmentPhotos)
        .values(a.photos.map((p, position) => ({ apartmentId, key: p.key, alt: p.alt, position })));
    });
  } catch (err) {
    // Someone else saved the same address a moment ago: answer as the check above would.
    if (uniqueViolation(err, "apartments_slug_unique"))
      return (await slugTaken()) ?? failed("Please try again.");
    throw err;
  }

  // Delete removed photos after the response; a failure only leaves an unused file behind.
  after(() => deletePhotos(removedKeys).catch(() => {}));
  updateTag(APARTMENTS_TAG);

  if (!editing) redirect(`/admin/apartments/${a.slug}?saved=1`);
  if (current && current.slug !== a.slug) redirect(`/admin/apartments/${a.slug}?saved=1`);
  return saved(
    a.listed
      ? `${a.name} is saved and showing on the website.`
      : `${a.name} is saved. It stays hidden from the website until you switch it on.`,
  );
}

/* ---------- Dates: one clash rule for blocks, bookings and holds ---------- */

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * What already takes any night from `from` to `to` (exclusive): a booking that isn't cancelled
 * and whose hold hasn't run out, or a block. Check-out day is free, as on the calendar.
 */
async function findClash(
  tx: Tx,
  apartmentId: string,
  from: string,
  to: string,
  exceptRef?: string,
): Promise<string | null> {
  const [booking] = await tx
    .select({
      ref: schema.bookings.ref,
      checkIn: schema.bookings.checkIn,
      checkOut: schema.bookings.checkOut,
    })
    .from(schema.bookings)
    .where(
      and(
        eq(schema.bookings.apartmentId, apartmentId),
        ne(schema.bookings.status, "cancelled"),
        sql`not ${holdExpiredSql}`,
        lt(schema.bookings.checkIn, to),
        gt(schema.bookings.checkOut, from),
        exceptRef ? ne(schema.bookings.ref, exceptRef) : undefined,
      ),
    )
    .limit(1);
  if (booking) return `booking ${booking.ref} (${stayLabel(booking.checkIn, booking.checkOut)})`;

  const [block] = await tx
    .select({ from: schema.blocks.from, to: schema.blocks.to })
    .from(schema.blocks)
    .where(
      and(eq(schema.blocks.apartmentId, apartmentId), lt(schema.blocks.from, to), gt(schema.blocks.to, from)),
    )
    .limit(1);
  return block ? `blocked dates (${stayLabel(block.from, block.to)})` : null;
}

/**
 * The apartment, locked until the transaction ends so two people can't take the same nights
 * at once. Archived apartments take no new bookings or blocks.
 */
async function lockApartment(tx: Tx, slug: string) {
  const [apt] = await tx
    .select()
    .from(schema.apartments)
    .where(and(eq(schema.apartments.slug, slug), isNull(schema.apartments.archivedAt)))
    .for("update");
  return apt;
}

const holdEnds = () => new Date(Date.now() + HOLD_HOURS * 3_600_000);

/* ---------- Calendar ---------- */

export async function blockDates(_: FormState, form: FormData): Promise<FormState> {
  const user = await requirePermission("bookings");
  const parsed = blockSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { apartment: slug, from, to, reason, note } = parsed.data;

  const result = await db.transaction(async (tx) => {
    const apt = await lockApartment(tx, slug);
    if (!apt) return failed("That apartment no longer exists or has been archived.");
    const clash = await findClash(tx, apt.id, from, to);
    if (clash) return failed(`Those dates overlap ${clash}. Pick other nights.`);
    await tx.insert(schema.blocks).values({
      apartmentId: apt.id,
      from,
      to,
      reason,
      note: note || null,
      createdBy: user.id,
    });
    return null;
  });
  if (result) return result;
  updateTag(APARTMENTS_TAG);
  return saved(
    `${stayLabel(from, to)} is blocked for ${reason.toLowerCase()}. The website shows it as booked.`,
  );
}

/* ---------- Bookings ---------- */

/** A booking taken on WhatsApp or by phone. Unpaid, it holds the dates for HOLD_HOURS. */
export async function createBooking(_: FormState, form: FormData): Promise<FormState> {
  const user = await requirePermission("bookings");
  const parsed = newBookingSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  const nights = nightsBetween(v.checkIn, v.checkOut);
  const today = lagosToday(new Date());
  if (v.checkIn < today) return failed("Check-in can't be in the past.", { checkIn: "Pick today or later." });

  const result = await db.transaction(async (tx) => {
    const apt = await lockApartment(tx, v.apartment);
    if (!apt)
      return { ok: false as const, state: failed("That apartment no longer exists or has been archived.") };
    if (v.guests > apt.maxGuests) {
      return {
        ok: false as const,
        state: failed(`${apt.name} sleeps up to ${apt.maxGuests}.`, {
          guests: `Up to ${apt.maxGuests} guests.`,
        }),
      };
    }
    const clash = await findClash(tx, apt.id, v.checkIn, v.checkOut);
    if (clash) {
      return {
        ok: false as const,
        state: failed(`Those dates overlap ${clash}. Pick other nights.`, { checkIn: "Not free." }),
      };
    }

    const total =
      v.total === "" || v.total === undefined ? nights * apt.pricePerNight + apt.cleaningFee : v.total;
    const [{ n }] = await tx
      .select({ n: sql<string>`nextval('booking_ref_seq')` })
      .from(sql`(select 1) as one`);
    const ref = `SA-${n}`;
    await tx.insert(schema.bookings).values({
      ref,
      apartmentId: apt.id,
      checkIn: v.checkIn,
      checkOut: v.checkOut,
      guests: v.guests,
      source: v.source,
      // Nothing is free: a ₦0 agreed total is still confirmed straight away.
      status: total === 0 ? "confirmed" : "awaiting-payment",
      guestName: v.guestName,
      guestPhone: v.guestPhone,
      guestEmail: v.guestEmail || null,
      total,
      holdUntil: total === 0 ? null : holdEnds(),
      note: v.note || null,
      createdBy: user.id,
    });
    return { ok: true as const, ref };
  });
  if (!result.ok) return result.state;
  updateTag(APARTMENTS_TAG);
  redirect(`/admin/bookings/${result.ref}?created=1`);
}

/** Money received for a booking: a deposit, the balance, or all of it. */
export async function recordPayment(_: FormState, form: FormData): Promise<FormState> {
  const user = await requirePermission("bookings");
  const parsed = paymentSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const v = parsed.data;
  const now = new Date();
  const today = lagosToday(now);
  if (v.receivedOn > today)
    return failed("That day hasn't happened yet.", { receivedOn: "Pick today or earlier." });

  const result = await db.transaction(async (tx) => {
    const [b] = await tx
      .select({ booking: schema.bookings, expired: holdExpiredSql })
      .from(schema.bookings)
      .where(eq(schema.bookings.ref, v.ref))
      .for("update");
    if (!b) return failed("That booking no longer exists.");
    const { booking } = b;
    if (booking.status === "cancelled")
      return failed("This booking was cancelled, so it can't take payments.");
    if (booking.total === null) return failed("Airbnb takes payment for this stay.");

    const [{ paid }] = await tx
      .select({ paid: sql<number>`coalesce(sum(${schema.payments.amount}), 0)`.mapWith(Number) })
      .from(schema.payments)
      .where(eq(schema.payments.bookingRef, v.ref));
    const balance = booking.total - paid;
    if (balance <= 0) return failed("This booking is already paid in full.");
    if (v.amount > balance) {
      return failed(`That's more than the ${naira(balance)} still owed.`, {
        amount: `The balance is ${naira(balance)}.`,
      });
    }
    // The hold ran out before the money came: only take it if the nights are still free.
    if (b.expired) {
      const clash = await findClash(tx, booking.apartmentId, booking.checkIn, booking.checkOut, booking.ref);
      if (clash) {
        return failed(
          `The hold ran out and these nights now belong to ${clash}. Cancel this booking and refund the guest, or move them.`,
        );
      }
    }

    await tx.insert(schema.payments).values({
      bookingRef: v.ref,
      amount: v.amount,
      method: v.method,
      reference: v.reference || null,
      receivedAt: v.receivedOn === today ? now : new Date(`${v.receivedOn}T12:00:00+01:00`),
      recordedBy: user.id,
      note: v.note || null,
    });
    const status = statusAfterPayment(booking.total, paid + v.amount);
    await tx.update(schema.bookings).set({ status, holdUntil: null }).where(eq(schema.bookings.ref, v.ref));
    return saved(
      status === "confirmed"
        ? `${naira(v.amount)} recorded. The booking is paid in full and confirmed.`
        : `${naira(v.amount)} recorded. ${naira(balance - v.amount)} is still to pay, and the dates stay held.`,
    );
  });
  if (result.status === "saved") updateTag(APARTMENTS_TAG);
  refresh();
  return result;
}

/* ---------- Team ---------- */

async function makeInvite(userId: string, by: CurrentUser) {
  const token = randomToken();
  await db.insert(schema.invites).values({
    tokenHash: sha256(token),
    userId,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    createdBy: by.id,
  });
  const { origin } = await relyingParty();
  return `${origin}/admin/setup/${token}`;
}

const checkedPermissions = (form: FormData): Permission[] =>
  form.getAll("permissions").map(String).filter(isPermission);

export async function invitePerson(_: FormState, form: FormData): Promise<FormState> {
  const by = await requirePermission("team");
  const parsed = inviteSchema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    permissions: checkedPermissions(form),
  });
  if (!parsed.success) return invalid(parsed.error);
  const { name, email, permissions } = parsed.data;
  const beyond = beyondReach(by, permissions);
  if (beyond.length) return outOfReach(beyond);

  const [existing] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (existing && existing.status !== "disabled") {
    return failed(`${existing.name} already has access with that email.`, {
      email: "Someone on the team already uses this email.",
    });
  }
  const [user] = existing
    ? await db
        .update(schema.users)
        .set({ name, permissions, status: "invited", isOwner: false })
        .where(eq(schema.users.id, existing.id))
        .returning()
    : await db.insert(schema.users).values({ name, email, permissions }).returning();

  const link = await makeInvite(user.id, by);
  refresh();
  const first = name.split(" ")[0];
  return saved(`Send ${first} this link on WhatsApp. It works once and expires in 24 hours.`, link);
}

export async function savePermissions(_: FormState, form: FormData): Promise<FormState> {
  const by = await requirePermission("team");
  const userId = String(form.get("userId") ?? "");
  if (!isUuid(userId)) return failed("That person no longer exists.");
  const [person] = await db.select().from(schema.users).where(eq(schema.users.id, userId)).limit(1);
  if (!person) return failed("That person no longer exists.");
  if (person.isOwner) return failed("Owners can always do everything.");
  if (person.id === by.id) return failed("Ask the owner to change your own access.");

  const permissions = ALL_PERMISSIONS.filter((p) => checkedPermissions(form).includes(p));
  // Only owners can give or take away Team, and non-owners can only add access they hold.
  if (!by.isOwner && permissions.includes("team") !== person.permissions.includes("team")) {
    return failed("Only the owner can give or take away the Team permission.");
  }
  const added = beyondReach(
    by,
    permissions.filter((p) => !person.permissions.includes(p)),
  );
  if (added.length) return outOfReach(added);
  await db.update(schema.users).set({ permissions }).where(eq(schema.users.id, userId));
  refresh();
  return saved(
    permissions.length
      ? `${person.name.split(" ")[0]}'s access is saved.`
      : `${person.name.split(" ")[0]} can sign in but can't open anything yet.`,
  );
}

/* ---------- One-click actions ---------- */

const QUICK_ACTIONS = [
  "booking.extend",
  "booking.cancel",
  "payment.remove",
  "apartment.archive",
  "apartment.restore",
  "apartment.delete",
  "enquiry.replied",
  "enquiry.closed",
  "block.remove",
  "team.link",
  "team.disable",
  "passkey.remove",
] as const;
export type QuickActionName = (typeof QUICK_ACTIONS)[number];

/**
 * Extend a hold, cancel, remove a payment, archive / restore / delete an apartment, mark replied,
 * unblock, new setup link, remove access, remove a passkey.
 */
export async function quickAction(_: FormState, form: FormData): Promise<FormState> {
  const action = String(form.get("action")) as QuickActionName;
  const target = String(form.get("target") ?? "");
  if (!QUICK_ACTIONS.includes(action) || !target)
    return failed("Something went wrong. Refresh and try again.");

  switch (action) {
    case "booking.extend": {
      await requirePermission("bookings");
      const result = await db.transaction(async (tx) => {
        const [b] = await tx
          .select({ booking: schema.bookings, expired: holdExpiredSql })
          .from(schema.bookings)
          .where(eq(schema.bookings.ref, target))
          .for("update");
        if (!b || b.booking.status !== "awaiting-payment" || !b.booking.holdUntil) {
          return failed("Only an unpaid booking's hold can be extended.");
        }
        if (b.expired) {
          const { apartmentId, checkIn, checkOut, ref } = b.booking;
          const clash = await findClash(tx, apartmentId, checkIn, checkOut, ref);
          if (clash) return failed(`These nights now belong to ${clash}, so the hold can't come back.`);
        }
        await tx
          .update(schema.bookings)
          .set({ holdUntil: holdEnds() })
          .where(eq(schema.bookings.ref, target));
        return saved(`Held for another ${HOLD_HOURS} hours.`);
      });
      if (result.status === "saved") updateTag(APARTMENTS_TAG);
      refresh();
      return result;
    }
    case "booking.cancel": {
      await requirePermission("bookings");
      await db
        .update(schema.bookings)
        .set({ status: "cancelled", holdUntil: null })
        .where(eq(schema.bookings.ref, target));
      updateTag(APARTMENTS_TAG);
      return saved("Cancelled. The nights are open on the website again.");
    }
    case "payment.remove": {
      // For mistakes. Taking money off the record needs the Money permission, not just Bookings.
      await requirePermission("money");
      if (!isUuid(target)) return failed("That payment no longer exists.");
      const result = await db.transaction(async (tx) => {
        const [gone] = await tx
          .delete(schema.payments)
          .where(eq(schema.payments.id, target))
          .returning({ ref: schema.payments.bookingRef, amount: schema.payments.amount });
        if (!gone) return failed("That payment no longer exists.");
        const [b] = await tx
          .select()
          .from(schema.bookings)
          .where(eq(schema.bookings.ref, gone.ref))
          .for("update");
        const [{ paid }] = await tx
          .select({ paid: sql<number>`coalesce(sum(${schema.payments.amount}), 0)`.mapWith(Number) })
          .from(schema.payments)
          .where(eq(schema.payments.bookingRef, gone.ref));
        if (b.status !== "cancelled" && b.total !== null) {
          await tx
            .update(schema.bookings)
            .set({
              status: statusAfterPayment(b.total, paid),
              // Nothing paid any more: the dates go back on a fresh hold rather than staying held forever.
              holdUntil: paid === 0 && b.total > 0 ? holdEnds() : null,
            })
            .where(eq(schema.bookings.ref, gone.ref));
        }
        return saved(`${naira(gone.amount)} payment removed.`);
      });
      updateTag(APARTMENTS_TAG);
      refresh();
      return result;
    }
    case "apartment.archive":
    case "apartment.restore":
    case "apartment.delete": {
      await requirePermission("apartments");
      if (!isUuid(target)) return failed("That apartment no longer exists.");
      const [apt] = await db
        .select()
        .from(schema.apartments)
        .where(eq(schema.apartments.id, target))
        .limit(1);
      if (!apt) return failed("That apartment no longer exists.");

      if (action === "apartment.restore") {
        await db.update(schema.apartments).set({ archivedAt: null }).where(eq(schema.apartments.id, apt.id));
        updateTag(APARTMENTS_TAG);
        refresh();
        return saved(`${apt.name} is back. It stays hidden from the website until you switch it on.`);
      }

      if (action === "apartment.archive") {
        // Stays still to come must be moved or cancelled first; past ones stay on record.
        const [{ n }] = await db
          .select({ n: count() })
          .from(schema.bookings)
          .where(
            and(
              eq(schema.bookings.apartmentId, apt.id),
              ne(schema.bookings.status, "cancelled"),
              sql`not ${holdExpiredSql}`,
              sql`${schema.bookings.checkOut} > (now() at time zone 'Africa/Lagos')::date`,
            ),
          );
        if (n > 0) {
          return failed(
            `${apt.name} has ${n === 1 ? "a booking" : `${n} bookings`} still to come. Cancel or move ${n === 1 ? "it" : "them"} first.`,
          );
        }
        await db
          .update(schema.apartments)
          .set({ archivedAt: new Date(), listed: false })
          .where(eq(schema.apartments.id, apt.id));
        updateTag(APARTMENTS_TAG);
        refresh();
        return saved(`${apt.name} is archived. It's off the website and its past bookings are kept.`);
      }

      // Delete: only an apartment that never had a booking, such as one added by mistake.
      const [{ n }] = await db
        .select({ n: count() })
        .from(schema.bookings)
        .where(eq(schema.bookings.apartmentId, apt.id));
      if (n > 0) return failed(`${apt.name} has booking history, so it can only be archived.`);
      const photos = await db
        .delete(schema.apartmentPhotos)
        .where(eq(schema.apartmentPhotos.apartmentId, apt.id))
        .returning({ key: schema.apartmentPhotos.key });
      await db.delete(schema.apartments).where(eq(schema.apartments.id, apt.id));
      after(() => deletePhotos(photos.map((p) => p.key)).catch(() => {}));
      updateTag(APARTMENTS_TAG);
      redirect("/admin/apartments");
    }
    case "enquiry.replied":
    case "enquiry.closed": {
      await requirePermission("enquiries");
      if (!isUuid(target)) return failed("That enquiry no longer exists.");
      const status = action === "enquiry.replied" ? "replied" : "closed";
      await db.update(schema.enquiries).set({ status }).where(eq(schema.enquiries.id, target));
      refresh();
      return saved(status === "replied" ? "Marked as replied." : "Closed. It moves out of the new list.");
    }
    case "block.remove": {
      await requirePermission("bookings");
      if (!isUuid(target)) return failed("That block no longer exists.");
      await db.delete(schema.blocks).where(eq(schema.blocks.id, target));
      updateTag(APARTMENTS_TAG);
      return saved("Unblocked. The nights are open on the website again.");
    }
    case "team.link":
    case "team.disable": {
      const by = await requirePermission("team");
      if (!isUuid(target)) return failed("That person no longer exists.");
      const [person] = await db.select().from(schema.users).where(eq(schema.users.id, target)).limit(1);
      if (!person) return failed("That person no longer exists.");
      if (person.id === by.id) return failed("You can't do this to your own account.");
      if (person.isOwner && !by.isOwner) return failed("Only an owner can change another owner's access.");

      if (action === "team.disable") {
        if (person.isOwner) {
          const [{ n }] = await db
            .select({ n: count() })
            .from(schema.users)
            .where(and(eq(schema.users.isOwner, true), ne(schema.users.status, "disabled")));
          if (n <= 1) return failed("There must always be one owner.");
        }
        await db.update(schema.users).set({ status: "disabled" }).where(eq(schema.users.id, person.id));
        await db.delete(schema.sessions).where(eq(schema.sessions.userId, person.id));
        await db.delete(schema.invites).where(eq(schema.invites.userId, person.id));
        refresh();
        return saved(`${person.name} is signed out everywhere and can't sign in.`);
      }

      // A setup link lets whoever opens it become this person, so a non-owner may only issue one
      // for someone whose access they already hold. Otherwise it is a way to gain that access.
      if (beyondReach(by, person.permissions.filter(isPermission)).length) {
        return failed("Only the owner can send a new link to someone with access you don't have.");
      }

      // New setup link: old passkeys and links stop working, they make a fresh passkey.
      await db.delete(schema.passkeys).where(eq(schema.passkeys.userId, person.id));
      await db.delete(schema.sessions).where(eq(schema.sessions.userId, person.id));
      await db.delete(schema.invites).where(eq(schema.invites.userId, person.id));
      await db.update(schema.users).set({ status: "invited" }).where(eq(schema.users.id, person.id));
      const link = await makeInvite(person.id, by);
      refresh();
      return saved(`Send ${person.name.split(" ")[0]} this link. Their old passkeys no longer work.`, link);
    }
    case "passkey.remove": {
      const user = await requireUser();
      if (!user.id) return failed("Sign in with your own passkey to manage passkeys.");
      const mine = await db
        .select({ id: schema.passkeys.id })
        .from(schema.passkeys)
        .where(eq(schema.passkeys.userId, user.id));
      if (mine.length <= 1) return failed("Add another passkey first, so you can still sign in.");
      await db
        .delete(schema.passkeys)
        .where(and(eq(schema.passkeys.userId, user.id), inArray(schema.passkeys.id, [target])));
      refresh();
      return saved("Removed. That device can no longer sign in.");
    }
  }
}

/* ---------- Developer master key ---------- */

export async function masterKeySignIn(_: FormState, form: FormData): Promise<FormState> {
  const key = String(form.get("key") ?? "");
  const expected = process.env.ADMIN_MASTER_KEY_HASH ?? "";
  const h = await headers();
  const where = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown address";
  const ok = key.length >= 32 && expected.length === 64 && sameHash(sha256(key), expected);

  // Every attempt, right or wrong, alerts the developer.
  after(() =>
    telegram(
      ok
        ? `Master key used to sign in to the Sublime admin from ${where}.`
        : `Wrong master key tried on the Sublime admin from ${where}.`,
    ),
  );
  if (!ok) {
    // Slow down guessing a little; the key itself is far too long to guess.
    await new Promise((r) => setTimeout(r, 800));
    return failed("That key isn't right.", { key: "That key isn't right." });
  }
  await startSession(null);
  redirect("/admin");
}
