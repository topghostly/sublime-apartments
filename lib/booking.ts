import type { Apartment, DateRange } from "@/content/types";
import { dayNumber, formatDate, naira, plural } from "./format";

export type BookingInput = { checkIn?: string; checkOut?: string; guests: number };

export type Quote = {
  nights: number;
  nightly: number;
  subtotal: number;
  cleaningFee: number;
  total: number;
};

/** Nights between two ISO calendar dates; 0 if invalid or not after check-in. */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const diff = dayNumber(checkOut) - dayNumber(checkIn);
  return Number.isFinite(diff) && diff > 0 ? diff : 0;
}

/** Reads `checkIn`, `checkOut` and `guests` from a URL, dropping anything unusable. */
export function parseBooking(sp: URLSearchParams, maxGuests: number): BookingInput {
  const checkIn = sp.get("checkIn") ?? "";
  const checkOut = sp.get("checkOut") ?? "";
  const raw = parseInt(sp.get("guests") ?? "", 10);
  const guests = Math.min(Math.max(Number.isNaN(raw) ? 1 : raw, 1), maxGuests);
  return nightsBetween(checkIn, checkOut) > 0 ? { checkIn, checkOut, guests } : { guests };
}

/** True when no booked range overlaps the stay. Check-out days are exclusive. */
export function isAvailable(booked: DateRange[], checkIn: string, checkOut: string): boolean {
  const a = dayNumber(checkIn);
  const b = dayNumber(checkOut);
  return booked.every((r) => b <= dayNumber(r.from) || a >= dayNumber(r.to));
}

/** Price for a stay, or null when the dates are invalid or shorter than the minimum stay. */
export function quote(a: Apartment, checkIn: string, checkOut: string): Quote | null {
  const nights = nightsBetween(checkIn, checkOut);
  if (nights === 0 || nights < a.minNights) return null;
  const subtotal = nights * a.pricePerNight;
  return {
    nights,
    nightly: a.pricePerNight,
    subtotal,
    cleaningFee: a.cleaningFee,
    total: subtotal + a.cleaningFee,
  };
}

/** WhatsApp link with a pre-written booking request. */
export function whatsappUrl(phone: string, a: Apartment, b: BookingInput): string {
  const lines = [`Hello, I'd like to book the ${a.name} in ${a.area}.`];
  if (b.checkIn && b.checkOut) {
    lines.push(
      `Check-in: ${formatDate(b.checkIn, { year: true })}`,
      `Check-out: ${formatDate(b.checkOut, { year: true })}`,
    );
    const q = quote(a, b.checkIn, b.checkOut);
    if (q) lines.push(`${plural(q.nights, "night")}, ${naira(q.total)} total`);
  }
  lines.push(plural(b.guests, "guest"));
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** How one apartment fits a search: free with its price, or why not. Null without dates. */
export type StayFit = { free: true; quote: Quote } | { free: false; reason: string } | null;

export function stayFit(a: Apartment, b: BookingInput): StayFit {
  if (b.guests > a.maxGuests) return { free: false, reason: `Sleeps up to ${plural(a.maxGuests, "guest")}` };
  if (!b.checkIn || !b.checkOut) return null;
  if (!isAvailable(a.booked, b.checkIn, b.checkOut))
    return { free: false, reason: "Booked on some of those nights" };
  const q = quote(a, b.checkIn, b.checkOut);
  if (!q) return { free: false, reason: `Minimum stay is ${plural(a.minNights, "night")}` };
  return { free: true, quote: q };
}

const isoFromDay = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);

/**
 * The nights every apartment is booked, as ranges (check-out day exclusive). Those are the
 * only nights a search across all apartments has to rule out.
 */
export function bookedEverywhere(all: DateRange[][]): DateRange[] {
  if (all.length === 0) return [];
  const covers = (ranges: DateRange[], d: number) =>
    ranges.some((r) => d >= dayNumber(r.from) && d < dayNumber(r.to));
  const nights = new Set<number>();
  for (const r of all[0]) {
    for (let d = dayNumber(r.from); d < dayNumber(r.to); d++) {
      if (all.every((ranges) => covers(ranges, d))) nights.add(d);
    }
  }
  const sorted = [...nights].sort((x, y) => x - y);
  const out: DateRange[] = [];
  for (const d of sorted) {
    const last = out.at(-1);
    if (last && dayNumber(last.to) === d) last.to = isoFromDay(d + 1);
    else out.push({ from: isoFromDay(d), to: isoFromDay(d + 1) });
  }
  return out;
}
