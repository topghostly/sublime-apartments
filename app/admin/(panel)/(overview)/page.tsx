import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHead, Panel, StatusPill, Empty } from "@/components/admin/ui";
import { guestName, needsFlat, placeName } from "@/components/admin/booking-bits";
import { listBookings, listEnquiries } from "@/lib/data/admin";
import { getAllApartments } from "@/lib/data/apartments";
import { requireUser } from "@/lib/auth/session";
import { can, PERMISSIONS } from "@/lib/auth/permissions";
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
  const user = await requireUser();
  const seeBookings = can(user, "bookings");
  const seeMoney = can(user, "money");
  const seeEnquiries = can(user, "enquiries");
  const [now, allBookings, enquiries, apartments] = await Promise.all([
    requestTime(),
    seeBookings || seeMoney ? listBookings() : [],
    seeEnquiries ? listEnquiries() : [],
    seeBookings ? getAllApartments() : [],
  ]);
  const today = lagosToday(now);
  const first = user.name.split(" ")[0];

  if (!seeBookings && !seeEnquiries && !seeMoney) {
    return <Welcome name={first} greeting={lagosGreeting(now)} today={today} user={user} />;
  }

  const bookings = seeBookings ? allBookings : [];
  const staying = inHouse(bookings, today).sort((x, y) => x.checkOut.localeCompare(y.checkOut));
  const tonight = staying[0];
  const soon = arrivals(bookings, addDays(today, 1), 7);
  const month = today.slice(0, 7);
  const listed = apartments.filter((a) => a.listed);
  const units = listed.reduce((sum, a) => sum + a.units, 0);
  const occ = listed.length ? occupancy(bookings, listed, month) : null;
  const owedTotal = totalOwed(allBookings);
  const awaiting = allBookings.filter((b) => b.status === "awaiting-payment");
  const fresh = enquiries.filter((e) => e.status === "new");

  // Check-ins and check-outs over the next 30 days, in date order.
  const until = addDays(today, 30);
  const events = bookings
    .filter((b) => b.status !== "cancelled")
    .flatMap((b) => [
      ...(b.checkIn >= today && b.checkIn < until ? [{ day: b.checkIn, kind: "Arrives" as const, b }] : []),
      ...(b.checkOut >= today && b.checkOut < until ? [{ day: b.checkOut, kind: "Leaves" as const, b }] : []),
    ])
    .sort((x, y) => x.day.localeCompare(y.day))
    .slice(0, 6);

  const tiles = [
    ...(seeBookings
      ? [
          {
            label: "Tonight",
            // One stay: who it is. Several: how many flats are in use, and who leaves first.
            value: !tonight
              ? "Empty"
              : staying.length === 1
                ? guestName(tonight)
                : `${staying.length} of ${units} flats`,
            note: !tonight
              ? "No one is staying tonight"
              : staying.length === 1
                ? `Leaves ${formatDate(tonight.checkOut)}`
                : `First to leave: ${guestName(tonight)}, ${formatDate(tonight.checkOut)}`,
            href: !tonight
              ? undefined
              : staying.length === 1
                ? `/admin/bookings/${tonight.ref}`
                : "/admin/bookings",
          },
          {
            label: "Arriving in the next 7 days",
            value: String(soon.length),
            note: soon[0]
              ? `Next: ${guestName(soon[0])}, ${formatDate(soon[0].checkIn)}`
              : "No arrivals this week",
          },
          ...(occ
            ? [
                {
                  label: `${MONTHS[Number(month.slice(5)) - 1]} occupancy`,
                  value: `${occ.percent}%`,
                  note:
                    units > 1
                      ? `${occ.nights} of ${occ.capacity} nights booked, across ${plural(units, "flat")}`
                      : `${occ.nights} of ${occ.capacity} nights booked`,
                },
              ]
            : []),
        ]
      : []),
    ...(seeMoney
      ? [
          {
            label: "Owed to you",
            value: naira(owedTotal),
            note: awaiting.length
              ? `${plural(awaiting.length, "booking")} awaiting payment`
              : "Everything is paid",
            href: seeBookings && awaiting[0] ? `/admin/bookings/${awaiting[0].ref}` : undefined,
          },
        ]
      : []),
  ] as { label: string; value: string; note: string; href?: string }[];

  return (
    <>
      <PageHead
        title={`${lagosGreeting(now)}, ${first}`}
        description={`${formatDate(today, { year: true })} in Akure.`}
      />

      {tiles.length > 0 && (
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
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {seeBookings && (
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
                        <span className="block text-[1.375rem] tracking-[-0.02em]">
                          {Number(day.slice(8))}
                        </span>
                        <span className="mt-1 block text-[0.75rem] text-muted">
                          {formatDate(day).slice(0, 3)}
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[0.9375rem]">
                          <span className="text-muted">{kind}</span> {guestName(b)}
                        </span>
                        <span className="block truncate text-[0.8125rem] text-muted">
                          {placeName(b)}
                          {kind === "Arrives" && needsFlat(b, today) && (
                            <span className="text-warn">, no flat yet</span>
                          )}
                          , {stayLabel(b.checkIn, b.checkOut)},{" "}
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
        )}

        {seeEnquiries && (
          <Panel
            title="New enquiries"
            className={seeBookings ? "" : "lg:col-span-3"}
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
        )}
      </div>
    </>
  );
}

/** For people whose access is only, say, the blog: what they can open from here. */
function Welcome({
  name,
  greeting,
  today,
  user,
}: {
  name: string;
  greeting: string;
  today: string;
  user: Parameters<typeof can>[0];
}) {
  const links = (
    [
      { need: "apartments", href: "/admin/apartments", label: "Apartments" },
      { need: "blog", href: "/admin/blog", label: "Blog" },
      { need: "team", href: "/admin/team", label: "Team" },
    ] as const
  ).filter((l) => can(user, l.need));
  return (
    <>
      <PageHead
        title={`${greeting}, ${name}`}
        description={`${formatDate(today, { year: true })} in Akure.`}
      />
      <Panel>
        {links.length ? (
          <ul className="divide-y divide-line">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <span>
                    <span className="block text-[1.0625rem]">{l.label}</span>
                    <span className="block text-[0.875rem] text-muted">{PERMISSIONS[l.need].hint}</span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>
            You&apos;re signed in, but the owner hasn&apos;t given you access to anything yet. Ask them to
            tick what you need on the Team page.
          </Empty>
        )}
      </Panel>
    </>
  );
}
