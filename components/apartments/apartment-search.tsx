"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Apartment } from "@/content/types";
import { BookingBar } from "@/components/booking/booking-bar";
import { parseBooking, stayFit } from "@/lib/booking";
import { formatDate, plural, toIso } from "@/lib/format";
import { ApartmentListings } from "./apartment-listing";
import { WhatsAppButton } from "@/components/whatsapp-button";

/**
 * The apartments page's search: the dates bar, then every apartment saying whether it is
 * free for those dates. Reads ?checkIn=&checkOut=&guests= so a search can be shared.
 * Uses useSearchParams: render inside <Suspense>, with <ApartmentSearchFallback> as fallback.
 */
export function ApartmentSearch({ apartments }: { apartments: Apartment[] }) {
  const params = useSearchParams();
  const maxGuests = Math.max(1, ...apartments.map((a) => a.maxGuests));
  const parsed = parseBooking(new URLSearchParams(params.toString()), maxGuests);
  // Dates already gone are dropped, as if none were picked.
  const stay = parsed.checkIn && parsed.checkIn >= toIso(new Date()) ? parsed : undefined;
  const free = stay ? apartments.filter((a) => stayFit(a, stay)?.free).length : 0;

  return (
    <>
      <BookingBar
        key={params.toString()}
        apartments={apartments}
        initial={stay}
        className="shadow-[0_0_0_1px_var(--color-line)]"
      />
      <div id="results" className="mt-16 scroll-mt-28 md:mt-24">
        {stay?.checkIn && stay.checkOut && (
          <div className="mb-14 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-line pb-6 md:mb-20">
            <div aria-live="polite">
              <p className="text-h3">
                {free === 0
                  ? "No apartment is free on those dates"
                  : apartments.length === 1
                    ? "It is free on your dates"
                    : `${free} of ${apartments.length} apartments are free`}
              </p>
              <div className="mt-2 text-[0.9375rem] text-muted">
                {formatDate(stay.checkIn)} to {formatDate(stay.checkOut)}, {plural(stay.guests, "guest")}.
                {free === 0 && (
                  <>
                    {" "}
                    Choose other dates, or{" "}
                    <WhatsAppButton
                      look="link"
                      icon={false}
                      className="inline text-ink underline decoration-1 underline-offset-4 hover:no-underline"
                    >
                      ask us on WhatsApp
                    </WhatsAppButton>{" "}
                    which days are free.
                  </>
                )}
              </div>
            </div>
            <Link
              href="/apartments"
              scroll={false}
              className="text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              Clear dates
            </Link>
          </div>
        )}
        <ApartmentListings apartments={apartments} stay={stay} priorityFirst />
      </div>
    </>
  );
}

/** Same page before the search is read: the bar and every apartment, no dates. */
export function ApartmentSearchFallback({ apartments }: { apartments: Apartment[] }) {
  return (
    <>
      <BookingBar apartments={apartments} className="shadow-[0_0_0_1px_var(--color-line)]" />
      <ApartmentListings apartments={apartments} priorityFirst className="mt-16 md:mt-24" />
    </>
  );
}
