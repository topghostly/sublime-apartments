"use client";

import { useState } from "react";
import { createBooking } from "@/app/admin/actions";
import type { DateRange } from "@/content/types";
import { isAvailable, nightsBetween } from "@/lib/booking";
import { naira, nairaInput, parseNaira } from "@/lib/money";
import { plural } from "@/lib/format";
import { flatFree, type FlatTaken } from "@/lib/availability";
import { FlatOptions } from "./flat-options";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";

export type BookableApartment = {
  slug: string;
  name: string;
  /** Kobo. */
  pricePerNight: number;
  cleaningFee: number;
  minNights: number;
  maxGuests: number;
  /** Each flat with the bookings and blocks that hold it. */
  flats: FlatTaken[];
  /** Nights where every flat is taken. */
  booked: DateRange[];
};

export type BookingPrefill = Partial<{
  apartment: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  name: string;
  phone: string;
  email: string;
}>;

/**
 * A booking taken on WhatsApp or by phone. Shows the price and whether the nights are free as
 * the dates change; the server checks both again when it saves.
 */
export function NewBookingForm({
  apartments,
  today,
  prefill,
}: {
  apartments: BookableApartment[];
  today: string;
  prefill: BookingPrefill;
}) {
  const { state, pending, onSubmit, formRef } = useFormAction(createBooking);
  const e = state.status === "error" ? (state.errors ?? {}) : {};
  const [slug, setSlug] = useState(
    apartments.some((a) => a.slug === prefill.apartment) ? prefill.apartment! : apartments[0]?.slug,
  );
  const [checkIn, setCheckIn] = useState(prefill.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(prefill.checkOut ?? "");
  const [agreed, setAgreed] = useState("");
  const [flat, setFlat] = useState("");

  const a = apartments.find((x) => x.slug === slug);
  const nights = nightsBetween(checkIn, checkOut);
  const usual = a && nights ? nights * a.pricePerNight + a.cleaningFee : null;
  const agreedKobo = agreed.trim() ? parseNaira(agreed) : null;
  const free = a && nights ? isAvailable(a.booked, checkIn, checkOut) : true;
  const several = (a?.flats.length ?? 0) > 1;
  const flatOpen = (f: FlatTaken) => !nights || flatFree(f, checkIn, checkOut);
  const chosen = a?.flats.find((f) => f.id === flat);
  const noFlat = Boolean(a && nights && free && a.flats.length && !a.flats.some(flatOpen));

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-8 lg:col-span-2">
        <section className="space-y-5">
          <h2 className="text-h3">Stay</h2>
          <Field label="Apartment" name="apartment" error={e.apartment}>
            <select
              id="apartment"
              name="apartment"
              value={slug}
              onChange={(ev) => {
                setSlug(ev.target.value);
                setFlat("");
              }}
              className={inputClass}
              {...invalidProps("apartment", e.apartment)}
            >
              {apartments.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Check-in" name="checkIn" error={e.checkIn}>
              <input
                id="checkIn"
                name="checkIn"
                type="date"
                min={today}
                value={checkIn}
                onChange={(ev) => setCheckIn(ev.target.value)}
                className={inputClass}
                {...invalidProps("checkIn", e.checkIn)}
              />
            </Field>
            <Field label="Check-out" name="checkOut" error={e.checkOut}>
              <input
                id="checkOut"
                name="checkOut"
                type="date"
                min={checkIn || today}
                value={checkOut}
                onChange={(ev) => setCheckOut(ev.target.value)}
                className={inputClass}
                {...invalidProps("checkOut", e.checkOut)}
              />
            </Field>
            <Field
              label="Guests"
              name="guests"
              error={e.guests}
              hint={a ? `Sleeps up to ${a.maxGuests}.` : undefined}
            >
              <input
                id="guests"
                name="guests"
                type="number"
                min={1}
                max={a?.maxGuests}
                defaultValue={prefill.guests ?? "2"}
                className={inputClass}
                {...invalidProps("guests", e.guests)}
              />
            </Field>
          </div>
          {a && several && (
            <Field
              label="Flat"
              name="flat"
              error={e.flat}
              hint={
                chosen && !flatOpen(chosen)
                  ? `${chosen.name} isn't free for these nights. Pick another flat.`
                  : nights
                    ? "The guest stays here. You can move them to another flat later."
                    : "This is how the flats are tonight. Pick the dates to see which are free for the stay."
              }
            >
              {/* Browsers leave a greyed-out choice out of the form, and the server would then pick
                  a flat itself. Sent from here, a flat that stopped being free is refused by name. */}
              <input type="hidden" name="flat" value={flat} />
              <select
                id="flat"
                value={flat}
                onChange={(ev) => setFlat(ev.target.value)}
                className={inputClass}
                {...invalidProps("flat", e.flat)}
              >
                <option value="">First free flat</option>
                <FlatOptions
                  flats={a.flats}
                  stay={nights ? { from: checkIn, to: checkOut } : undefined}
                  today={today}
                />
              </select>
            </Field>
          )}
        </section>

        <section className="space-y-5 border-t border-line pt-8">
          <h2 className="text-h3">Guest</h2>
          <Field label="Full name" name="guestName" error={e.guestName}>
            <input
              id="guestName"
              name="guestName"
              autoComplete="off"
              defaultValue={prefill.name}
              className={inputClass}
              {...invalidProps("guestName", e.guestName)}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone or WhatsApp" name="guestPhone" error={e.guestPhone}>
              <input
                id="guestPhone"
                name="guestPhone"
                type="tel"
                autoComplete="off"
                placeholder="+234 803 000 0000"
                defaultValue={prefill.phone}
                className={inputClass}
                {...invalidProps("guestPhone", e.guestPhone)}
              />
            </Field>
            <Field label="Email (optional)" name="guestEmail" error={e.guestEmail}>
              <input
                id="guestEmail"
                name="guestEmail"
                type="email"
                autoComplete="off"
                defaultValue={prefill.email}
                className={inputClass}
                {...invalidProps("guestEmail", e.guestEmail)}
              />
            </Field>
          </div>
          <fieldset>
            <legend className="mb-2 block text-[0.875rem]">Booked through</legend>
            <div className="flex flex-wrap gap-2">
              {[
                ["whatsapp", "WhatsApp"],
                ["phone", "Phone call"],
              ].map(([value, label], i) => (
                <label
                  key={value}
                  className="inline-flex h-10 cursor-pointer items-center rounded-[2px] px-3.5 text-[0.9375rem] shadow-[inset_0_0_0_1px_var(--color-line)] has-checked:bg-ink has-checked:text-paper has-checked:shadow-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
                >
                  <input
                    type="radio"
                    name="source"
                    value={value}
                    defaultChecked={i === 0}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="Note (optional)" name="note" error={e.note} hint="Only the team sees this.">
            <textarea
              id="note"
              name="note"
              rows={3}
              placeholder="Arriving late, asked for an airport pickup…"
              className={inputClass}
              {...invalidProps("note", e.note)}
            />
          </Field>
        </section>
      </div>

      {/* Summary: price and availability, kept in view on wide screens. */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-5 bg-surface p-5 md:p-6">
          <h2 className="text-h3">Price</h2>
          {a && nights > 0 ? (
            <>
              <dl className="space-y-2 text-[0.9375rem]">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">
                    {naira(a.pricePerNight)} × {plural(nights, "night")}
                  </dt>
                  <dd className="tabular-nums">{naira(nights * a.pricePerNight)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Cleaning</dt>
                  <dd className="tabular-nums">{naira(a.cleaningFee)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-ink/10 pt-2 font-medium">
                  <dt>Usual total</dt>
                  <dd className="tabular-nums">{naira(usual!)}</dd>
                </div>
              </dl>
              {!free && (
                <p role="alert" className="bg-bad/8 p-3 text-[0.875rem] leading-[1.5] text-bad">
                  {several
                    ? "Every flat is taken on at least one of these nights. Pick other dates."
                    : "These nights overlap another booking or blocked dates. Pick other dates."}
                </p>
              )}
              {noFlat && (
                <p role="alert" className="bg-bad/8 p-3 text-[0.875rem] leading-[1.5] text-bad">
                  There&apos;s room on each night, but no one flat is free for the whole stay. Move a booking
                  to another flat first, or pick other dates.
                </p>
              )}
              {free && nights < a.minNights && (
                <p className="bg-warn/8 p-3 text-[0.875rem] leading-[1.5]">
                  Shorter than the usual {plural(a.minNights, "night")} minimum. You can still book it.
                </p>
              )}
            </>
          ) : (
            <p className="text-[0.9375rem] text-muted">Pick the dates to see the price.</p>
          )}

          <Field
            label="Agreed total (₦, optional)"
            name="total"
            error={e.total}
            hint={
              agreedKobo !== null && usual !== null && agreedKobo < usual
                ? `${naira(usual - agreedKobo)} off the usual price.`
                : "Leave empty to charge the usual total. Change it for a discount."
            }
          >
            <input
              id="total"
              name="total"
              inputMode="decimal"
              autoComplete="off"
              placeholder={usual !== null ? nairaInput(usual) : ""}
              value={agreed}
              onChange={(ev) => setAgreed(ev.target.value)}
              className={`${inputClass} tabular-nums`}
              {...invalidProps("total", e.total)}
            />
          </Field>

          <p className="text-[0.8125rem] leading-[1.5] text-muted">
            The dates are held for 24 hours. Record the payment on the next page when it arrives.
          </p>
          <FormMessage state={state} />
          <SubmitButton pending={pending} pendingLabel="Creating">
            Create booking
          </SubmitButton>
        </div>
      </aside>
    </form>
  );
}
