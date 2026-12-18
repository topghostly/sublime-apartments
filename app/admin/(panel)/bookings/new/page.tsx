import type { Metadata } from "next";
import { PageHead, Empty, Panel } from "@/components/admin/ui";
import { NewBookingForm, type BookingPrefill } from "@/components/admin/new-booking-form";
import { getAllApartments } from "@/lib/data/apartments";
import { requirePermission } from "@/lib/auth/session";
import { lagosToday } from "@/lib/admin/time";
import { requestTime } from "@/lib/admin/now";

export const metadata: Metadata = { title: "New booking" };

const PREFILL = ["apartment", "checkIn", "checkOut", "guests", "name", "phone", "email"] as const;

/** For bookings agreed on WhatsApp or by phone. Links from enquiries fill in the guest. */
export default async function NewBooking({ searchParams }: PageProps<"/admin/bookings/new">) {
  await requirePermission("bookings");
  const [now, apartments, sp] = await Promise.all([requestTime(), getAllApartments(), searchParams]);
  const prefill: BookingPrefill = Object.fromEntries(
    PREFILL.flatMap((k) => (typeof sp[k] === "string" ? [[k, sp[k]]] : [])),
  );

  return (
    <>
      <PageHead
        back={{ href: "/admin/bookings", label: "Bookings" }}
        title="New booking"
        description="For a stay agreed on WhatsApp or by phone. The nights come off the website as soon as you save."
      />
      {apartments.length === 0 ? (
        <Panel>
          <Empty>Add an apartment first.</Empty>
        </Panel>
      ) : (
        <NewBookingForm
          apartments={apartments.map(
            ({ slug, name, pricePerNight, cleaningFee, minNights, maxGuests, booked }) => ({
              slug,
              name,
              pricePerNight,
              cleaningFee,
              minNights,
              maxGuests,
              booked,
            }),
          )}
          today={lagosToday(now)}
          prefill={prefill}
        />
      )}
    </>
  );
}
