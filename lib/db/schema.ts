import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  customType,
  date,
  index,
  jsonb,
  pgEnum,
  pgSequence,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import type { Amenity } from "@/content/types";
import type { PostForm } from "@/lib/blog-editor";

// Lakebase Postgres on Neon. Money is in kobo (₦1 = 100 kobo) as bigint: whole numbers, so no
// rounding drift, and the unit Paystack uses. People type and read naira; lib/money.ts converts.
// Calendar dates are `date` (yyyy-mm-dd, Lagos days); `check_out` and `to` are exclusive, as on
// the calendars.

/** An amount in kobo. Up to ₦90 trillion before a JavaScript number loses precision. */
const kobo = () => bigint({ mode: "number" });

const bytea = customType<{ data: Uint8Array<ArrayBuffer>; driverData: Buffer }>({
  dataType: () => "bytea",
  toDriver: (v) => Buffer.from(v),
  fromDriver: (v) => new Uint8Array(v),
});

const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/* ---------- Apartments ---------- */

export const apartments = pgTable("apartments", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  area: text().notNull(),
  city: text().notNull().default("Akure"),
  tagline: text().notNull(),
  summary: text().notNull(),
  /** Paragraphs, in order. */
  description: text().array().notNull(),
  pricePerNight: kobo().notNull(),
  cleaningFee: kobo().notNull().default(0),
  cautionFee: kobo().notNull().default(0),
  minNights: smallint().notNull().default(1),
  maxGuests: smallint().notNull(),
  bedrooms: smallint().notNull(),
  beds: smallint().notNull(),
  bathrooms: smallint().notNull(),
  sizeSqm: smallint(),
  amenities: jsonb().$type<Amenity[]>().notNull().default([]),
  houseRules: text()
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  checkIn: text().notNull(),
  checkOut: text().notNull(),
  /** Airbnb's calendar export. Kept here, never in a public CMS. */
  icalUrl: text(),
  /** Shown on the website. New apartments start hidden. */
  listed: boolean().notNull().default(false),
  /** Retired: off the website and out of the admin lists, but its bookings keep their history. */
  archivedAt: timestamp({ withTimezone: true }),
  position: smallint().notNull().default(0),
  createdAt: created(),
  updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/**
 * The flats of one apartment type: six 2-bedrooms are one listing with six rows here. Each
 * booking and block sits in one flat. A night shows as booked on the website only once every
 * flat is taken.
 */
export const apartmentUnits = pgTable(
  "apartment_units",
  {
    id: uuid().primaryKey().defaultRandom(),
    apartmentId: uuid()
      .notNull()
      .references(() => apartments.id, { onDelete: "cascade" }),
    /** What the team calls it, such as Flat 3. */
    name: text().notNull(),
    position: smallint().notNull().default(0),
  },
  (t) => [unique("apartment_units_name").on(t.apartmentId, t.name)],
);

/** Photos live in the `apartment-photos` bucket; rows hold the object key. */
export const apartmentPhotos = pgTable(
  "apartment_photos",
  {
    id: uuid().primaryKey().defaultRandom(),
    apartmentId: uuid()
      .notNull()
      .references(() => apartments.id, { onDelete: "cascade" }),
    key: text().notNull(),
    alt: text().notNull(),
    width: smallint(),
    height: smallint(),
    /** 0 is the cover. */
    position: smallint().notNull(),
  },
  (t) => [index().on(t.apartmentId, t.position)],
);

/* ---------- Bookings, blocks, enquiries ---------- */

export const bookingSource = pgEnum("booking_source", ["website", "whatsapp", "phone", "airbnb"]);

/** Booking references: SA-2500, SA-2501… Numbers below 2500 belong to the demo data. */
export const bookingRef = pgSequence("booking_ref_seq", { startWith: 2500 });
export const bookingStatus = pgEnum("booking_status", ["confirmed", "awaiting-payment", "cancelled"]);

export const bookings = pgTable(
  "bookings",
  {
    ref: text().primaryKey(),
    apartmentId: uuid()
      .notNull()
      .references(() => apartments.id, { onDelete: "restrict" }),
    checkIn: date({ mode: "string" }).notNull(),
    checkOut: date({ mode: "string" }).notNull(),
    /**
     * The flat the guest stays in. Empty until someone picks one, as for Airbnb stays, whose
     * calendar doesn't say. Removing a flat leaves its past bookings without one.
     */
    unitId: uuid().references(() => apartmentUnits.id, { onDelete: "set null" }),
    guests: smallint(),
    source: bookingSource().notNull(),
    status: bookingStatus().notNull(),
    guestName: text(),
    guestPhone: text(),
    guestEmail: text(),
    /** What the guest owes for the stay, in kobo. Airbnb stays have none: Airbnb takes payment. */
    total: kobo(),
    /**
     * Unpaid bookings hold their dates until this time, then stop blocking the calendar.
     * Cleared once any payment comes in.
     */
    holdUntil: timestamp({ withTimezone: true }),
    note: text(),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: created(),
  },
  (t) => [
    index().on(t.apartmentId, t.checkIn),
    index().on(t.unitId, t.checkIn),
    check("bookings_dates", sql`${t.checkIn} < ${t.checkOut}`),
  ],
);

export const paymentMethod = pgEnum("payment_method", ["transfer", "cash", "card", "paystack"]);

/** Money received for a booking. A deposit and the balance are two rows, each with its reference. */
export const payments = pgTable(
  "payments",
  {
    id: uuid().primaryKey().defaultRandom(),
    bookingRef: text()
      .notNull()
      .references(() => bookings.ref, { onDelete: "restrict" }),
    amount: kobo().notNull(),
    method: paymentMethod().notNull(),
    /** Bank transfer reference, POS slip number or Paystack reference. */
    reference: text(),
    receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    recordedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    note: text(),
  },
  (t) => [index().on(t.bookingRef), check("payments_amount", sql`${t.amount} > 0`)],
);

export const blocks = pgTable(
  "blocks",
  {
    id: uuid().primaryKey().defaultRandom(),
    apartmentId: uuid()
      .notNull()
      .references(() => apartments.id, { onDelete: "cascade" }),
    from: date({ mode: "string" }).notNull(),
    to: date({ mode: "string" }).notNull(),
    reason: text().notNull(),
    /** The flat taken off sale. Blocking several flats makes one block for each. */
    unitId: uuid()
      .notNull()
      .references(() => apartmentUnits.id, { onDelete: "cascade" }),
    note: text(),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: created(),
  },
  (t) => [index().on(t.apartmentId, t.from), check("blocks_dates", sql`${t.from} < ${t.to}`)],
);

export const enquiryStatus = pgEnum("enquiry_status", ["new", "replied", "closed"]);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: text().notNull(),
    phone: text().notNull(),
    email: text(),
    checkIn: date({ mode: "string" }),
    checkOut: date({ mode: "string" }),
    guests: smallint(),
    message: text().notNull(),
    status: enquiryStatus().notNull().default("new"),
    receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.receivedAt)],
);

