"use client";

import { useState } from "react";
import { DayPicker, type DateRange as PickerRange } from "react-day-picker";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { blockDates } from "@/app/admin/actions";
import { bookedMatchers, calendarClassNames } from "@/components/booking/stay-calendar";
import { BLOCK_REASONS } from "@/lib/admin/types";
import type { DateRange } from "@/content/types";
import { fromIso, plural, toIso } from "@/lib/format";
import { nightsBetween } from "@/lib/booking";
import { stayLabel } from "@/lib/admin/bookings";
import { useMediaQuery } from "@/lib/use-media-query";
import { Field, FormMessage, SubmitButton, inputClass, useFormAction } from "./form-kit";

type Props = {
  apartment: string;
  today: string;
  startMonth: string;
  site: DateRange[];
  airbnb: DateRange[];
  blocked: DateRange[];
};

const legend = [
  { label: "Booked on the website or WhatsApp", swatch: "bg-ink" },
  { label: "Booked on Airbnb", swatch: "bg-[#8a8a84]" },
  {
    label: "Blocked",
    swatch:
      "bg-[repeating-linear-gradient(135deg,#d6d6d1_0_3px,#f3f3f1_3px_6px)] shadow-[inset_0_0_0_1px_#d6d6d1]",
  },
];

/** Who has which night, plus picking free nights to block. */
export function AdminCalendar({ apartment, today, startMonth, site, airbnb, blocked }: Props) {
  const wide = useMediaQuery("(min-width: 1024px)");
  const [range, setRange] = useState<PickerRange | undefined>();
  const { state, pending, onSubmit } = useFormAction(blockDates);
  // Once the block is saved the calendar redraws with it; clear the picked nights.
  const [handled, setHandled] = useState(state);
  if (handled !== state) {
    setHandled(state);
    if (state.status === "saved") setRange(undefined);
  }

  const taken = [...bookedMatchers(site), ...bookedMatchers(airbnb), ...bookedMatchers(blocked)];
  const from = range?.from ? toIso(range.from) : undefined;
  // A range ends on the last night picked; the block ends the morning after.
  const to = range?.to
    ? toIso(new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate() + 1))
    : undefined;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
      <div className="bg-paper p-5 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-6">
        <DayPicker
          mode="range"
          selected={range}
          onSelect={setRange}
          disabled={[{ before: fromIso(today) }, ...taken]}
          excludeDisabled
          numberOfMonths={wide ? 2 : 1}
          defaultMonth={fromIso(`${startMonth}-01`)}
          weekStartsOn={1}
          showOutsideDays={false}
          classNames={{
            ...calendarClassNames,
            disabled: "[&>button]:cursor-not-allowed [&>button]:hover:bg-transparent",
          }}
          modifiers={{
            past: { before: fromIso(today) },
            site: bookedMatchers(site),
            airbnb: bookedMatchers(airbnb),
            blocked: bookedMatchers(blocked),
          }}
          modifiersClassNames={{
            past: "text-muted/45",
            site: "[&>button]:bg-ink [&>button]:text-paper [&>button]:rounded-none",
            airbnb: "[&>button]:bg-[#8a8a84] [&>button]:text-paper [&>button]:rounded-none",
            blocked:
              "[&>button]:rounded-none [&>button]:bg-[repeating-linear-gradient(135deg,#d6d6d1_0_3px,#f3f3f1_3px_6px)]",
          }}
          components={{
            Chevron: ({ orientation }) =>
              orientation === "left" ? (
                <ChevronLeft strokeWidth={1.5} className="size-5" />
              ) : (
                <ChevronRight strokeWidth={1.5} className="size-5" />
              ),
          }}
        />
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.8125rem] text-muted">
          {legend.map((l) => (
            <li key={l.label} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-3.5 ${l.swatch}`} />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-paper p-5 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-6">
        <h2 className="flex items-center gap-2 text-[1.0625rem] font-medium">
          <Lock aria-hidden="true" strokeWidth={1.5} className="size-4" />
          Block dates
        </h2>
        {from && to ? (
          <form onSubmit={onSubmit} className="mt-4 space-y-5">
            <input type="hidden" name="apartment" value={apartment} />
            <input type="hidden" name="from" value={from} />
            <input type="hidden" name="to" value={to} />
            <p className="text-[0.9375rem]">
              {stayLabel(from, to)}, {plural(nightsBetween(from, to), "night")}
            </p>
            <Field label="Reason" name="reason">
              <select id="reason" name="reason" className={inputClass} defaultValue="Owner stay">
                {BLOCK_REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </Field>
            <Field label="Note (optional)" name="note" hint="Only the team sees this.">
              <input id="note" name="note" className={inputClass} maxLength={200} />
            </Field>
            <FormMessage state={state} />
            <div className="flex flex-wrap gap-3">
              <SubmitButton pending={pending}>Block these nights</SubmitButton>
              <button
                type="button"
                onClick={() => setRange(undefined)}
                className="text-[0.9375rem] text-muted hover:text-ink"
              >
                Clear
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-3 text-[0.9375rem] leading-[1.6] text-muted">
            {from
              ? "Now pick the last night to block."
              : "Pick the first and last night on the calendar. Blocked nights disappear from the website and from Airbnb."}
          </p>
        )}
      </div>
    </div>
  );
}
