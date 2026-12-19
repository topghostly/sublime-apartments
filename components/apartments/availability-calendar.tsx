"use client";

import { use } from "react";
import { browser } from "react-dom";
import type { Apartment } from "@/content/types";
import { MarkPlaceholder } from "@/components/ui/mark-placeholder";
import { StayCalendar } from "@/components/booking/stay-calendar";
import { formatDate, plural } from "@/lib/format";
import { useMediaQuery } from "@/lib/use-media-query";
import { useStay } from "./use-stay";

/**
 * Booked nights, and a second place to pick dates: the choice is shared with the booking card.
 * Renders in the browser only: it depends on today's date.
 */
export function AvailabilityCalendar({ apartment: a }: { apartment: Apartment }) {
  use(browser("Availability depends on today's date."));
  const desktop = useMediaQuery("(min-width: 768px)");
  const { checkIn, checkOut, nights, clash, tooShort, status, range, setRange } = useStay(a);

  return (
    <div>
      <StayCalendar selected={range} onSelect={setRange} booked={a.booked} months={desktop ? 2 : 1} />
      {checkIn && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-4">
          <p
            className={`text-[0.9375rem] ${clash || tooShort ? "text-ink" : "text-muted"}`}
            aria-live="polite"
          >
            {status ?? `${plural(nights, "night")}, ${formatDate(checkIn)} to ${formatDate(checkOut!)}`}
          </p>
          <div className="flex items-center gap-5 text-[0.9375rem]">
            {/* On phones the booking card sits above, out of view. */}
            {!status && (
              <a href="#book" className="underline underline-offset-4 lg:hidden">
                See the price
              </a>
            )}
            <button
              type="button"
              onClick={() => setRange(undefined)}
              className="underline underline-offset-4"
            >
              Clear dates
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AvailabilityFallback() {
  return <MarkPlaceholder label="Loading availability" className="h-[380px]" />;
}
