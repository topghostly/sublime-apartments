import type { Metadata } from "next";
import Link from "next/link";
import { Unlock } from "lucide-react";
import { AdminCalendar } from "@/components/admin/admin-calendar";
import { Empty, PageHead, Panel } from "@/components/admin/ui";
import { QuickAction } from "@/components/admin/quick-action";
import { listBlocks, listBookings } from "@/lib/data/admin";
import { getAllApartments } from "@/lib/data/apartments";
import { requirePermission } from "@/lib/auth/session";
import { flatsTaken, stayLabel } from "@/lib/admin/bookings";
import { lagosToday } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: PageProps<"/admin/calendar">) {
  await requirePermission("bookings");
  const [now, apartments, bookings, sp] = await Promise.all([
    requestTime(),
    getAllApartments(),
    listBookings(),
    searchParams,
  ]);
  const today = lagosToday(now);
  const month = typeof sp.month === "string" && /^\d{4}-\d{2}$/.test(sp.month) ? sp.month : today.slice(0, 7);
  const apartment = apartments.find((a) => a.slug === sp.apartment) ?? apartments[0];
  if (!apartment) {
    return (
      <>
        <PageHead title="Calendar" />
        <Panel>
          <Empty>Add an apartment first. Its calendar appears here.</Empty>
        </Panel>
      </>
    );
  }

  // Expired holds are left out: their nights are open again.
  const live = bookings.filter(
    (b) => b.apartment === apartment.slug && b.status !== "cancelled" && !b.holdExpired,
  );
  const range = (b: { checkIn: string; checkOut: string }) => ({ from: b.checkIn, to: b.checkOut });
  const blocks = await listBlocks(apartment.slug);
  const { flats, unplaced } = flatsTaken(apartment, bookings, blocks);
  const several = flats.length > 1;

  return (
    <>
      <PageHead
        title="Calendar"
        description={
          several
            ? `${apartment.name}, ${flats.length} flats. Pick nights to block some or all of them; the website shows a night as booked once every flat is taken.`
            : `${apartment.name}. Pick free nights to block them; the website shows them as booked.`
        }
      />
      {apartments.length > 1 && (
        <nav aria-label="Choose an apartment" className="mb-5 flex gap-1 overflow-x-auto">
          {apartments.map((a) => (
            <Link
              key={a.slug}
              href={`/admin/calendar?apartment=${a.slug}&month=${month}`}
              aria-current={a.slug === apartment.slug ? "page" : undefined}
              className="h-9 shrink-0 rounded-[2px] px-3.5 text-[0.875rem] leading-9 text-ink/70 hover:text-ink aria-[current=page]:bg-ink aria-[current=page]:text-paper"
            >
              {a.name}
            </Link>
          ))}
        </nav>
      )}
      <AdminCalendar
        key={apartment.slug}
        apartment={apartment.slug}
        today={today}
        startMonth={month}
        flats={flats}
        site={live.filter((b) => b.source !== "airbnb").map(range)}
        airbnb={live.filter((b) => b.source === "airbnb").map(range)}
        blocked={blocks.map((b) => ({ from: b.from, to: b.to }))}
        unplaced={unplaced.map(range)}
      />
      <Panel title="Blocked dates" className="mt-6" flush>
        {blocks.length === 0 ? (
          <div className="px-5 md:px-6">
            <Empty>No blocked dates.</Empty>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {blocks.map((b) => (
              <li key={b.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 md:px-6">
                <div>
                  <p className="text-[0.9375rem]">
                    {several && `${b.unitName}, `}
                    {stayLabel(b.from, b.to)}, {b.reason.toLowerCase()}
                  </p>
                  {b.note && <p className="mt-1 text-[0.875rem] text-muted">{b.note}</p>}
                </div>
                <QuickAction action="block.remove" target={b.id} label="Unblock" icon={<Unlock />} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
