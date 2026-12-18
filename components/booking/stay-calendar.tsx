"use client";

import { DayPicker, type DateRange as PickerRange, type Matcher } from "react-day-picker";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DateRange } from "@/content/types";
import { fromIso } from "@/lib/format";

/** Booked stays → the nights that cannot be picked (check-out day stays free). */
export function bookedMatchers(booked: DateRange[]): Matcher[] {
  return booked.map((r) => {
    const to = fromIso(r.to);
    to.setDate(to.getDate() - 1);
    return { from: fromIso(r.from), to };
  });
}

export const calendarClassNames = {
  root: "relative w-full",
  months: "flex flex-col gap-8 md:flex-row md:gap-10",
  month: "w-full space-y-4",
  month_caption: "flex h-10 items-center text-[1.0625rem] font-medium",
  caption_label: "",
  nav: "absolute right-0 top-0 z-10 flex gap-1",
  button_previous:
    "grid size-10 place-items-center rounded-[2px] text-ink hover:bg-surface disabled:opacity-25 disabled:hover:bg-transparent",
  button_next:
    "grid size-10 place-items-center rounded-[2px] text-ink hover:bg-surface disabled:opacity-25 disabled:hover:bg-transparent",
  month_grid: "w-full border-collapse",
  weekdays: "",
  weekday: "pb-2 text-center text-[0.8125rem] font-normal text-muted",
  week: "",
  day: "p-0 text-center text-[0.9375rem]",
  day_button:
    "mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-[2px] outline-offset-0 transition-colors hover:bg-surface",
  selected: "",
  range_start: "[&>button]:bg-ink [&>button]:text-paper [&>button]:hover:bg-ink",
  range_end: "[&>button]:bg-ink [&>button]:text-paper [&>button]:hover:bg-ink",
  range_middle: "bg-surface [&>button]:hover:bg-surface-2",
  today: "[&>button]:underline [&>button]:underline-offset-4 [&>button]:decoration-1",
  disabled: "text-muted/45 [&>button]:cursor-not-allowed [&>button]:hover:bg-transparent",
  outside: "invisible",
  hidden: "invisible",
};

type StayCalendarProps = {
  selected: PickerRange | undefined;
  onSelect?: (range: PickerRange | undefined) => void;
  booked: DateRange[];
  months?: number;
  /** Read-only view (availability on the apartment page). */
  readOnly?: boolean;
};

export function StayCalendar({
  selected,
  onSelect,
  booked,
  months = 1,
  readOnly = false,
}: StayCalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const bookedNights = bookedMatchers(booked);
  const disabled: Matcher[] = [{ before: today }, ...bookedNights];

  return (
    <DayPicker
      mode="range"
      selected={selected}
      onSelect={readOnly ? undefined : onSelect}
      disabled={disabled}
      excludeDisabled
      numberOfMonths={months}
      startMonth={today}
      defaultMonth={selected?.from ?? today}
      weekStartsOn={1}
      showOutsideDays={false}
      classNames={calendarClassNames}
      modifiers={{ booked: bookedNights }}
      modifiersClassNames={{ booked: "[&>button]:line-through [&>button]:decoration-1" }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft strokeWidth={1.5} className="size-5" />
          ) : (
            <ChevronRight strokeWidth={1.5} className="size-5" />
          ),
      }}
    />
  );
}
