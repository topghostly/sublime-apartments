import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHead, Panel, StatusPill, Empty } from "@/components/admin/ui";
import { needsFlat, placeName, guestName, sourceLabel } from "@/components/admin/booking-bits";
import { listBookings } from "@/lib/data/admin";
import { requirePermission } from "@/lib/auth/session";
import { displayStatus, owed, stayLabel } from "@/lib/admin/bookings";
import { lagosToday } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { naira } from "@/lib/format";
import { nightsBetween } from "@/lib/booking";
import type { AdminBooking } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Bookings" };

const views = ["upcoming", "past", "cancelled", "all"] as const;
type View = (typeof views)[number];
const viewLabel: Record<View, string> = {
  upcoming: "Upcoming",
  past: "Past",
  cancelled: "Cancelled",
  all: "All",
};

export default async function Bookings({ searchParams }: PageProps<"/admin/bookings">) {
  await requirePermission("bookings");
  const [now, bookings] = await Promise.all([requestTime(), listBookings()]);
  const today = lagosToday(now);
  const asked = (await searchParams).view;
  const view: View = views.includes(asked as View) ? (asked as View) : "upcoming";

  const pick: Record<View, (b: AdminBooking) => boolean> = {
    upcoming: (b) => b.status !== "cancelled" && b.checkOut > today,
    past: (b) => b.status !== "cancelled" && b.checkOut <= today,
    cancelled: (b) => b.status === "cancelled",
    all: () => true,
  };
  const list = bookings
    .filter(pick[view])
    .sort((a, b) =>
      view === "upcoming" ? a.checkIn.localeCompare(b.checkIn) : b.checkIn.localeCompare(a.checkIn),
    );

  return (
    <>
      <PageHead
        title="Bookings"
        description="Stays booked on the website, on WhatsApp, by phone and on Airbnb, in one list."
        actions={
          <Button href="/admin/bookings/new" icon={Plus} size="sm">
            New booking
          </Button>
        }
      />

      <nav aria-label="Filter bookings" className="mb-5 flex gap-1 overflow-x-auto">
        {views.map((v) => (
          <Link
            key={v}
            href={v === "upcoming" ? "/admin/bookings" : `/admin/bookings?view=${v}`}
            aria-current={v === view ? "page" : undefined}
            className="h-9 shrink-0 rounded-[2px] px-3.5 text-[0.875rem] leading-9 text-ink/70 hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper"
          >
            {viewLabel[v]}
          </Link>
        ))}
      </nav>

      <Panel flush>
        {list.length === 0 ? (
          <div className="px-5 md:px-6">
            <Empty>No {viewLabel[view].toLowerCase()} bookings.</Empty>
          </div>
        ) : (
          <>
            {/* Table on wide screens */}
            <table className="hidden w-full text-left text-[0.9375rem] md:table">
              <thead>
                <tr className="border-b border-line text-[0.8125rem] text-muted">
                  <th scope="col" className="px-6 py-3 font-normal">
                    Guest
                  </th>
                  <th scope="col" className="px-3 py-3 font-normal">
                    Stay
                  </th>
                  <th scope="col" className="px-3 py-3 font-normal">
                    From
                  </th>
                  <th scope="col" className="px-3 py-3 font-normal">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-right font-normal">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((b) => (
                  <tr key={b.ref} className="relative transition-colors hover:bg-surface">
                    <td className="px-6 py-4">
                      <Link href={`/admin/bookings/${b.ref}`} className="after:absolute after:inset-0">
                        {guestName(b)}
                      </Link>
                      <span className="block text-[0.8125rem] text-muted">
                        {b.ref}, {placeName(b)}
                        {needsFlat(b, today) && <span className="text-warn">, no flat yet</span>}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      {stayLabel(b.checkIn, b.checkOut)}
                      <span className="block text-[0.8125rem] text-muted">
                        {nightsBetween(b.checkIn, b.checkOut)} nights{b.guests ? `, ${b.guests} guests` : ""}
                      </span>
                    </td>
                    <td className="px-3 py-4">{sourceLabel[b.source]}</td>
                    <td className="px-3 py-4">
                      <StatusPill status={displayStatus(b, today)} />
                    </td>
                    <td className="px-6 py-4 text-right tabular-nums">
                      {b.total ? naira(b.total) : <span className="text-muted">On Airbnb</span>}
                      {owed(b) > 0 && (
                        <span className="block text-[0.8125rem] text-warn">{naira(owed(b))} to pay</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Cards on phones */}
            <ul className="divide-y divide-line md:hidden">
              {list.map((b) => (
                <li key={b.ref}>
                  <Link href={`/admin/bookings/${b.ref}`} className="block px-5 py-4 active:bg-surface">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate">{guestName(b)}</span>
                      <span className="shrink-0 text-[0.9375rem] tabular-nums">
                        {b.total ? naira(b.total) : ""}
                      </span>
                    </span>
                    <span className="mt-1 block text-[0.875rem] text-muted">
                      {stayLabel(b.checkIn, b.checkOut)}, {sourceLabel[b.source]}
                    </span>
                    <span className="mt-2 flex items-center justify-between gap-3">
                      <StatusPill status={displayStatus(b, today)} />
                      {owed(b) > 0 && (
                        <span className="text-[0.8125rem] text-warn">{naira(owed(b))} to pay</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
    </>
  );
}
