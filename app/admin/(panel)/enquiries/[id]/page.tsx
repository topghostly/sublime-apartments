import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, Check, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Details, PageHead, Panel, StatusPill } from "@/components/admin/ui";
import { QuickAction } from "@/components/admin/quick-action";
import { digits } from "@/components/admin/booking-bits";
import { demoBookings, demoEnquiries } from "@/lib/admin/demo";
import { clashingBooking } from "@/lib/admin/schemas";
import { stayLabel } from "@/lib/admin/bookings";
import { lagosDateTime } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";
import { nightsBetween } from "@/lib/booking";

export async function generateMetadata({ params }: PageProps<"/admin/enquiries/[id]">): Promise<Metadata> {
  const { id } = await params;
  const e = demoEnquiries.find((x) => x.id === id);
  return { title: e ? `Enquiry from ${e.name}` : "Enquiry" };
}

const label = { new: "New", replied: "Replied", closed: "Closed" } as const;

export default async function EnquiryPage({ params }: PageProps<"/admin/enquiries/[id]">) {
  const { id } = await params;
  const e = demoEnquiries.find((x) => x.id === id);
  if (!e) notFound();
  await requestTime();

  const first = e.name.split(" ")[0];
  const dates = e.checkIn && e.checkOut ? stayLabel(e.checkIn, e.checkOut) : null;
  const clash =
    e.checkIn && e.checkOut
      ? clashingBooking({ apartment: "the-residence", from: e.checkIn, to: e.checkOut }, demoBookings)
      : undefined;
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
                        value: clash ? (
                          <span className="text-bad">No, overlaps {clash.ref}</span>
                        ) : (
                          <span className="text-ok">Yes, those nights are free</span>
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
                  <QuickAction label="Mark as replied" icon={<Check />} done="Marked as replied." />
                )}
                <QuickAction label="Close" done="Closed. It moves out of the new list." />
              </div>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
