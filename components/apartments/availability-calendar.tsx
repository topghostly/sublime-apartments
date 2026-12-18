"use client";

import { use } from "react";
import { browser } from "react-dom";
import type { DateRange } from "@/content/types";
import { MarkPlaceholder } from "@/components/ui/mark-placeholder";
import { StayCalendar } from "@/components/booking/stay-calendar";
import { useMediaQuery } from "@/lib/use-media-query";

/** Read-only view of booked nights. Renders in the browser only: it depends on today's date. */
export function AvailabilityCalendar({ booked }: { booked: DateRange[] }) {
  use(browser("Availability depends on today's date."));
  const desktop = useMediaQuery("(min-width: 768px)");
  return <StayCalendar selected={undefined} booked={booked} months={desktop ? 2 : 1} readOnly />;
}

export function AvailabilityFallback() {
  return <MarkPlaceholder label="Loading availability" className="h-[380px]" />;
}
