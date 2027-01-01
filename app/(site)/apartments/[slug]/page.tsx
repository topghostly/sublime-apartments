import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Clock, IdCard, MapPin } from "lucide-react";
import { Container } from "@/components/ui/container";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { ApartmentFacts } from "@/components/apartments/apartment-facts";
import { AmenityList } from "@/components/apartments/amenity-list";
import { BookingCard, BookingCardFallback } from "@/components/apartments/booking-card";
import { AvailabilityCalendar, AvailabilityFallback } from "@/components/apartments/availability-calendar";
import { getListedApartment, getListedApartments } from "@/lib/data/apartments";
import { Looks } from "@/components/home/sections";
import { TWO_BEDROOM } from "@/content/apartments";
import { RoomTour } from "@/components/video/room-tour";
import { tours } from "@/content/videos";
import { naira } from "@/lib/format";
import { ogImage } from "@/lib/og";

export async function generateStaticParams() {
  const apartments = await getListedApartments();
  return apartments.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/apartments/[slug]">): Promise<Metadata> {
  const a = await getListedApartment((await params).slug);
  if (!a) return {};
  return {
    title: `${a.name}, ${a.area}`,
    description: a.summary,
    openGraph: a.images[0] ? { images: [{ url: ogImage(a.images[0].src) }] } : undefined,
  };
}

export default async function ApartmentPage({ params }: PageProps<"/apartments/[slug]">) {
  const a = await getListedApartment((await params).slug);
  if (!a) notFound();
  const tour = tours[a.slug];

  return (
    <article className="pt-28 md:pt-32">
      <Container>
        <nav aria-label="Breadcrumb" className="text-[0.875rem] text-muted">
          <Link href="/apartments" className="hover:text-ink">
            Apartments
          </Link>
          <span aria-hidden="true" className="px-2">
            /
          </span>
          <span aria-current="page" className="text-ink">
            {a.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <h1 className="text-h1">{a.name}</h1>
            <p className="mt-4 flex items-center gap-2 text-[0.9375rem] text-muted">
              <MapPin aria-hidden="true" strokeWidth={1.5} className="size-4" />
              {a.area}, {a.city}
            </p>
          </div>
          <ApartmentFacts apartment={a} className="lg:col-span-5 lg:justify-end" />
        </div>

        <div className="mt-10 md:mt-12">
          <GalleryGrid images={a.images} />
        </div>

        <div className="mt-16 grid gap-16 md:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-20 lg:col-span-7">
            <section>
              <p className="max-w-[30ch] text-h3">{a.tagline}</p>
              <div className="mt-8 max-w-[62ch] space-y-5 text-[1.0625rem] leading-[1.65] text-ink/85">
                {a.description.map((p) => (
                  <p key={p.slice(0, 24)}>{p}</p>
                ))}
              </div>
            </section>

            {tour && (
              <section aria-labelledby="tour">
                <h2 id="tour" className="text-h2">
                  Look around
                </h2>
                <p className="mt-4 mb-8 max-w-[52ch] text-[0.9375rem] leading-[1.6] text-muted">
                  Tap a room to see it in the video.
                  {a.units > 1 && " The colours are different in each flat."}
                </p>
                <RoomTour tour={tour} name={a.name} />
              </section>
            )}

            <section aria-labelledby="amenities">
              <h2 id="amenities" className="text-h2">
                What is inside
              </h2>
              <div className="mt-8">
                <AmenityList amenities={a.amenities} />
              </div>
            </section>

            <section id="availability" aria-labelledby="availability-title" className="scroll-mt-28">
              <h2 id="availability-title" className="text-h2">
                Free dates
              </h2>
              <p className="mt-4 max-w-[52ch] text-[0.9375rem] text-muted">
                Days with a line through them are already booked. Tap the day you will come, then tap the day
                you will leave.
              </p>
              <div className="mt-8 max-w-[680px]">
                <Suspense fallback={<AvailabilityFallback />}>
                  <AvailabilityCalendar apartment={a} />
                </Suspense>
              </div>
            </section>

            <section aria-labelledby="rules" className="grid gap-10 md:grid-cols-2 md:gap-8">
              <div>
                <h2 id="rules" className="text-h3">
                  House rules
                </h2>
                <ul className="mt-5 space-y-3 text-[0.9375rem] leading-[1.55] text-ink/85">
                  {a.houseRules.map((r) => (
                    <li key={r} className="border-t border-line pt-3">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="text-h3">Coming and leaving</h2>
                <ul className="mt-5 space-y-3 text-[0.9375rem]">
                  <li className="flex items-center gap-3 border-t border-line pt-3">
                    <Clock aria-hidden="true" strokeWidth={1.5} className="size-4 text-muted" />
                    Come in {a.checkIn.toLowerCase()}
                  </li>
                  <li className="flex items-center gap-3 border-t border-line pt-3">
                    <Clock aria-hidden="true" strokeWidth={1.5} className="size-4 text-muted" />
                    Leave {a.checkOut.toLowerCase()}
                  </li>
                  <li className="flex items-start gap-3 border-t border-line pt-3">
                    <IdCard
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="mt-1 size-4 shrink-0 text-muted"
                    />
                    Bring a valid ID. We need to see it to confirm your booking.
                  </li>
                </ul>
              </div>
            </section>
          </div>

          <aside className="order-first lg:order-none lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9">
            <div className="lg:sticky lg:top-28">
              <Suspense fallback={<BookingCardFallback />}>
                <BookingCard apartment={a} />
              </Suspense>
            </div>
          </aside>
        </div>
      </Container>

      {a.slug === TWO_BEDROOM && <Looks className="pt-28 md:pt-40 lg:pb-40" />}

      {/* Phone: keep the price and a way to book in reach. */}
      <div className="sticky bottom-0 z-30 mt-20 border-t border-line bg-paper/95 backdrop-blur lg:hidden">
        <Container className="flex items-center justify-between gap-4 py-3">
          <p>
            <span className="font-medium">{naira(a.pricePerNight)}</span>
            <span className="text-[0.875rem] text-muted"> a night</span>
          </p>
          <a
            href="#book"
            className="inline-flex h-11 items-center rounded-[2px] bg-ink px-5 text-[0.9375rem] font-medium text-paper"
          >
            Choose dates
          </a>
        </Container>
      </div>
    </article>
  );
}
