"use client";

import { useSyncExternalStore } from "react";
import type { DateRange as PickerRange } from "react-day-picker";
import type { Apartment } from "@/content/types";
import { isAvailable, nightsBetween } from "@/lib/booking";
import { fromIso, plural, toIso } from "@/lib/format";

// The chosen stay lives in the address (?checkIn=&checkOut=&guests=) so the page can be shared
// or refreshed. The booking card and the availability calendar both read and write it through
// this hook, so dates picked in either one show in the other straight away.
//
// history.replaceState changes the address without asking the server for anything; Next.js
// supports it. The event tells every component using this hook to read the address again.

const CHANGED = "stay-changed";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const currentQuery = () => window.location.search;
const serverQuery = () => "";

/** A real calendar date written as YYYY-MM-DD, or undefined. */
function validDay(value: string | null): string | undefined {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && toIso(fromIso(value)) === value ? value : undefined;
}

type Stay = { checkIn?: string; checkOut?: string; guests: number };

function write({ checkIn, checkOut, guests }: Stay) {
  const sp = new URLSearchParams(window.location.search);
  sp.delete("checkIn");
  sp.delete("checkOut");
  if (checkIn) sp.set("checkIn", checkIn);
  if (checkIn && checkOut) sp.set("checkOut", checkOut);
  sp.set("guests", String(guests));
  window.history.replaceState(null, "", `${window.location.pathname}?${sp.toString()}`);
  window.dispatchEvent(new Event(CHANGED));
}

export function useStay(a: Pick<Apartment, "booked" | "minNights" | "maxGuests">) {
  const sp = new URLSearchParams(useSyncExternalStore(subscribe, currentQuery, serverQuery));

  const checkIn = validDay(sp.get("checkIn"));
  const out = validDay(sp.get("checkOut"));
  const checkOut = checkIn && out && nightsBetween(checkIn, out) > 0 ? out : undefined;
  const raw = parseInt(sp.get("guests") ?? "", 10);
  const guests = Math.min(Math.max(Number.isNaN(raw) ? 1 : raw, 1), a.maxGuests);

  const range: PickerRange | undefined = checkIn
    ? { from: fromIso(checkIn), to: checkOut ? fromIso(checkOut) : undefined }
    : undefined;

  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const clash = checkIn && checkOut ? !isAvailable(a.booked, checkIn, checkOut) : false;
  const tooShort = nights > 0 && nights < a.minNights;

  /** What to tell the guest, or null when the dates are complete and bookable. */
  const status = clash
    ? "Some of those nights are already booked. Please choose other dates."
    : tooShort
      ? `You can book ${plural(a.minNights, "night")} or more.`
      : !checkIn
        ? "Choose your dates to see the total price."
        : !checkOut
          ? "Now choose the day you will leave."
          : null;

  const setRange = (r: PickerRange | undefined) => {
    const from = r?.from;
    const to = r?.to;
    write({
      checkIn: from ? toIso(from) : undefined,
      checkOut: from && to && to > from ? toIso(to) : undefined,
      guests,
    });
  };
  const setGuests = (n: number) => write({ checkIn, checkOut, guests: n });

  return { checkIn, checkOut, guests, range, nights, clash, tooShort, status, setRange, setGuests };
}
