import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, CalendarPlus, Check, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Details, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { QuickAction } from "@/components/admin/quick-action";
import { digits } from "@/components/admin/booking-bits";
import { getEnquiry, listBlocks, listBookings } from "@/lib/data/admin";
import { getAllApartments } from "@/lib/data/apartments";
import { requirePermission } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { leastFree } from "@/lib/availability";
import { stayLabel } from "@/lib/admin/bookings";
import { lagosDateTime } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { nightsBetween } from "@/lib/booking";

export async function generateMetadata({ params }: PageProps<"/admin/enquiries/[id]">): Promise<Metadata> {
  await params;
  return { title: "Enquiry" };
}

const label = { new: "New", replied: "Replied", closed: "Closed" } as const;

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  const user = await requirePermission("enquiries");
  const { id } = await params;
  const [, e] = await Promise.all([requestTime(), getEnquiry(id)]);
  if (!e) notFound();

  const first = e.name.split(" ")[0];
  const dates = e.checkIn && e.checkOut ? stayLabel(e.checkIn, e.checkOut) : null;
  // For each listed apartment: how many flats are free on every night asked for.
  let open: { slug: string; name: string; units: number; free: number; maxGuests: number }[] = [];
  let freeApartment: string | undefined;
  if (e.checkIn && e.checkOut) {
    const { checkIn, checkOut } = e;
    const [apartments, bookings, blocks] = await Promise.all([
      getAllApartments(),
      listBookings(),
      listBlocks(),
    ]);
    open = apartments
      .filter((a) => a.listed)
      .map((a) => {
        const taken = [
          ...bookings
            .filter((b) => b.apartment === a.slug && b.status !== "cancelled" && !b.holdExpired)
            .map((b) => ({ from: b.checkIn, to: b.checkOut })),
          ...blocks.filter((b) => b.apartment === a.slug),
        ];
        const { free } = leastFree(taken, a.units, checkIn, checkOut);
        return { slug: a.slug, name: a.name, units: a.units, free, maxGuests: a.maxGuests };
      })
      .filter((a) => a.free > 0);
    // Prefer one that sleeps everyone, for the "Make a booking" link.
    freeApartment = (open.find((a) => a.maxGuests >= (e.guests ?? 1)) ?? open[0])?.slug;
  }
  // Turn the enquiry into a booking with the guest's details filled in.
  const bookingLink =
    "/admin/bookings/new?" +
    new URLSearchParams(
      Object.entries({
        name: e.name,
        phone: e.phone,
        email: e.email,
        checkIn: e.checkIn,
        checkOut: e.checkOut,
        guests: e.guests?.toString(),
        apartment: freeApartment,
      }).filter((kv): kv is [string, string] => !!kv[1]),
    ).toString();
  const reply = `Hi ${first}, thanks for your message to Sublime Apartments${dates ? ` about ${dates}` : ""}. `;

  return (
    <>
      <PageHead
        back={{ href: "/admin/enquiries", label: "Enquiries" }}
        title={e.name}
        description={`Sent ${lagosDateTime(e.receivedAt)} from the contact form`}
        actions={
          <>
            <Button
              href={`https://wa.me/${digits(e.phone)}?text=${encodeURIComponent(reply)}`}
              icon={MessageCircle}
              size="sm"
            >
              Reply on WhatsApp
            </Button>
            <Button href={`tel:+${digits(e.phone)}`} variant="outline" icon={Phone} size="sm">
              Call
            </Button>
            {can(user, "bookings") && (
              <Button href={bookingLink} variant="outline" icon={CalendarPlus} size="sm">
                Make a booking
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Message" className="lg:col-span-2" action={<StatusPill status={label[e.status]} />}>
          <p className="max-w-[65ch] text-[1.0625rem] leading-[1.7] whitespace-pre-line">{e.message}</p>
        </Panel>
        <div className="space-y-6">
          <Panel title="Details">
            <Details
              rows={[
                { label: "Phone", value: e.phone },
                ...(e.email ? [{ label: "Email", value: e.email }] : []),
                ...(dates && e.checkIn && e.checkOut
                  ? [
                      { label: "Dates", value: `${dates}, ${nightsBetween(e.checkIn, e.checkOut)} nights` },
                      {
                        label: "Available",
                        value: open.length ? (
                          <span className="text-ok">
                            Yes:{" "}
                            {open
                              .map((a) => (a.units > 1 ? `${a.name} (${a.free} of ${a.units} free)` : a.name))
                              .join(", ")}
                          </span>
                        ) : (
                          <span className="text-bad">
                            No, every flat is taken on at least one of those nights
                          </span>
                        ),
                      },
                    ]
                  : []),
                ...(e.guests ? [{ label: "Guests", value: e.guests }] : []),
              ]}
            />
            {e.checkIn && (
              <div className="mt-5">
                <Button
                  href={`/admin/calendar?month=${e.checkIn.slice(0, 7)}`}
                  variant="outline"
                  size="sm"
                  icon={CalendarDays}
                >
                  Open the calendar
                </Button>
              </div>
            )}
          </Panel>
          {e.status !== "closed" && (
            <Panel title="Update">
              <div className="flex flex-wrap gap-3">
                {e.status === "new" && (
                  <QuickAction
                    action="enquiry.replied"
                    target={e.id}
                    label="Mark as replied"
                    icon={<Check />}
                  />
                )}
                <QuickAction action="enquiry.closed" target={e.id} label="Close" />
              </div>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
