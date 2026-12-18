"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import type { DateRange as PickerRange } from "react-day-picker";
import { CalendarDays, Minus, Plus, Users, ArrowRight } from "lucide-react";
import type { Apartment } from "@/content/types";
import { Button } from "@/components/ui/button";
import { StayCalendar } from "./stay-calendar";
import { Popover } from "./popover";
import { formatDate, plural, toIso } from "@/lib/format";
import { isAvailable, nightsBetween } from "@/lib/booking";
import { useMediaQuery } from "@/lib/use-media-query";

export type BookingApartment = Pick<Apartment, "slug" | "name" | "maxGuests" | "minNights" | "booked">;

type BookingBarProps = {
  apartments: BookingApartment[];
  className?: string;
};

type Panel = "dates" | "guests" | null;

/** Check-in, check-out and guests, then on to the apartment page with those filled in. */
export function BookingBar({ apartments, className = "" }: BookingBarProps) {
  const router = useRouter();
  const [slug, setSlug] = useState(apartments[0]?.slug ?? "");
  const apt = apartments.find((a) => a.slug === slug) ?? apartments[0];
  const [range, setRange] = useState<PickerRange | undefined>();
  const [guests, setGuests] = useState(2);
  const [panel, setPanel] = useState<Panel>(null);
  const desktop = useMediaQuery("(min-width: 768px)");
  const close = useCallback(() => setPanel(null), []);

  const checkIn = range?.from ? toIso(range.from) : undefined;
  const checkOut = range?.to && range.from && range.to > range.from ? toIso(range.to) : undefined;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const tooShort = nights > 0 && nights < apt.minNights;
  const clash = checkIn && checkOut ? !isAvailable(apt.booked, checkIn, checkOut) : false;

  const submit = () => {
    const q = new URLSearchParams();
    if (checkIn && checkOut && !tooShort) {
      q.set("checkIn", checkIn);
      q.set("checkOut", checkOut);
    }
    q.set("guests", String(guests));
    router.push(`/apartments/${apt.slug}?${q.toString()}#book`);
  };

  const toggle = (p: Exclude<Panel, null>) => setPanel((cur) => (cur === p ? null : p));

  const fieldBase =
    "group flex w-full flex-col items-start gap-1 px-5 py-4 text-left transition-colors hover:bg-surface md:px-6 md:py-5";

  return (
    <div className={`relative bg-paper text-ink ${className}`}>
      <div className="grid grid-cols-2 md:grid-cols-[1fr_1fr_1fr_auto] md:items-stretch">
        {apartments.length > 1 && (
          <label className="col-span-2 flex flex-col gap-1 border-b border-line px-5 py-4 md:col-span-4 md:px-6">
            <span className="text-[0.8125rem] text-muted">Apartment</span>
            <select
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="bg-transparent text-[1.0625rem] outline-none"
            >
              {apartments.map((a) => (
                <option key={a.slug} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <button
          type="button"
          data-popover-trigger
          aria-expanded={panel === "dates"}
          onClick={() => toggle("dates")}
          className={`${fieldBase} border-r border-b border-line md:border-b-0`}
        >
          <span className="flex items-center gap-2 text-[0.8125rem] text-muted">
            <CalendarDays aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Check-in
          </span>
          <span className={`text-[1.0625rem] ${checkIn ? "" : "text-muted"}`}>
            {checkIn ? formatDate(checkIn) : "Add date"}
          </span>
        </button>

        <button
          type="button"
          data-popover-trigger
          aria-expanded={panel === "dates"}
          onClick={() => toggle("dates")}
          className={`${fieldBase} border-b border-line md:border-r md:border-b-0`}
        >
          <span className="flex items-center gap-2 text-[0.8125rem] text-muted">
            <CalendarDays aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Check-out
          </span>
          <span className={`text-[1.0625rem] ${checkOut ? "" : "text-muted"}`}>
            {checkOut ? formatDate(checkOut) : "Add date"}
          </span>
        </button>

        <button
          type="button"
          data-popover-trigger
          aria-expanded={panel === "guests"}
          onClick={() => toggle("guests")}
          className={`${fieldBase} col-span-2 md:col-span-1`}
        >
          <span className="flex items-center gap-2 text-[0.8125rem] text-muted">
            <Users aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Guests
          </span>
          <span className="text-[1.0625rem]">{plural(guests, "guest")}</span>
        </button>

        <div className="col-span-2 p-3 md:col-span-1 md:p-3 md:pl-0">
          <Button size="lg" icon={ArrowRight} onClick={submit} className="h-full min-h-14 w-full md:w-auto">
            Check availability
          </Button>
        </div>
      </div>

      <Popover
        open={panel === "dates"}
        onClose={close}
        title="Choose your dates"
        className="md:w-[720px]"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[0.9375rem] text-muted" aria-live="polite">
              {clash
                ? "Those dates include booked nights."
                : tooShort
                  ? `The minimum stay is ${plural(apt.minNights, "night")}.`
                  : nights > 0
                    ? `${plural(nights, "night")}, ${formatDate(checkIn!)} to ${formatDate(checkOut!)}`
                    : checkIn
                      ? "Now choose your check-out day."
                      : "Choose your check-in day."}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setRange(undefined)}>
                Clear
              </Button>
              <Button size="sm" onClick={close}>
                Done
              </Button>
            </div>
          </div>
        }
      >
        <StayCalendar selected={range} onSelect={setRange} booked={apt.booked} months={desktop ? 2 : 1} />
      </Popover>

      <Popover
        open={panel === "guests"}
        onClose={close}
        title="Guests"
        align="end"
        className="md:w-[340px]"
        footer={
          <div className="flex justify-end">
            <Button size="sm" onClick={close}>
              Done
            </Button>
          </div>
        }
      >
        <GuestsStepper value={guests} max={apt.maxGuests} onChange={setGuests} />
      </Popover>
    </div>
  );
}

export function GuestsStepper({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const step =
    "grid size-11 place-items-center rounded-[2px] shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow hover:shadow-[inset_0_0_0_1px_var(--color-ink)] disabled:opacity-30 disabled:hover:shadow-[inset_0_0_0_1px_var(--color-line)]";
  return (
    <div className="flex items-center justify-between gap-6">
      <div>
        <p>Guests</p>
        <p className="text-[0.875rem] text-muted">Up to {max} people stay overnight.</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={step}
          onClick={() => onChange(value - 1)}
          disabled={value <= 1}
          aria-label="Fewer guests"
        >
          <Minus strokeWidth={1.5} className="size-4" />
        </button>
        <span className="w-6 text-center text-[1.0625rem] tabular-nums" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          className={step}
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label="More guests"
        >
          <Plus strokeWidth={1.5} className="size-4" />
        </button>
      </div>
    </div>
  );
}
