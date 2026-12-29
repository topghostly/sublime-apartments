import type { DateRange } from "@/content/types";
import { dayNumber } from "./format";

// One apartment type can have several identical units (six 2-bedrooms, say). A booking takes
// one unit for its nights and a block takes as many as it says. A night is sold out once every
// unit is taken. Dates are ISO calendar days; `to` is the check-out day and is exclusive.

/** Something holding units for some nights: a live booking (one unit) or a block. */
export type Taken = DateRange & { units?: number };

const iso = (day: number) => new Date(day * 86_400_000).toISOString().slice(0, 10);

/** Nights on which all `units` are taken, merged into ranges. What the website shows as booked. */
export function fullRanges(taken: Taken[], units: number): DateRange[] {
  const change = new Map<number, number>();
  for (const t of taken) {
    const [a, b] = [dayNumber(t.from), dayNumber(t.to)];
    if (!(a < b)) continue;
    const n = t.units ?? 1;
    change.set(a, (change.get(a) ?? 0) + n);
    change.set(b, (change.get(b) ?? 0) - n);
  }
  const out: DateRange[] = [];
  let used = 0;
  let start: number | null = null;
  for (const day of [...change.keys()].sort((x, y) => x - y)) {
    used += change.get(day)!;
    if (used >= units && start === null) start = day;
    if (used < units && start !== null) {
      out.push({ from: iso(start), to: iso(day) });
      start = null;
    }
  }
  return out;
}

/** Units taken on each night from `from` to `to`, in order. */
export function unitsTaken(taken: Taken[], from: string, to: string): { night: string; used: number }[] {
  const [a, b] = [dayNumber(from), dayNumber(to)];
  const nights: { night: string; used: number }[] = [];
  for (let day = a; day < b; day++) {
    const used = taken.reduce(
      (sum, t) => (dayNumber(t.from) <= day && day < dayNumber(t.to) ? sum + (t.units ?? 1) : sum),
      0,
    );
    nights.push({ night: iso(day), used });
  }
  return nights;
}

/**
 * The fewest units free on any night from `from` to `to`, and the first night that has so few.
 * `free` is `units` when nothing overlaps.
 */
export function leastFree(
  taken: Taken[],
  units: number,
  from: string,
  to: string,
): { free: number; night: string } {
  let worst = { free: units, night: from };
  for (const { night, used } of unitsTaken(taken, from, to)) {
    if (units - used < worst.free) worst = { free: Math.max(0, units - used), night };
  }
  return worst;
}

/** The most units taken on any one night from `from` on, for checking a lower unit count. */
export function peakUse(taken: Taken[], from: string): { used: number; night: string } {
  const change = new Map<number, number>();
  const start = dayNumber(from);
  for (const t of taken) {
    const [a, b] = [Math.max(dayNumber(t.from), start), dayNumber(t.to)];
    if (!(a < b)) continue;
    change.set(a, (change.get(a) ?? 0) + (t.units ?? 1));
    change.set(b, (change.get(b) ?? 0) - (t.units ?? 1));
  }
  let used = 0;
  let peak = { used: 0, night: from };
  for (const day of [...change.keys()].sort((x, y) => x - y)) {
    used += change.get(day)!;
    if (used > peak.used) peak = { used, night: iso(day) };
  }
  return peak;
}

/** A flat with what holds it: its own live bookings and blocks. */
export type FlatTaken = { id: string; name: string; taken: Held[] };

/** Nights a flat is held: by a guest, or taken off sale when `blocked`. */
export type Held = DateRange & { blocked?: boolean };

/** True when nothing in the flat overlaps the stay. Check-out day is free. */
export function flatFree(flat: { taken: DateRange[] }, from: string, to: string): boolean {
  return flat.taken.every((r) => !(r.from < to && from < r.to));
}
