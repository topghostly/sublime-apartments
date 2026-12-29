import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleAlert, CircleCheck, Clock, MessageCircle, Phone, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Details, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { QuickAction } from "@/components/admin/quick-action";
import { apartmentName, digits, guestName, methodLabel, sourceLabel } from "@/components/admin/booking-bits";
import { PaymentForm } from "@/components/admin/payment-form";
import { FlatForm } from "@/components/admin/flat-form";
import { FormMessage } from "@/components/admin/form-kit";
import { getBooking, listBlocks, listBookings, listPayments } from "@/lib/data/admin";
import { getApartmentForAdmin } from "@/lib/data/apartments";
import { requirePermission } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { HOLD_HOURS, displayStatus, flatsTaken, owed, stayLabel } from "@/lib/admin/bookings";
import { lagosDateTime, lagosToday } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { formatDate, naira, plural } from "@/lib/format";
import { nightsBetween } from "@/lib/booking";

export async function generateMetadata({ params }: PageProps<"/admin/bookings/[ref]">): Promise<Metadata> {
  return { title: `Booking ${(await params).ref}` };
}

export default async function BookingPage({ params, searchParams }: PageProps<"/admin/bookings/[ref]">) {
  const user = await requirePermission("bookings");
  const [{ ref }, sp] = await Promise.all([params, searchParams]);
  const [now, b, payments] = await Promise.all([requestTime(), getBooking(ref), listPayments(ref)]);
  if (!b) notFound();
  const today = lagosToday(now);
  const [a, others, blocks] = await Promise.all([
    getApartmentForAdmin(b.apartment),
    listBookings(),
    listBlocks(b.apartment),
  ]);
  // Every flat with what holds it, leaving this booking out so it can move.
  const flats = a
    ? flatsTaken(
        a,
        others.filter((o) => o.ref !== b.ref),
        blocks,
      ).flats
    : [];
  const live = b.status !== "cancelled" && !b.holdExpired;
  const canMove = live && b.checkOut > today && (flats.length > 1 || !b.unitId);
  // Bookings covers taking money for a booking; removing a payment needs Money.
  const canRemovePayments = can(user, "money");
  const nights = nightsBetween(b.checkIn, b.checkOut);
  const status = displayStatus(b, today);
  const balance = owed(b);
  const takesPayments = b.status !== "cancelled" && b.source !== "airbnb" && balance > 0;
  const held = b.status === "awaiting-payment" && b.holdUntil;
  const first = b.guest?.name.split(" ")[0];
  const message = first
    ? `Hi ${first}, this is Sublime Apartments about your stay on ${stayLabel(b.checkIn, b.checkOut)}.`
    : "";

  return (
    <>
      <PageHead
        back={{ href: "/admin/bookings", label: "Bookings" }}
        title={guestName(b)}
        description={
          <>
            {b.ref}, booked {lagosDateTime(b.createdAt)} on {sourceLabel[b.source]}
          </>
        }
        actions={
          b.guest && (
            <>
              <Button
                href={`https://wa.me/${digits(b.guest.phone)}?text=${encodeURIComponent(message)}`}
                icon={MessageCircle}
                size="sm"
              >
                WhatsApp
              </Button>
              <Button href={`tel:+${digits(b.guest.phone)}`} variant="outline" icon={Phone} size="sm">
                Call
              </Button>
            </>
          )
        }
      />

      {sp.created && b.paid === 0 && (
        <FormMessage
          className="mb-6"
          state={{
            status: "saved",
            message:
              b.status === "confirmed"
                ? `Booking ${b.ref} is saved and confirmed.`
                : `Booking ${b.ref} is saved. The dates are held for ${HOLD_HOURS} hours: record the payment below when it arrives.`,
          }}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Stay" action={<StatusPill status={status} />}>
            <Details
              rows={[
                { label: "Apartment", value: apartmentName(b) },
                ...(b.status === "cancelled"
                  ? []
                  : [
                      {
                        label: "Flat",
                        value: b.unitName ?? <span className="text-warn">Not chosen yet</span>,
                      },
                    ]),
                {
                  label: "Check-in",
                  value: `${formatDate(b.checkIn, { year: true })}${a ? `, ${a.checkIn.toLowerCase()}` : ""}`,
                },
                {
                  label: "Check-out",
                  value: `${formatDate(b.checkOut, { year: true })}${a ? `, ${a.checkOut.toLowerCase()}` : ""}`,
                },
                { label: "Nights", value: nights },
                { label: "Guests", value: b.guests ?? "Not shared by Airbnb" },
              ]}
            />
          </Panel>

          {live && !b.unitId && b.checkOut > today && (
            <p className="flex gap-2.5 bg-warn/8 p-4 text-[0.9375rem] leading-[1.5]">
              <CircleAlert aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-[1.125rem] shrink-0" />
              {b.source === "airbnb"
                ? "Airbnb doesn't say which flat this guest gets. Choose one so the team knows where to check them in."
                : "This guest has no flat yet. Choose one so the team knows where to check them in."}
            </p>
          )}

          <Panel title="Payment">
            {b.source === "airbnb" ? (
              <p className="text-[0.9375rem] leading-[1.6] text-muted">
                Paid through Airbnb. The guest&apos;s details and payout are in the Airbnb app; the site only
                sees that these nights are booked.
              </p>
            ) : (
              <div className="space-y-6">
                {held && (
                  <p
                    className={`flex gap-2.5 p-4 text-[0.9375rem] leading-[1.5] ${b.holdExpired ? "bg-bad/8 text-bad" : "bg-warn/8"}`}
                  >
                    <Clock aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-[1.125rem] shrink-0" />
                    {b.holdExpired
                      ? `The hold ran out on ${lagosDateTime(b.holdUntil!)} with nothing paid, so these nights are open on the website again. Extend the hold if the guest is still paying, or cancel.`
                      : `Nothing paid yet. The dates are held until ${lagosDateTime(b.holdUntil!)}, then they open up again.`}
                  </p>
                )}
                <Details
                  rows={[
                    ...(a
                      ? [
                          {
                            label: `${naira(a.pricePerNight)} × ${plural(nights, "night")}, plus ${naira(a.cleaningFee)} cleaning`,
                            value: naira(nights * a.pricePerNight + a.cleaningFee),
                          },
                        ]
                      : []),
                    {
                      label: "Agreed total",
                      value: <span className="font-medium">{naira(b.total ?? 0)}</span>,
                    },
                    { label: "Paid", value: naira(b.paid) },
                    {
                      label: "Balance",
                      value:
                        b.status === "cancelled" ? (
                          <span className="text-muted">Cancelled</span>
                        ) : balance > 0 ? (
                          <span className="text-warn">{naira(balance)}</span>
                        ) : (
                          <span className="text-ok">Paid in full</span>
                        ),
                    },
                    ...(a
                      ? [
                          {
                            label: "Security deposit",
                            value:
                              a.cautionFee > 0
                                ? `${naira(a.cautionFee)}, refundable`
                                : "Not set for this apartment",
                          },
                        ]
                      : []),
                  ]}
                />

                {payments.length > 0 && (
                  <div>
                    <h3 className="text-[0.875rem] text-muted">Payments received</h3>
                    <ul className="mt-2 divide-y divide-line border-y border-line">
                      {payments.map((p) => (
                        <li
                          key={p.id}
                          className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 py-4"
                        >
                          <div className="min-w-0">
                            <p className="font-medium tabular-nums">{naira(p.amount)}</p>
                            <p className="mt-1 text-[0.875rem] text-muted">
                              {methodLabel[p.method]}
                              {p.reference ? `, ref ${p.reference}` : ""}, {lagosDateTime(p.receivedAt)}
                              {p.recordedBy ? `, recorded by ${p.recordedBy}` : ""}
                            </p>
                          </div>
                          {canRemovePayments && b.status !== "cancelled" && (
                            <QuickAction
                              action="payment.remove"
                              target={p.id}
                              label="Remove"
                              icon={<Trash2 />}
                              tone="danger"
                              confirm={`Remove the ${naira(p.amount)} payment? Only do this if it was recorded by mistake.`}
                            />
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {b.status !== "cancelled" && balance === 0 && payments.length > 0 && (
                  <p className="flex items-center gap-2.5 bg-ok/8 p-4 text-[0.9375rem]">
                    <CircleCheck
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="size-[1.125rem] shrink-0 text-ok"
                    />
                    Paid in full. The booking is confirmed.
                  </p>
                )}
                {takesPayments && (
                  <div className="border-t border-line pt-6">
                    <h3 className="mb-4 text-h3">Record a payment</h3>
                    <PaymentForm bookingRef={b.ref} balance={balance} today={today} />
                  </div>
                )}
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          {b.guest && (
            <Panel title="Guest">
              <Details
                rows={[
                  { label: "Name", value: b.guest.name },
                  {
                    label: "Phone",
                    value: (
                      <a
                        href={`tel:+${digits(b.guest.phone)}`}
                        className="underline decoration-1 underline-offset-4"
                      >
                        {b.guest.phone}
                      </a>
                    ),
                  },
                  ...(b.guest.email
                    ? [
                        {
                          label: "Email",
                          value: (
                            <a
                              href={`mailto:${b.guest.email}`}
                              className="underline decoration-1 underline-offset-4"
                            >
                              {b.guest.email}
                            </a>
                          ),
                        },
                      ]
                    : []),
                ]}
              />
            </Panel>
          )}
          {canMove && (
            <Panel title={b.unitId ? "Move to another flat" : "Choose a flat"}>
              <FlatForm
                key={b.unitId ?? "none"}
                bookingRef={b.ref}
                current={b.unitId}
                flats={flats}
                checkIn={b.checkIn}
                checkOut={b.checkOut}
                today={today}
              />
            </Panel>
          )}
          {b.note && (
            <Panel title="Note">
              <p className="text-[0.9375rem] leading-[1.6]">{b.note}</p>
            </Panel>
          )}
          {b.status !== "cancelled" && b.source !== "airbnb" && b.checkOut > today && (
            <Panel title="Change this booking">
              <div className="flex flex-wrap gap-3">
                {held && (
                  <QuickAction
                    action="booking.extend"
                    target={b.ref}
                    label={`Hold ${HOLD_HOURS} more hours`}
                    icon={<Clock />}
                  />
                )}
                <QuickAction
                  action="booking.cancel"
                  target={b.ref}
                  label="Cancel booking"
                  icon={<XCircle />}
                  tone="danger"
                  confirm={`Cancel ${guestName(b)}'s stay on ${stayLabel(b.checkIn, b.checkOut)}? The nights open up on the website.${b.paid > 0 ? ` ${naira(b.paid)} was paid: refund it yourself, the payment stays on record.` : ""}`}
                />
              </div>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
