import "server-only";
import { and, asc, count, desc, eq, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { isPermission, type Permission } from "@/lib/auth/permissions";
import type { AdminBooking, Block, BlockReason, Enquiry, Payment, TeamMember } from "@/lib/admin/types";

// Admin reads. Never cached: the admin always sees the latest state.

const iso = (d: Date | null | undefined) => d?.toISOString();
const opt = <T>(v: T | null): T | undefined => v ?? undefined;

/* ---------- Bookings ---------- */

/** Everything paid towards a booking, in kobo. */
export const paidSql =
  sql<number>`coalesce((select sum(${schema.payments.amount}) from ${schema.payments} where ${schema.payments.bookingRef} = ${schema.bookings.ref}), 0)`.mapWith(
    Number,
  );

/** Unpaid and past its hold, by the database's clock: the dates are free again. */
export const holdExpiredSql =
  sql<boolean>`(${schema.bookings.status} = 'awaiting-payment' and ${schema.bookings.holdUntil} is not null and ${schema.bookings.holdUntil} <= now())`.mapWith(
    Boolean,
  );

const bookingColumns = {
  booking: schema.bookings,
  slug: schema.apartments.slug,
  apartmentName: schema.apartments.name,
  unitName: schema.apartmentUnits.name,
  paid: paidSql,
  holdExpired: holdExpiredSql,
};

type BookingRow = {
  booking: typeof schema.bookings.$inferSelect;
  slug: string;
  apartmentName: string;
  unitName: string | null;
  paid: number;
  holdExpired: boolean;
};

function toBooking({
  booking: b,
  slug,
  apartmentName,
  unitName,
  paid,
  holdExpired,
}: BookingRow): AdminBooking {
  return {
    ref: b.ref,
    apartment: slug,
    apartmentName,
    unitId: opt(b.unitId),
    unitName: opt(unitName),
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    guests: opt(b.guests),
    source: b.source,
    status: b.status,
    guest: b.guestName
      ? { name: b.guestName, phone: b.guestPhone ?? "", email: opt(b.guestEmail) }
      : undefined,
    total: opt(b.total),
    paid,
    holdUntil: iso(b.holdUntil),
    holdExpired,
    createdAt: b.createdAt.toISOString(),
    note: opt(b.note),
  };
}

export async function listBookings(): Promise<AdminBooking[]> {
  const rows = await db
    .select(bookingColumns)
    .from(schema.bookings)
    .innerJoin(schema.apartments, eq(schema.apartments.id, schema.bookings.apartmentId))
    .leftJoin(schema.apartmentUnits, eq(schema.apartmentUnits.id, schema.bookings.unitId))
    .orderBy(asc(schema.bookings.checkIn));
  return rows.map(toBooking);
}

export async function getBooking(ref: string): Promise<AdminBooking | undefined> {
  const [row] = await db
    .select(bookingColumns)
    .from(schema.bookings)
    .innerJoin(schema.apartments, eq(schema.apartments.id, schema.bookings.apartmentId))
    .leftJoin(schema.apartmentUnits, eq(schema.apartmentUnits.id, schema.bookings.unitId))
    .where(eq(schema.bookings.ref, ref))
    .limit(1);
  return row && toBooking(row);
}

/** A booking's payments, oldest first, with who recorded each. */
export async function listPayments(ref: string): Promise<Payment[]> {
  const rows = await db
    .select({ payment: schema.payments, by: schema.users.name })
    .from(schema.payments)
    .leftJoin(schema.users, eq(schema.users.id, schema.payments.recordedBy))
    .where(eq(schema.payments.bookingRef, ref))
    .orderBy(asc(schema.payments.receivedAt));
  return rows.map(({ payment: p, by }) => ({
    id: p.id,
    amount: p.amount,
    method: p.method,
    reference: opt(p.reference),
    receivedAt: p.receivedAt.toISOString(),
    recordedBy: opt(by),
    note: opt(p.note),
  }));
}

/** How many bookings an apartment has ever had, and how many are still to come. */
export async function apartmentBookingCounts(apartmentId: string) {
  const [row] = await db
    .select({
      total: count(),
      upcoming:
        sql<number>`count(*) filter (where ${schema.bookings.status} <> 'cancelled' and not ${holdExpiredSql} and ${schema.bookings.checkOut} > (now() at time zone 'Africa/Lagos')::date)`.mapWith(
          Number,
        ),
    })
    .from(schema.bookings)
    .where(eq(schema.bookings.apartmentId, apartmentId));
  return row;
}

/* ---------- Blocks ---------- */

export async function listBlocks(apartmentSlug?: string): Promise<Block[]> {
  const rows = await db
    .select({ block: schema.blocks, slug: schema.apartments.slug, unitName: schema.apartmentUnits.name })
    .from(schema.blocks)
    .innerJoin(schema.apartments, eq(schema.apartments.id, schema.blocks.apartmentId))
    .innerJoin(schema.apartmentUnits, eq(schema.apartmentUnits.id, schema.blocks.unitId))
    .where(apartmentSlug ? eq(schema.apartments.slug, apartmentSlug) : undefined)
    .orderBy(asc(schema.blocks.from));
  return rows.map(({ block: b, slug, unitName }) => ({
    id: b.id,
    apartment: slug,
    from: b.from,
    to: b.to,
    reason: b.reason as BlockReason,
    unitId: b.unitId,
    unitName,
    note: opt(b.note),
  }));
}

/* ---------- Enquiries ---------- */

function toEnquiry(e: typeof schema.enquiries.$inferSelect): Enquiry {
  return {
    id: e.id,
    name: e.name,
    phone: e.phone,
    email: opt(e.email),
    checkIn: opt(e.checkIn),
    checkOut: opt(e.checkOut),
    guests: opt(e.guests),
    message: e.message,
    receivedAt: e.receivedAt.toISOString(),
    status: e.status,
  };
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const rows = await db.select().from(schema.enquiries).orderBy(desc(schema.enquiries.receivedAt));
  return rows.map(toEnquiry);
}

export async function getEnquiry(id: string): Promise<Enquiry | undefined> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const [row] = await db.select().from(schema.enquiries).where(eq(schema.enquiries.id, id)).limit(1);
  return row && toEnquiry(row);
}

