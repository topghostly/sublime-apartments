"use client";

import { useEffect, useState } from "react";
import { recordPayment } from "@/app/admin/actions";
import { naira, nairaInput } from "@/lib/money";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";

const METHODS = [
  { value: "transfer", label: "Bank transfer", reference: "Transfer reference" },
  { value: "cash", label: "Cash", reference: "Receipt number" },
  { value: "card", label: "Card (POS)", reference: "POS slip number" },
] as const;

/** Money received for a booking. Starts filled with the balance, so "paid in full" is one click. */
export function PaymentForm({
  bookingRef,
  balance,
  today,
}: {
  bookingRef: string;
  balance: number;
  today: string;
}) {
  const { state, pending, onSubmit, formRef } = useFormAction(recordPayment);
  const [method, setMethod] = useState<(typeof METHODS)[number]["value"]>("transfer");
  const e = state.status === "error" ? (state.errors ?? {}) : {};
  const ref = METHODS.find((m) => m.value === method)!.reference;

  // After a save the page comes back with the new balance: reset so the form shows it, and the
  // same payment can't go in twice by pressing the button again.
  useEffect(() => {
    if (state.status === "saved") formRef.current?.reset();
  }, [state, formRef]);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      <input type="hidden" name="ref" value={bookingRef} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Amount received (₦)" name="amount" error={e.amount} hint={`Balance: ${naira(balance)}`}>
          <input
            id="amount"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            defaultValue={nairaInput(balance)}
            className={`${inputClass} tabular-nums`}
            {...invalidProps("amount", e.amount)}
          />
        </Field>
        <Field label="Received on" name="receivedOn" error={e.receivedOn}>
          <input
            id="receivedOn"
            name="receivedOn"
            type="date"
            max={today}
            defaultValue={today}
            className={inputClass}
            {...invalidProps("receivedOn", e.receivedOn)}
          />
        </Field>
      </div>

      <fieldset>
        <legend className="mb-2 block text-[0.875rem]">Paid by</legend>
        <div className="flex flex-wrap gap-2">
          {METHODS.map((m) => (
            <label
              key={m.value}
              className="inline-flex h-10 cursor-pointer items-center rounded-[2px] px-3.5 text-[0.9375rem] shadow-[inset_0_0_0_1px_var(--color-line)] transition-shadow has-checked:bg-ink has-checked:text-paper has-checked:shadow-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
            >
              <input
                type="radio"
                name="method"
                value={m.value}
                checked={method === m.value}
                onChange={() => setMethod(m.value)}
                className="sr-only"
              />
              {m.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        label={`${ref} (optional)`}
        name="reference"
        error={e.reference}
        hint="Makes the payment easy to find on a bank statement later."
      >
        <input
          id="reference"
          name="reference"
          autoComplete="off"
          className={inputClass}
          {...invalidProps("reference", e.reference)}
        />
      </Field>

      <FormMessage state={state} />
      <SubmitButton pending={pending}>Record payment</SubmitButton>
    </form>
  );
}
