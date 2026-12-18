"use client";

import { useCallback, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { DateRange as PickerRange } from "react-day-picker";
import { CalendarDays, MessageCircle, Phone } from "lucide-react";
import type { Apartment } from "@/content/types";
import { MarkPlaceholder } from "@/components/ui/mark-placeholder";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/booking/popover";
import { StayCalendar } from "@/components/booking/stay-calendar";
import { GuestsStepper } from "@/components/booking/booking-bar";
import { isAvailable, nightsBetween, parseBooking, quote, whatsappUrl } from "@/lib/booking";
import { formatDate, fromIso, naira, plural, toIso } from "@/lib/format";
import { useMediaQuery } from "@/lib/use-media-query";
import { site } from "@/content/site";

/**
 * Dates, guests, the price breakdown and a WhatsApp request.
 * Reads and updates ?checkIn=&checkOut=&guests= so the link can be shared.
 * Uses useSearchParams: render inside <Suspense>.
 */
export function BookingCard({ apartment: a }: { apartment: Apartment }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const desktop = useMediaQuery("(min-width: 768px)");

  const initial = parseBooking(new URLSearchParams(params.toString()), a.maxGuests);
  const [range, setRange] = useState<PickerRange | undefined>(
    initial.checkIn && initial.checkOut
      ? { from: fromIso(initial.checkIn), to: fromIso(initial.checkOut) }
      : undefined,
  );
  const [guests, setGuests] = useState(initial.guests);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const checkIn = range?.from ? toIso(range.from) : undefined;
  const checkOut = range?.to && range.from && range.to > range.from ? toIso(range.to) : undefined;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const clash = checkIn && checkOut ? !isAvailable(a.booked, checkIn, checkOut) : false;
  const tooShort = nights > 0 && nights < a.minNights;
  const q = checkIn && checkOut && !clash ? quote(a, checkIn, checkOut) : null;

  // Keep the URL in step so the page can be shared or refreshed.
  const sync = (next: { range?: PickerRange; guests: number }) => {
    const sp = new URLSearchParams();
    const from = next.range?.from;
    const to = next.range?.to;
    if (from && to && to > from) {
      sp.set("checkIn", toIso(from));
      sp.set("checkOut", toIso(to));
    }
    sp.set("guests", String(next.guests));
    router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
  };

  const onRange = (r: PickerRange | undefined) => {
    setRange(r);
    sync({ range: r, guests });
  };
  const onGuests = (n: number) => {
    setGuests(n);
    sync({ range, guests: n });
  };

  const status = clash
    ? "Some of those nights are already booked. Try other dates."
    : tooShort
      ? `The minimum stay is ${plural(a.minNights, "night")}.`
      : !checkIn
        ? "Add your dates to see the total."
        : !checkOut
          ? "Now choose your check-out day."
          : null;

  const blocked = clash || tooShort;
  const wa = whatsappUrl(site.whatsapp, a, { checkIn, checkOut: checkOut, guests });

  return (
    <div id="book" className="scroll-mt-28 bg-paper shadow-[0_0_0_1px_var(--color-line)]">
      <div className="flex items-baseline justify-between gap-4 border-b border-line px-6 py-5">
        <p>
          <span className="text-[1.5rem] font-medium tracking-[-0.015em]">{naira(a.pricePerNight)}</span>
          <span className="text-[0.9375rem] text-muted"> a night</span>
        </p>
        <p className="text-[0.875rem] text-muted">Minimum {plural(a.minNights, "night")}</p>
      </div>

      <div className="relative">
        <div className="grid grid-cols-2 border-b border-line">
          {(["Check-in", "Check-out"] as const).map((label, i) => {
            const value = i === 0 ? checkIn : checkOut;
            return (
              <button
                key={label}
                type="button"
                data-popover-trigger
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
                className={`flex flex-col items-start gap-1 px-6 py-4 text-left transition-colors hover:bg-surface ${i === 0 ? "border-r border-line" : ""}`}
              >
                <span className="flex items-center gap-2 text-[0.8125rem] text-muted">
                  <CalendarDays aria-hidden="true" strokeWidth={1.5} className="size-4" />
                  {label}
                </span>
                <span className={value ? "" : "text-muted"}>{value ? formatDate(value) : "Add date"}</span>
              </button>
            );
          })}
        </div>

        <Popover
          open={open}
          onClose={close}
          title="Choose your dates"
          align="end"
          className="md:w-[720px]"
          footer={
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.9375rem] text-muted" aria-live="polite">
                {status ?? `${plural(nights, "night")}, ${formatDate(checkIn!)} to ${formatDate(checkOut!)}`}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => onRange(undefined)}>
                  Clear
                </Button>
                <Button size="sm" onClick={close}>
                  Done
                </Button>
              </div>
            </div>
          }
        >
          <StayCalendar selected={range} onSelect={onRange} booked={a.booked} months={desktop ? 2 : 1} />
        </Popover>
      </div>

      <div className="border-b border-line px-6 py-5">
        <GuestsStepper value={guests} max={a.maxGuests} onChange={onGuests} />
      </div>

      <div className="px-6 py-5">
        {q ? (
          <dl className="space-y-3 text-[0.9375rem]">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">
                {naira(q.nightly)} × {plural(q.nights, "night")}
              </dt>
              <dd className="tabular-nums">{naira(q.subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Cleaning</dt>
              <dd className="tabular-nums">{naira(q.cleaningFee)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-3 text-[1.0625rem] font-medium">
              <dt>Total</dt>
              <dd className="tabular-nums">{naira(q.total)}</dd>
            </div>
            <p className="pt-1 text-[0.8125rem] leading-[1.5] text-muted">
              Plus a refundable {naira(a.cautionFee)} caution deposit, returned within 48 hours of check-out.
            </p>
          </dl>
        ) : (
          <p
            className={`text-[0.9375rem] ${blocked ? "text-ink" : "text-muted"}`}
            role={blocked ? "alert" : undefined}
          >
            {status}
          </p>
        )}

        <div className="mt-6 space-y-3">
          {blocked ? (
            <Button size="lg" icon={MessageCircle} disabled className="w-full">
              Request on WhatsApp
            </Button>
          ) : (
            <Button href={wa} size="lg" icon={MessageCircle} className="w-full">
              {q ? "Request on WhatsApp" : "Ask on WhatsApp"}
            </Button>
          )}
          <Button
            href={`tel:${site.phone.replace(/\s/g, "")}`}
            variant="outline"
            size="lg"
            icon={Phone}
            className="w-full"
          >
            Call {site.phone}
          </Button>
        </div>
        <p className="mt-4 text-[0.8125rem] leading-[1.5] text-muted">
          Nothing is charged yet. We confirm the dates and send payment details on WhatsApp.
        </p>
      </div>
    </div>
  );
}

export function BookingCardFallback() {
  return (
    <div id="book">
      <MarkPlaceholder label="Loading booking options" className="h-[560px]" />
    </div>
  );
}
