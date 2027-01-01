import { FadeImage as Image } from "@/components/ui/fade-image";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeader } from "@/components/ui/section-header";
import { Button } from "@/components/ui/button";
import { ApartmentListings } from "@/components/apartments/apartment-listing";
import { ApartmentFacts } from "@/components/apartments/apartment-facts";
import { AmenityList } from "@/components/apartments/amenity-list";
import { LookPicker } from "@/components/apartments/look-picker";
import { FindUs } from "@/components/find-us";
import { BlogCard, BlogFeature } from "@/components/blog/blog-card";
import type { Apartment, BlogPost } from "@/content/types";
import { looks, twoBedroom } from "@/content/photos";
import { site, telHref } from "@/content/site";
import { WhatsAppButton } from "@/components/whatsapp-button";

export function Intro({ apartment: a }: { apartment: Apartment }) {
  return (
    <section className="pt-28 md:pt-40">
      <Container>
        <SectionHeader
          eyebrow={`${a.name}, ${a.area}`}
          title="A quiet place to rest after a long day"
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
              src={twoBedroom.skylineLiving.src}
              alt={twoBedroom.skylineLiving.alt}
              fill
              sizes="(min-width: 768px) 66vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="relative hidden overflow-hidden bg-surface md:col-span-4 md:block">
            <Image
              draggable={false}
              src={twoBedroom.skylineBed.src}
              alt={twoBedroom.skylineBed.alt}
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

/** The two-bedroom flats side by side. Shown on the home page and on the 2-bedroom page. */
export function Looks({ className = "pt-28 md:pt-40" }: { className?: string }) {
  return (
    <section className={className}>
      <Container>
        <SectionHeader
          title="Choose the flat you like"
          description="Our 2-bedroom flats have the same rooms, but the colours and paintings are different. Tap a painting to see inside that flat."
        />
        <div className="mt-12 md:mt-16">
          <LookPicker looks={looks} />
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
          <h2 className="max-w-[14ch] text-h2">Electricity and internet, 24 hours a day</h2>
          <p className="mt-6 max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">
            They stay on day and night. Every door has a smart lock. If anything stops working while you are
            here, send us a message and we will fix it.
          </p>
          <div className="relative mt-10 hidden aspect-[4/5] max-w-sm overflow-hidden lg:block">
            <Image
              draggable={false}
              src={twoBedroom.smartLock.src}
              alt={twoBedroom.smartLock.alt}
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

/** Every kind of stay, one on top of the other, each with its photos. */
export function Catalog({ apartments }: { apartments: Apartment[] }) {
  return (
    <section className="pt-24 md:pt-36">
      <Container>
        <SectionHeader
          eyebrow="Apartments"
          title="See inside before you come"
          description="Tap any apartment to look around and see the free dates."
          action={
            <Link
              href="/apartments"
              className="text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              See all apartments
            </Link>
          }
        />
        <ApartmentListings apartments={apartments} className="mt-12 md:mt-16" />
      </Container>
    </section>
  );
}

const steps = [
  {
    title: "Choose your dates",
    text: "Open the apartment you like and look at the calendar. Days with a line through them are already booked.",
  },
  {
    title: "Send us a WhatsApp message",
    text: "The message is already written for you, with your dates inside. Just press send. We will reply with the total price and how to pay.",
  },
  {
    title: "Come from 2pm",
    text: "Bring a valid ID. We need to see it to confirm your booking. On your last day, you leave by 12 noon.",
  },
];

export function HowItWorks() {
  return (
    <section className="mt-28 bg-surface py-24 md:mt-40 md:py-32">
      <Container className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 className="max-w-[12ch] text-h2">How to book in 3 easy steps</h2>
          <p className="mt-6 max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">
            You book with us directly, so there is no extra website fee. The people who reply to you are the
            same people who take care of the apartments.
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
          title="Find us inside Oba Ile First Gate"
          description="It is a quiet and safe part of Oba Ile, in Akure."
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
              Is this your first time? Open the map, or call us and we will tell you the way.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href={site.maps} target="_blank" icon={MapPin}>
                Open the map
              </Button>
              <Button href={telHref(site.phone)} variant="outline" icon={Phone}>
                Call {site.phone}
              </Button>
            </div>
          </div>
        </div>
        <FindUs className="mt-14 md:mt-20" />
      </Container>
    </section>
  );
}

/** The newest posts. The row fills its width with one, two or three of them. */
export function BlogTeaser({ posts }: { posts: BlogPost[] }) {
  const latest = posts.slice(0, 3);
  const three = latest.length === 3;
  return (
    <section className="pt-28 md:pt-40">
      <Container>
        <SectionHeader
          eyebrow="Blog"
          title="Read before you come"
          description="Short and simple posts. They help you choose an apartment, book it and enjoy your stay."
          action={
            <Link
              href="/blog"
              className="text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              See all posts
            </Link>
          }
        />
        <div className="mt-12 md:mt-16">
          {latest.length === 1 ? (
            <BlogFeature post={latest[0]} />
          ) : (
            <div className={`grid gap-12 md:gap-3 ${three ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
              {latest.map((p) => (
                <BlogCard
                  key={p.slug}
                  post={p}
                  sizes={`(min-width: 768px) ${three ? "33vw" : "50vw"}, 100vw`}
                />
              ))}
            </div>
          )}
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
          src={twoBedroom.riverLounge.src}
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
          <h2 className="max-w-[14ch] text-h1">Tell us your dates and we will help you book</h2>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/apartments" variant="light" size="lg">
              See free dates
            </Button>
            <WhatsAppButton variant="light" size="lg" side="top">
              Chat on WhatsApp
            </WhatsAppButton>
          </div>
        </Container>
      </div>
    </section>
  );
}
