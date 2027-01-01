"use client";

import { useCallback, useState } from "react";
import { CalendarDays, MessageCircle, Phone } from "lucide-react";
import type { Apartment } from "@/content/types";
import { MarkPlaceholder } from "@/components/ui/mark-placeholder";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/booking/popover";
import { StayCalendar } from "@/components/booking/stay-calendar";
import { GuestsStepper } from "@/components/booking/booking-bar";
import { bookingMessage, quote } from "@/lib/booking";
import { formatDate, naira, plural } from "@/lib/format";
import { useMediaQuery } from "@/lib/use-media-query";
import { site, telHref } from "@/content/site";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { useStay } from "./use-stay";

/**
 * Dates, guests, the price breakdown and a WhatsApp request. The dates are shared with the
 * availability calendar through the address, so picking them in either place updates both.
 */
export function BookingCard({ apartment: a }: { apartment: Apartment }) {
  const desktop = useMediaQuery("(min-width: 768px)");
  const { checkIn, checkOut, guests, range, nights, clash, tooShort, status, setRange, setGuests } =
    useStay(a);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const q = checkIn && checkOut && !clash ? quote(a, checkIn, checkOut) : null;

  const blocked = clash || tooShort;
  const message = bookingMessage(a, { checkIn, checkOut, guests });

  return (
    <div id="book" className="scroll-mt-28 bg-paper shadow-[0_0_0_1px_var(--color-line)]">
      <div className="flex items-baseline justify-between gap-4 border-b border-line px-6 py-5">
        <p>
          <span className="text-[1.5rem] font-medium tracking-[-0.015em]">{naira(a.pricePerNight)}</span>
          <span className="text-[0.9375rem] text-muted"> a night</span>
        </p>
        <p className="text-[0.875rem] text-muted">At least {plural(a.minNights, "night")}</p>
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
                <span className={value ? "" : "text-muted"}>{value ? formatDate(value) : "Choose date"}</span>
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
          <StayCalendar selected={range} onSelect={setRange} booked={a.booked} months={desktop ? 2 : 1} />
        </Popover>
      </div>

      <div className="border-b border-line px-6 py-5">
        <GuestsStepper value={guests} max={a.maxGuests} onChange={setGuests} />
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
            {q.cleaningFee > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-muted">Cleaning</dt>
                <dd className="tabular-nums">{naira(q.cleaningFee)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 border-t border-line pt-3 text-[1.0625rem] font-medium">
              <dt>Total</dt>
              <dd className="tabular-nums">{naira(q.total)}</dd>
            </div>
            <p className="pt-1 text-[0.8125rem] leading-[1.5] text-muted">
              {a.cautionFee > 0
                ? `You will also pay a caution fee of ${naira(a.cautionFee)}. We give it back if nothing is damaged.`
                : "You will also pay a caution fee. We will tell you how much when you book, and give it back if nothing is damaged."}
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
              Book on WhatsApp
            </Button>
          ) : (
            <WhatsAppButton message={message} size="lg" className="w-full" block side="top" align="end">
              {q ? "Book on WhatsApp" : "Ask on WhatsApp"}
            </WhatsAppButton>
          )}
          <Button href={telHref(site.phone)} variant="outline" size="lg" icon={Phone} className="w-full">
            Call {site.phone}
          </Button>
        </div>
        <p className="mt-4 text-[0.8125rem] leading-[1.5] text-muted">
          You are not paying anything now. We will check your dates and tell you how to pay on WhatsApp.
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
