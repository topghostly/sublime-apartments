import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { Suspense } from "react";
import { ApartmentSearch, ApartmentSearchFallback } from "@/components/apartments/apartment-search";
import { AmenityList } from "@/components/apartments/amenity-list";
import { getListedApartments } from "@/lib/data/apartments";

export const metadata: Metadata = {
  title: "Apartments",
  description:
    "A single room, mini flats and two-bedroom apartments in Oba Ile, Akure. Pick your dates, see what is free and book direct.",
};

export default async function ApartmentsPage() {
  const apartments = await getListedApartments();
  // Only what every listed apartment really has, so the heading stays true.
  const included = (apartments[0]?.amenities ?? [])
    .filter(({ label }) => apartments.every((a) => a.amenities.some((x) => x.label === label)))
    .slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow="Apartments"
        title="Where you can stay"
        description="Every shortlet is furnished, serviced and looked after by us directly. Pick your dates to see what is free."
      />
      <Container className="pb-28 md:pb-40">
        <Suspense fallback={<ApartmentSearchFallback apartments={apartments} />}>
          <ApartmentSearch apartments={apartments} />
        </Suspense>

        {included.length > 0 && (
          <section className="grid gap-10 pt-28 md:pt-40 lg:grid-cols-12 lg:gap-8">
            <h2 className="max-w-[14ch] text-h2 lg:col-span-5">Included in every stay</h2>
            <div className="lg:col-span-6 lg:col-start-7">
              <AmenityList amenities={included} />
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
