"use client";

import { useState } from "react";
import { assignFlat } from "@/app/admin/actions";
import type { FlatTaken } from "@/lib/availability";
import { flatFree } from "@/lib/availability";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";

/**
 * Puts a booking in a flat, or moves it. Flats with something else on these nights can't be
 * picked; the server checks again when it saves.
 */
export function FlatForm({
  bookingRef,
  current,
  flats,
  checkIn,
  checkOut,
}: {
  bookingRef: string;
  /** The booking's flat now, if it has one. */
  current?: string;
  /** Every flat, each with what holds it apart from this booking. */
  flats: FlatTaken[];
  checkIn: string;
  checkOut: string;
}) {
  const { state, pending, onSubmit, formRef } = useFormAction(assignFlat);
  const e = state.status === "error" ? (state.errors ?? {}) : {};
  const open = flats.filter((f) => f.id !== current && flatFree(f, checkIn, checkOut));
  const [flat, setFlat] = useState(open[0]?.id ?? "");

  if (!open.length) {
    return (
      <p className="text-[0.9375rem] leading-[1.6] text-muted">
        {current
          ? "Every other flat has something on these nights, so the guest can't move."
          : "Every flat has something on at least one of these nights. Move another booking first."}
      </p>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-4">
      <input type="hidden" name="ref" value={bookingRef} />
      <Field label={current ? "Move to" : "Flat"} name="flat" error={e.flat}>
        <select
          id="flat"
          name="flat"
          value={flat}
          onChange={(ev) => setFlat(ev.target.value)}
          className={inputClass}
          {...invalidProps("flat", e.flat)}
        >
          {flats
            .filter((f) => f.id !== current)
            .map((f) => {
              const free = flatFree(f, checkIn, checkOut);
              return (
                <option key={f.id} value={f.id} disabled={!free}>
                  {free ? f.name : `${f.name}, taken`}
                </option>
              );
            })}
        </select>
      </Field>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>{current ? "Move the guest" : "Put the guest here"}</SubmitButton>
    </form>
  );
}
