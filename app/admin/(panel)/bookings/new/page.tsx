import type { Metadata } from "next";
import { PageHead, Empty, Panel } from "@/components/admin/ui";
import { NewBookingForm, type BookingPrefill } from "@/components/admin/new-booking-form";
import { getAllApartments } from "@/lib/data/apartments";
import { listBlocks, listBookings } from "@/lib/data/admin";
import { flatsTaken } from "@/lib/admin/bookings";
import { requirePermission } from "@/lib/auth/session";
import { lagosToday } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";

export const metadata: Metadata = { title: "New booking" };

const PREFILL = ["apartment", "checkIn", "checkOut", "guests", "name", "phone", "email"] as const;

/** For bookings agreed on WhatsApp or by phone. Links from enquiries fill in the guest. */
export default async function NewBooking({ searchParams }: PageProps<"/admin/bookings/new">) {
  await requirePermission("bookings");
  const [now, apartments, bookings, blocks, sp] = await Promise.all([
    requestTime(),
    getAllApartments(),
    listBookings(),
    listBlocks(),
    searchParams,
  ]);
  const prefill: BookingPrefill = Object.fromEntries(
    PREFILL.flatMap((k) => (typeof sp[k] === "string" ? [[k, sp[k]]] : [])),
  );

  return (
    <>
      <PageHead
        back={{ href: "/admin/bookings", label: "Bookings" }}
        title="New booking"
        description="For a stay agreed on WhatsApp or by phone. It takes one flat for those nights as soon as you save."
      />
      {apartments.length === 0 ? (
        <Panel>
          <Empty>Add an apartment first.</Empty>
        </Panel>
      ) : (
        <NewBookingForm
          apartments={apartments.map((a) => ({
            slug: a.slug,
            name: a.name,
            pricePerNight: a.pricePerNight,
            cleaningFee: a.cleaningFee,
            minNights: a.minNights,
            maxGuests: a.maxGuests,
            flats: flatsTaken(
              a,
              bookings,
              blocks.filter((b) => b.apartment === a.slug),
            ).flats,
            booked: a.booked,
          }))}
          today={lagosToday(now)}
          prefill={prefill}
        />
      )}
    </>
  );
}
