import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHead, Panel, StatusPill, Empty } from "@/components/admin/ui";
import { apartmentName, guestName } from "@/components/admin/booking-bits";
import { demoBookings, demoEnquiries } from "@/lib/admin/demo";
import {
  addDays,
  arrivals,
  displayStatus,
  inHouse,
  occupancy,
  stayLabel,
  totalOwed,
} from "@/lib/admin/bookings";
import { lagosDateTime, lagosGreeting, lagosToday } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { formatDate, naira, plural } from "@/lib/format";
import { nightsBetween } from "@/lib/booking";

export const metadata: Metadata = { title: "Overview" };

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default async function Overview() {
  const now = await requestTime();
  const today = lagosToday(now);
  const tonight = inHouse(demoBookings, today)[0];
  const soon = arrivals(demoBookings, addDays(today, 1), 7);
  const month = today.slice(0, 7);
  const occ = occupancy(demoBookings, "the-residence", month);
  const owedTotal = totalOwed(demoBookings);
  const awaiting = demoBookings.filter((b) => b.status === "awaiting-payment");
  const fresh = demoEnquiries.filter((e) => e.status === "new");

  // Check-ins and check-outs over the next 30 days, in date order.
  const until = addDays(today, 30);
  const events = demoBookings
    .filter((b) => b.status !== "cancelled")
    .flatMap((b) => [
      ...(b.checkIn >= today && b.checkIn < until ? [{ day: b.checkIn, kind: "Arrives" as const, b }] : []),
      ...(b.checkOut >= today && b.checkOut < until ? [{ day: b.checkOut, kind: "Leaves" as const, b }] : []),
    ])
    .sort((x, y) => x.day.localeCompare(y.day))
    .slice(0, 6);

  const tiles = [
    {
      label: "Tonight",
      value: tonight ? guestName(tonight) : "Empty",
      note: tonight ? `Leaves ${formatDate(tonight.checkOut)}` : "No one is staying tonight",
      href: tonight ? `/admin/bookings/${tonight.ref}` : undefined,
    },
    {
      label: "Arriving in the next 7 days",
      value: String(soon.length),
      note: soon[0] ? `Next: ${guestName(soon[0])}, ${formatDate(soon[0].checkIn)}` : "No arrivals this week",
    },
    {
      label: `${MONTHS[Number(month.slice(5)) - 1]} occupancy`,
      value: `${occ.percent}%`,
      note: `${occ.nights} of ${occ.nightsInMonth} nights booked`,
    },
    {
      label: "Owed to you",
      value: naira(owedTotal),
      note: awaiting.length ? `${plural(awaiting.length, "booking")} awaiting payment` : "Everything is paid",
      href: awaiting[0] ? `/admin/bookings/${awaiting[0].ref}` : undefined,
    },
  ];

  return (
    <>
      <PageHead title={lagosGreeting(now)} description={`${formatDate(today, { year: true })} in Lagos.`} />

      <div className="grid gap-px overflow-hidden bg-line shadow-[inset_0_0_0_1px_var(--color-line)] sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => {
          const body = (
            <>
              <p className="text-[0.875rem] text-muted">{t.label}</p>
              <p className="mt-3 truncate text-[1.625rem] leading-tight tracking-[-0.02em]">{t.value}</p>
              <p className="mt-1.5 text-[0.875rem] text-muted">{t.note}</p>
            </>
          );
          return t.href ? (
            <Link
              key={t.label}
              href={t.href}
              className="bg-paper p-5 transition-colors hover:bg-[#fafaf9] md:p-6"
            >
              {body}
            </Link>
          ) : (
            <div key={t.label} className="bg-paper p-5 md:p-6">
              {body}
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel
          title="Coming up"
          className="lg:col-span-2"
          flush
          action={
            <Link
              href="/admin/bookings"
              className="text-[0.875rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              All bookings
            </Link>
          }
        >
          {events.length === 0 ? (
            <div className="px-5 md:px-6">
              <Empty>Nothing in the next 30 days.</Empty>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {events.map(({ day, kind, b }) => (
                <li key={`${b.ref}-${kind}`}>
                  <Link
                    href={`/admin/bookings/${b.ref}`}
                    className="grid grid-cols-[3.25rem_1fr] items-center gap-4 px-5 py-4 transition-colors hover:bg-surface sm:grid-cols-[3.25rem_1fr_auto] md:px-6"
                  >
                    <span className="text-center leading-none">
                      <span className="block text-[1.375rem] tracking-[-0.02em]">{Number(day.slice(8))}</span>
                      <span className="mt-1 block text-[0.75rem] text-muted">
                        {formatDate(day).slice(0, 3)}
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[0.9375rem]">
                        <span className="text-muted">{kind}</span> {guestName(b)}
                      </span>
                      <span className="block truncate text-[0.8125rem] text-muted">
                        {apartmentName(b.apartment)}, {stayLabel(b.checkIn, b.checkOut)},{" "}
                        {plural(nightsBetween(b.checkIn, b.checkOut), "night")}
                      </span>
                      <span className="mt-1.5 block sm:hidden">
                        <StatusPill status={displayStatus(b, today)} />
                      </span>
                    </span>
                    <span className="hidden sm:block">
                      <StatusPill status={displayStatus(b, today)} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="New enquiries"
          flush
          action={
            <Link
              href="/admin/enquiries"
              className="text-[0.875rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              All
            </Link>
          }
        >
          {fresh.length === 0 ? (
            <div className="px-5 md:px-6">
              <Empty>No new enquiries.</Empty>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {fresh.map((e) => (
                <li key={e.id}>
                  <Link
                    href={`/admin/enquiries/${e.id}`}
                    className="group block px-5 py-4 transition-colors hover:bg-surface md:px-6"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-[0.9375rem]">{e.name}</span>
                      <span className="shrink-0 text-[0.8125rem] text-muted">
                        {lagosDateTime(e.receivedAt)}
                      </span>
                    </span>
                    <span className="mt-1 line-clamp-2 text-[0.875rem] leading-[1.5] text-muted">
                      {e.message}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[0.8125rem]">
                      Reply
                      <ArrowRight
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
