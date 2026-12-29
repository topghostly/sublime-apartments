import { dayNumber, formatDate } from "@/lib/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
import type { Flat } from "@/content/types";
import type { FlatTaken, Held } from "@/lib/availability";
import type { AdminBooking, Block } from "./types";

export function addDays(iso: string, days: number): string {
  return new Date((dayNumber(iso) + days) * 86_400_000).toISOString().slice(0, 10);
}

/** How long an unpaid booking taken in the admin holds its dates. */
export const HOLD_HOURS = 24;

/** Cancelled bookings and unpaid ones whose hold ran out no longer take up the dates. */
const live = (b: AdminBooking) => b.status !== "cancelled" && !b.holdExpired;

/**
 * Each flat of an apartment with the live bookings and blocks that hold it, and the live
 * bookings not yet given a flat (each still needs one).
 */
export function flatsTaken(
  apartment: { slug: string; flats?: Flat[] },
  bookings: AdminBooking[],
  blocks: Block[],
): { flats: FlatTaken[]; unplaced: AdminBooking[] } {
  const mine = bookings.filter((b) => b.apartment === apartment.slug && live(b));
  const flats = (apartment.flats ?? []).flatMap((f) =>
    f.id
      ? [
          {
            id: f.id,
            name: f.name,
            taken: [
              ...mine.filter((b) => b.unitId === f.id).map((b) => ({ from: b.checkIn, to: b.checkOut })),
              ...blocks
                .filter((b) => b.unitId === f.id)
                .map((b) => ({ from: b.from, to: b.to, blocked: true })),
            ],
          },
        ]
      : [],
  );
  const unplaced = mine.filter((b) => !b.unitId || !flats.some((f) => f.id === b.unitId));
  return { flats, unplaced };
}

/**
 * What stops a flat taking a stay from `from` to `to`, worded to follow its name: "occupied until
 * Sat 2 Jan" when someone is in it today, "booked 10 to 12 Jan" for a stay still to come. Null
 * when the flat is free.
 */
export function flatHeld(flat: { taken: Held[] }, from: string, to: string, today: string): string | null {
  const [first] = flat.taken
    .filter((h) => h.from < to && from < h.to)
    .sort((a, b) => a.from.localeCompare(b.from));
  if (!first) return null;
  if (first.from <= today && today < first.to) {
    return `${first.blocked ? "blocked" : "occupied"} until ${formatDate(first.to)}`;
  }
  return `${first.blocked ? "blocked" : "booked"} ${stayLabel(first.from, first.to)}`;
}

/** Paid in full is confirmed; anything less still waits for payment. */
export function statusAfterPayment(total: number, paid: number): "confirmed" | "awaiting-payment" {
  return paid >= total ? "confirmed" : "awaiting-payment";
}

const byCheckIn = (a: AdminBooking, b: AdminBooking) => a.checkIn.localeCompare(b.checkIn);

/** Staying tonight: checked in on or before `day`, leaving after it. */
export function inHouse(bookings: AdminBooking[], day: string): AdminBooking[] {
  return bookings.filter((b) => live(b) && b.checkIn <= day && day < b.checkOut);
}

/** Arriving on `from` or in the `days - 1` days after it. */
export function arrivals(bookings: AdminBooking[], from: string, days: number): AdminBooking[] {
  const end = addDays(from, days);
  return bookings.filter((b) => live(b) && b.checkIn >= from && b.checkIn < end).sort(byCheckIn);
}

export function departures(bookings: AdminBooking[], day: string): AdminBooking[] {
  return bookings.filter((b) => live(b) && b.checkOut === day);
}

export function upcoming(bookings: AdminBooking[], day: string): AdminBooking[] {
  return bookings.filter((b) => live(b) && b.checkIn >= day).sort(byCheckIn);
}

export type DisplayStatus =
  | "Cancelled"
  | "Hold expired"
  | "Awaiting payment"
  | "Deposit paid"
  | "In the apartment"
  | "Completed"
  | "Confirmed";

export function displayStatus(b: AdminBooking, today: string): DisplayStatus {
  if (b.status === "cancelled") return "Cancelled";
  if (b.holdExpired) return "Hold expired";
  if (b.status === "awaiting-payment") return b.paid > 0 ? "Deposit paid" : "Awaiting payment";
  if (b.checkOut <= today) return "Completed";
  if (b.checkIn <= today) return "In the apartment";
  return "Confirmed";
}

/**
 * Booked nights in a month (`yyyy-mm`) across the apartments, against every unit's nights:
 * six 2-bedrooms give six nights a day. Blocks don't count as occupancy.
 */
export function occupancy(
  bookings: AdminBooking[],
  apartments: { slug: string; units: number }[],
  month: string,
) {
  const slugs = new Set(apartments.map((a) => a.slug));
  const start = `${month}-01`;
  const [y, m] = month.split("-").map(Number);
  const end = m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, "0")}-01`;
  const nightsInMonth = dayNumber(end) - dayNumber(start);
  const nights = bookings
    .filter((b) => live(b) && slugs.has(b.apartment))
    .reduce((sum, b) => {
      const from = Math.max(dayNumber(b.checkIn), dayNumber(start));
      const to = Math.min(dayNumber(b.checkOut), dayNumber(end));
      return sum + Math.max(0, to - from);
    }, 0);
  const capacity = nightsInMonth * apartments.reduce((sum, a) => sum + a.units, 0);
  return { nights, capacity, percent: capacity ? Math.round((nights / capacity) * 100) : 0 };
}

/** What's left to pay, in kobo. Nothing for cancelled bookings. */
export function owed(b: AdminBooking): number {
  if (!live(b)) return 0;
  return Math.max(0, (b.total ?? 0) - b.paid);
}

export function totalOwed(bookings: AdminBooking[]): number {
  return bookings.reduce((sum, b) => sum + owed(b), 0);
}

/** `"2026-12-31", "2027-01-03"` → `"31 Dec to 3 Jan"`; same month → `"24 to 28 Dec"`. */
export function stayLabel(checkIn: string, checkOut: string): string {
  const [, m1, d1] = checkIn.split("-").map(Number);
  const [, m2, d2] = checkOut.split("-").map(Number);
  return m1 === m2
    ? `${d1} to ${d2} ${MONTHS[m2 - 1]}`
    : `${d1} ${MONTHS[m1 - 1]} to ${d2} ${MONTHS[m2 - 1]}`;
}