/* ---------- People and sign-in ---------- */

export const userStatus = pgEnum("user_status", ["invited", "active", "disabled"]);

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull().unique(),
  /** Owners can do everything, including managing the team. */
  isOwner: boolean().notNull().default(false),
  /** Areas this person can use. See lib/auth/permissions.ts. Ignored for owners. */
  permissions: text()
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  status: userStatus().notNull().default("invited"),
  lastSignInAt: timestamp({ withTimezone: true }),
  createdAt: created(),
});

export const passkeys = pgTable(
  "passkeys",
  {
    /** WebAuthn credential id, base64url. */
    id: text().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    publicKey: bytea().notNull(),
    counter: bigint({ mode: "number" }).notNull().default(0),
    transports: text().array(),
    /** "iPhone", "Mac", "Android phone": guessed from the browser when it was made. */
    device: text().notNull(),
    backedUp: boolean().notNull().default(false),
    createdAt: created(),
    lastUsedAt: timestamp({ withTimezone: true }),
  },
  (t) => [index().on(t.userId)],
);

/** The cookie holds a random token; only its SHA-256 is stored. */
export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text().primaryKey(),
    /** Null for a developer master-key session. */
    userId: uuid().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: created(),
  },
  (t) => [index().on(t.userId)],
);

/** One-time setup links. Only the SHA-256 of the token is stored. */
export const invites = pgTable(
  "invites",
  {
    tokenHash: text().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    usedAt: timestamp({ withTimezone: true }),
    createdBy: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: created(),
  },
  (t) => [index().on(t.userId)],
);

/** WebAuthn challenges: single use, five minutes. The browser holds the id in a cookie. */
export const authChallenges = pgTable("auth_challenges", {
  id: text().primaryKey(),
  challenge: text().notNull(),
  /** Set when registering (from a setup link or the account page). */
  userId: uuid().references(() => users.id, { onDelete: "cascade" }),
  inviteHash: text(),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
});

/* ---------- Blog ---------- */

// The posts themselves live in Sanity. Their history lives here: Sanity keeps only a few days
// of it on its free plan, and records every change as the website's token, not the person.

export const postVersionKind = pgEnum("post_version_kind", ["draft", "published", "restored"]);

/**
 * Earlier versions of a blog post, for "Earlier versions" in the editor. One row per editing
 * session (saves by the same person a few minutes apart update one row), one per publish, and
 * one per restore.
 */
export const postVersions = pgTable(
  "post_versions",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** The Sanity post id, without `drafts.`. */
    postId: text().notNull(),
    kind: postVersionKind().notNull(),
    form: jsonb().$type<PostForm>().notNull(),
    /** SHA-256 of the form, to tell which version is the one in the editor or on the website. */
    fingerprint: text().notNull(),
    savedBy: uuid().references(() => users.id, { onDelete: "set null" }),
    /** As it was then, so the name stays if the person leaves the team. Null when not known. */
    savedByName: text(),
    /** For a restore: when the version it brought back was saved. */
    restoredFrom: timestamp({ withTimezone: true }),
    createdAt: created(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.postId, t.updatedAt)],
);
