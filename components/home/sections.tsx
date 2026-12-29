import { FadeImage as Image } from "@/components/ui/fade-image";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { Button } from "@/components/ui/button";
import { ApartmentListings } from "@/components/apartments/apartment-listing";
import { ApartmentFacts } from "@/components/apartments/apartment-facts";
import { AmenityList } from "@/components/apartments/amenity-list";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { BlogCard } from "@/components/blog/blog-card";
import type { Apartment, BlogPost } from "@/content/types";
import { site, telHref } from "@/content/site";
import { WhatsAppButton } from "@/components/whatsapp-button";

export function Intro({ apartment: a }: { apartment: Apartment }) {
  return (
    <section className="pt-24 md:pt-36">
      <Container>
        <SectionHeader
          eyebrow={`${a.name}, ${a.area}`}
          title="Somewhere quiet to come back to at the end of the day"
          description={a.summary}
          action={
            <Button href={`/apartments/${a.slug}`} variant="outline">
              See the apartment
            </Button>
          }
        />
        <div className="mt-14 grid gap-2 md:mt-20 md:grid-cols-12 md:gap-3">
          <div className="relative aspect-[4/3] overflow-hidden bg-surface md:col-span-8 md:aspect-[3/2]">
            <Image
              draggable={false}
              src="/images/residence/living.webp"
              alt="Living room with a cream sofa and afternoon sun through tall windows"
              fill
              sizes="(min-width: 768px) 66vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="relative hidden overflow-hidden bg-surface md:col-span-4 md:block">
            <Image
              draggable={false}
              src="/images/residence/linen.webp"
              alt="Fresh white bed linen striped with light from the blinds"
              fill
              sizes="33vw"
              className="object-cover"
            />
          </div>
        </div>
        <ApartmentFacts apartment={a} className="mt-6 md:mt-8" />
      </Container>
    </section>
  );
}

export function Gallery({ apartment: a }: { apartment: Apartment }) {
  return (
    <section className="pt-28 md:pt-40">
      <Container>
        <SectionHeader
          eyebrow="Inside"
          title="Furnished and ready when you arrive"
          description="Every unit has air conditioning, a water heater for hot showers and a smart lock on the door."
        />
        <div className="mt-12 md:mt-16">
          {/* Lead with rooms not already shown above; the viewer still has every photo. */}
          <GalleryGrid images={[...a.images.slice(2), ...a.images.slice(0, 2)]} />
        </div>
      </Container>
    </section>
  );
}

export function Amenities({ apartment: a }: { apartment: Apartment }) {
  return (
    <section className="mt-28 bg-surface py-24 md:mt-40 md:py-32">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 className="max-w-[14ch] text-h2">Electricity and internet, around the clock</h2>
          <p className="mt-6 max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">
            Both stay on 24 hours a day, and the doors open with a smart lock. If something stops working
            during your stay, message us and we will get it fixed.
          </p>
          <div className="relative mt-10 hidden aspect-[4/5] max-w-sm overflow-hidden lg:block">
            <Image
              draggable={false}
              src="/images/residence/towels.webp"
              alt="Folded towels in a patch of evening sun"
              fill
              sizes="25vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <AmenityList amenities={a.amenities} />
        </div>
      </Container>
    </section>
  );
}

export function Catalog({ apartments }: { apartments: Apartment[] }) {
  return (
    <section className="pt-28 md:pt-40">
      <Container>
        <SectionHeader
          eyebrow="Apartments"
          title={
            apartments.length === 1
              ? "One home, looked after properly"
              : "A room or a whole flat, at one address"
          }
          description="Every unit is looked after by the same people, so the standard is the same whichever you choose."
          action={
            <Link
              href="/apartments"
              className="text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              View all apartments
            </Link>
          }
        />
        <ApartmentListings apartments={apartments} className="mt-14 md:mt-20" />
      </Container>
    </section>
  );
}

const steps = [
  {
    title: "Pick your dates",
    text: "The calendar on the apartment page matches our other listings, so the nights you see open are free.",
  },
  {
    title: "Confirm on WhatsApp",
    text: "Your dates and guest count arrive in one message. We reply with the total and how to pay, and hold the dates while you do.",
  },
  {
    title: "Arrive from 2pm",
    text: "Bring a valid means of identification, which we need to confirm your booking. Check-out is by 12 noon on your last day.",
  },
];

export function HowItWorks() {
  return (
    <section className="mt-28 bg-surface py-24 md:mt-40 md:py-32">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 className="max-w-[12ch] text-h2">Booking direct takes three messages</h2>
          <p className="mt-6 max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">
            No platform service fee, and the person who answers is the person who looks after the apartment.
          </p>
          <div className="mt-8">
            <WhatsAppButton>Chat on WhatsApp</WhatsAppButton>
          </div>
        </div>
        <ol className="lg:col-span-6 lg:col-start-7">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="grid grid-cols-[3rem_1fr] gap-4 border-t border-ink/10 py-8 last:border-b md:grid-cols-[5rem_1fr]"
            >
              <span className="text-h3 text-muted tabular-nums">{i + 1}</span>
              <div>
                <h3 className="text-h3">{s.title}</h3>
                <p className="mt-2 max-w-[46ch] text-[0.9375rem] leading-[1.6] text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export function Location() {
  return (
    <section className="pt-28 md:pt-40">
      <Container>
        <SectionHeader
          eyebrow="Location"
          title="On a quiet street just inside Oba Ile First Gate"
          description="A calm, secure residential part of Oba Ile, on the edge of Akure."
        />
        <div className="mt-12 grid gap-10 border-t border-line pt-10 md:mt-16 lg:grid-cols-12 lg:gap-8">
          <address className="text-h2 not-italic lg:col-span-7">
            No. 2 Kayode Falowo Street
            <br />
            Oba Ile First Gate
            <br />
            Akure, Ondo State
          </address>
          <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:col-start-9 lg:pt-3">
            <p className="max-w-[42ch] text-[0.9375rem] leading-[1.6] text-muted">
              Coming for the first time? Open the street in Google Maps, or call us for directions.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href={site.maps} target="_blank" icon={MapPin}>
                Get directions
              </Button>
              <Button href={telHref(site.phone)} variant="outline" icon={Phone}>
                Call {site.phone}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function BlogTeaser({ posts }: { posts: BlogPost[] }) {
  return (
    <section className="pt-28 md:pt-40">
      <Container>
        <SectionHeader
          eyebrow="Blog"
          title="Notes from Akure"
          description="What is on in Akure, places we like to eat, and what we are learning as hosts."
          action={
            <Link
              href="/blog"
              className="text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              All posts
            </Link>
          }
        />
        <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-3 md:gap-3">
          {posts.slice(0, 3).map((p) => (
            <BlogCard key={p.slug} post={p} sizes="(min-width: 768px) 33vw, 100vw" />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="pt-28 md:pt-40">
      <div className="relative overflow-hidden bg-ink text-paper">
        <Image
          draggable={false}
          src="/images/residence/bedroom-main.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent"
        />
        <Container className="relative flex min-h-[70svh] flex-col justify-end py-14 md:py-20">
          <h2 className="max-w-[14ch] text-h1">Send us your dates. We will take it from there.</h2>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/apartments" variant="light" size="lg">
              Check availability
            </Button>
            <WhatsAppButton variant="light" size="lg" side="top">
              WhatsApp us
            </WhatsAppButton>
          </div>
        </Container>
      </div>
    </section>
  );
}
