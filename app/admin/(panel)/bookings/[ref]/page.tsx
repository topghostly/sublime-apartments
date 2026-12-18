import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle, Phone, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Details, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { QuickAction } from "@/components/admin/quick-action";
import { apartmentName, digits, guestName, sourceLabel } from "@/components/admin/booking-bits";
import { demoBookings } from "@/lib/admin/demo";
import { displayStatus, owed, stayLabel } from "@/lib/admin/bookings";
import { lagosDateTime, lagosToday } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { getApartment } from "@/content/apartments";
import { formatDate, naira, plural } from "@/lib/format";
import { nightsBetween, quote } from "@/lib/booking";

export async function generateMetadata({ params }: PageProps<"/admin/bookings/[ref]">): Promise<Metadata> {
  return { title: `Booking ${(await params).ref}` };
}

export default async function BookingPage({ params }: PageProps<"/admin/bookings/[ref]">) {
  const { ref } = await params;
  const b = demoBookings.find((x) => x.ref === ref);
  if (!b) notFound();
  const today = lagosToday(await requestTime());
  const a = getApartment(b.apartment);
  const nights = nightsBetween(b.checkIn, b.checkOut);
  const q = a ? quote(a, b.checkIn, b.checkOut) : null;
  const status = displayStatus(b, today);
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

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title="Stay" action={<StatusPill status={status} />}>
            <Details
              rows={[
                { label: "Apartment", value: apartmentName(b.apartment) },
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

          <Panel title="Payment">
            {b.source === "airbnb" ? (
              <p className="text-[0.9375rem] leading-[1.6] text-muted">
                Paid through Airbnb. The guest&apos;s details and payout are in the Airbnb app; the site only
                sees that these nights are booked.
              </p>
            ) : (
              <Details
                rows={[
                  ...(q
                    ? [
                        {
                          label: `${naira(q.nightly)} × ${plural(q.nights, "night")}`,
                          value: naira(q.subtotal),
                        },
                        { label: "Cleaning", value: naira(q.cleaningFee) },
                      ]
                    : []),
                  { label: "Total", value: <span className="font-medium">{naira(b.total ?? 0)}</span> },
                  { label: "Paid", value: naira(b.paid ?? 0) },
                  {
                    label: "Balance",
                    value:
                      owed(b) > 0 ? (
                        <span className="text-warn">{naira(owed(b))}</span>
                      ) : (
                        <span className="text-ok">Paid in full</span>
                      ),
                  },
                  ...(b.paymentRef ? [{ label: "Paystack reference", value: b.paymentRef }] : []),
                  ...(a
                    ? [
                        {
                          label: "Caution deposit",
                          value: `${naira(a.cautionFee)}, returned within 48 hours of check-out`,
                        },
                      ]
                    : []),
                ]}
              />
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
          {b.note && (
            <Panel title="Note">
              <p className="text-[0.9375rem] leading-[1.6]">{b.note}</p>
            </Panel>
          )}
          {b.status !== "cancelled" && b.source !== "airbnb" && b.checkOut > today && (
            <Panel title="Change this booking">
              <div className="flex flex-wrap gap-3">
                {b.status === "awaiting-payment" && (
                  <QuickAction label="Mark as paid" done={`${b.ref} would be marked as paid in full.`} />
                )}
                <QuickAction
                  label="Cancel booking"
                  icon={<XCircle />}
                  tone="danger"
                  confirm={`Cancel ${guestName(b)}'s stay on ${stayLabel(b.checkIn, b.checkOut)}? The nights open up on the website.`}
                  done={`${b.ref} would be cancelled and the nights opened up.`}
                />
              </div>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
