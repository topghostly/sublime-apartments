import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { BookingBar } from "@/components/booking/booking-bar";
import { ApartmentCard, ComingSoonCard } from "@/components/apartments/apartment-card";
import { AmenityList } from "@/components/apartments/amenity-list";
import { apartments } from "@/content/apartments";

export const metadata: Metadata = {
  title: "Apartments",
  description: "Serviced apartments in Lekki Phase 1, Lagos. Check dates and book direct.",
};

export default function ApartmentsPage() {
  const bookable = apartments.map(({ slug, name, maxGuests, minNights, booked }) => ({
    slug,
    name,
    maxGuests,
    minNights,
    booked,
  }));
  const included = apartments[0].amenities.slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow="Apartments"
        title="Where you can stay"
        description="Every apartment is furnished, serviced and looked after by us directly. Pick your dates to see what is free."
      />
      <Container className="pb-28 md:pb-40">
        <BookingBar apartments={bookable} className="shadow-[0_0_0_1px_var(--color-line)]" />
        <div className="mt-16 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-3">
          {apartments.map((a, i) => (
            <div key={a.slug} className="md:col-span-8">
              <ApartmentCard apartment={a} size="lg" priority={i === 0} />
            </div>
          ))}
          <div className="md:col-span-4">
            <ComingSoonCard />
          </div>
        </div>

        <section className="grid gap-10 pt-28 md:pt-40 lg:grid-cols-12 lg:gap-8">
          <h2 className="max-w-[14ch] text-h2 lg:col-span-5">Included in every stay</h2>
          <div className="lg:col-span-6 lg:col-start-7">
            <AmenityList amenities={included} />
          </div>
        </section>
      </Container>
    </>
  );
}