/** Badge numbers for the sidebar. */
export async function navCounts() {
  const [[enquiries], [awaiting]] = await Promise.all([
    db.select({ n: count() }).from(schema.enquiries).where(eq(schema.enquiries.status, "new")),
    db.select({ n: count() }).from(schema.bookings).where(eq(schema.bookings.status, "awaiting-payment")),
  ]);
  return { enquiries: enquiries.n, awaiting: awaiting.n };
}

/* ---------- Team ---------- */

export type TeamRow = TeamMember & {
  isOwner: boolean;
  permissions: Permission[];
  /** An unused setup link that hasn't expired yet. */
  pendingInvite: boolean;
};

export async function listTeam(): Promise<TeamRow[]> {
  const [people, keys, openInvites] = await Promise.all([
    db.select().from(schema.users).orderBy(desc(schema.users.isOwner), asc(schema.users.createdAt)),
    db.select().from(schema.passkeys).orderBy(asc(schema.passkeys.createdAt)),
    db
      .select({ userId: schema.invites.userId })
      .from(schema.invites)
      .where(and(isNull(schema.invites.usedAt), sql`${schema.invites.expiresAt} > now()`)),
  ]);
  const invited = new Set(openInvites.map((i) => i.userId));
  return people.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    status: u.status,
    isOwner: u.isOwner,
    permissions: u.permissions.filter(isPermission),
    pendingInvite: invited.has(u.id),
    lastSignInAt: iso(u.lastSignInAt),
    passkeys: keys
      .filter((k) => k.userId === u.id)
      .map((k) => ({
        id: k.id,
        device: k.device,
        addedAt: k.createdAt.toISOString().slice(0, 10),
        lastUsedAt: k.lastUsedAt?.toISOString().slice(0, 10),
      })),
  }));
}

export async function listPasskeys(userId: string) {
  const rows = await db
    .select()
    .from(schema.passkeys)
    .where(eq(schema.passkeys.userId, userId))
    .orderBy(asc(schema.passkeys.createdAt));
  return rows.map((k) => ({
    id: k.id,
    device: k.device,
    addedAt: k.createdAt.toISOString().slice(0, 10),
    lastUsedAt: k.lastUsedAt?.toISOString().slice(0, 10),
  }));
}
