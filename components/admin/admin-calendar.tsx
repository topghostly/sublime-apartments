"use client";

import { useState } from "react";
import { DayButton, DayPicker, type DateRange as PickerRange } from "react-day-picker";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { blockDates } from "@/app/admin/actions";
import { bookedMatchers, calendarClassNames } from "@/components/booking/stay-calendar";
import { BLOCK_REASONS } from "@/lib/admin/types";
import type { DateRange } from "@/content/types";
import { fromIso, plural, toIso } from "@/lib/format";
import { nightsBetween } from "@/lib/booking";
import { flatFree, fullRanges, leastFree, unitsTaken, type FlatTaken } from "@/lib/availability";
import { stayLabel } from "@/lib/admin/bookings";
import { useMediaQuery } from "@/lib/use-media-query";
import { Field, FormMessage, SubmitButton, inputClass, useFormAction } from "./form-kit";

type Props = {
  apartment: string;
  today: string;
  startMonth: string;
  /** The flats of this apartment type, each with the bookings and blocks that hold it. */
  flats: FlatTaken[];
  site: DateRange[];
  airbnb: DateRange[];
  /** Blocks, one per flat. */
  blocked: DateRange[];
  /** Live bookings not yet given a flat. They each still need one. */
  unplaced: DateRange[];
};

/** One flat: who has each night. */
const legend = [
  { label: "Booked on the website or WhatsApp", swatch: "bg-ink" },
  { label: "Booked on Airbnb", swatch: "bg-[#8a8a84]" },
  {
    label: "Blocked",
    swatch:
      "bg-[repeating-linear-gradient(135deg,#d6d6d1_0_3px,#f3f3f1_3px_6px)] shadow-[inset_0_0_0_1px_#d6d6d1]",
  },
];

/** Several flats: how full each night is. */
const unitLegend = [
  { label: "Every flat taken", swatch: "bg-ink" },
  { label: "Some flats taken: the number is how many are left", swatch: "bg-surface-2" },
];

/**
 * Who has which night, plus picking free nights to block. With several flats, each night shows
 * how many are left, and a block names the flats it takes.
 */
export function AdminCalendar({
  apartment,
  today,
  startMonth,
  flats,
  site,
  airbnb,
  blocked,
  unplaced,
}: Props) {
  const wide = useMediaQuery("(min-width: 1024px)");
  const [range, setRange] = useState<PickerRange | undefined>();
  const { state, pending, onSubmit } = useFormAction(blockDates);
  // Once the block is saved the calendar redraws with it; clear the picked nights.
  const [handled, setHandled] = useState(state);
  if (handled !== state) {
    setHandled(state);
    if (state.status === "saved") setRange(undefined);
  }

  const units = Math.max(1, flats.length);
  const several = units > 1;
  const all = [...site, ...airbnb, ...blocked];
  const full = fullRanges(all, units);
  // Nights with some units taken but not all, and how many are left on each.
  const left = new Map<string, number>();
  if (several && all.length) {
    const start = all.reduce((m, t) => (t.from < m ? t.from : m), all[0].from);
    const end = all.reduce((m, t) => (t.to > m ? t.to : m), all[0].to);
    for (const { night, used } of unitsTaken(all, start, end)) {
      if (used > 0 && used < units) left.set(night, units - used);
    }
  }

  const taken = several
    ? bookedMatchers(full)
    : [...bookedMatchers(site), ...bookedMatchers(airbnb), ...bookedMatchers(blocked)];
  const from = range?.from ? toIso(range.from) : undefined;
  // A range ends on the last night picked; the block ends the morning after.
  const to = range?.to
    ? toIso(new Date(range.to.getFullYear(), range.to.getMonth(), range.to.getDate() + 1))
    : undefined;
  const freeToBlock = from && to ? leastFree(all, units, from, to).free : units;
  const waiting = from && to ? unplaced.filter((r) => r.from < to && from < r.to).length : 0;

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
          modifiers={
            several
              ? {
                  past: { before: fromIso(today) },
                  full: bookedMatchers(full),
                  partial: [...left.keys()].map(fromIso),
                }
              : {
                  past: { before: fromIso(today) },
                  site: bookedMatchers(site),
                  airbnb: bookedMatchers(airbnb),
                  blocked: bookedMatchers(blocked),
                }
          }
          modifiersClassNames={{
            past: "text-muted/45",
            full: "[&>button]:bg-ink [&>button]:text-paper [&>button]:rounded-none",
            partial: "[&>button]:bg-surface-2 [&>button]:rounded-none",
            site: "[&>button]:bg-ink [&>button]:text-paper [&>button]:rounded-none",
            airbnb: "[&>button]:bg-[#8a8a84] [&>button]:text-paper [&>button]:rounded-none",
            blocked:
              "[&>button]:rounded-none [&>button]:bg-[repeating-linear-gradient(135deg,#d6d6d1_0_3px,#f3f3f1_3px_6px)]",
          }}
          components={{
            DayButton: (props) => {
              const n = several ? left.get(toIso(props.day.date)) : undefined;
              return (
                <DayButton {...props}>
                  {n === undefined ? (
                    props.children
                  ) : (
                    <span className="flex flex-col items-center leading-none">
                      {props.children}
                      <span className="mt-1 text-[0.6875rem] text-muted tabular-nums">{n} left</span>
                    </span>
                  )}
                </DayButton>
              );
            },
            Chevron: ({ orientation }) =>
              orientation === "left" ? (
                <ChevronLeft strokeWidth={1.5} className="size-5" />
              ) : (
                <ChevronRight strokeWidth={1.5} className="size-5" />
              ),
          }}
        />
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 text-[0.8125rem] text-muted">
          {(several ? unitLegend : legend).map((l) => (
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
            {several && (
              <fieldset>
                <legend className="mb-2 block text-[0.875rem]">Flats to block</legend>
                <div className="grid grid-cols-2 gap-2">
                  {flats.map((f) => {
                    const free = flatFree(f, from, to);
                    return (
                      <label
                        key={f.id}
                        className={`flex items-center gap-2.5 px-3 py-2.5 text-[0.9375rem] shadow-[inset_0_0_0_1px_var(--color-line)] has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-ink)] ${free ? "cursor-pointer" : "text-muted"}`}
                      >
                        <input
                          type="checkbox"
                          name="flats"
                          value={f.id}
                          disabled={!free}
                          className="size-4 accent-ink"
                        />
                        {f.name}
                        {!free && <span className="ml-auto text-[0.8125rem]">Taken</span>}
                      </label>
                    );
                  })}
                </div>
                {state.errors?.flats ? (
                  <p className="mt-2 text-[0.8125rem] text-bad">{state.errors.flats}</p>
                ) : (
                  <p className="mt-2 text-[0.8125rem] leading-[1.5] text-muted">
                    {waiting > 0
                      ? `${plural(waiting, "booking")} on these nights ${waiting === 1 ? "has" : "have"} no flat yet and still ${waiting === 1 ? "needs one" : "need one each"}: ${freeToBlock} of ${units} can be blocked.`
                      : `${freeToBlock} of ${units} are free on every night picked.`}
                  </p>
                )}
              </fieldset>
            )}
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
            {/* A saved message belongs to the last block, so it shows below once the form closes. */}
            {state.status !== "saved" && <FormMessage state={state} />}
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
          <>
            <p className="mt-3 text-[0.9375rem] leading-[1.6] text-muted">
              {from
                ? "Now pick the last night to block."
                : several
                  ? "Pick the first and last night on the calendar. A night disappears from the website once every flat is blocked or booked."
                  : "Pick the first and last night on the calendar. Blocked nights disappear from the website. Airbnb is not linked yet, so block them there too."}
            </p>
            {!from && state.status === "saved" && <FormMessage state={state} className="mt-4" />}
          </>
        )}
      </div>
    </div>
  );
}
