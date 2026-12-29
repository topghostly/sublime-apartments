import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { WhatsAppButton } from "@/components/whatsapp-button";

export const metadata: Metadata = {
  title: "About",
  description:
    "Sublime Apartments runs serviced shortlet apartments in Oba Ile, Akure, and looks after every stay directly.",
};

const principles = [
  {
    title: "Things work",
    text: "Electricity and internet run 24 hours a day, and every door has a smart lock. If something stops working during your stay, we get it fixed then, not before the next guest.",
  },
  {
    title: "A person answers",
    text: "You deal with the people who look after the apartments, on WhatsApp or by phone, and a house manager is on hand at check-out. No call centre, no ticket number.",
  },
  {
    title: "The price is the price",
    text: "One nightly rate for each unit, shown on the website before you ask to book, plus a refundable security deposit. No platform service fee on top.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Shortlets in Akure, run the way we would want them"
        description="Sublime Apartments is one address in Oba Ile with a single room, two mini flats and six two-bedroom apartments, all held to one standard: a shortlet should be as dependable as home."
      />

      <Container>
        <div className="grid gap-2 md:grid-cols-12 md:gap-3">
          <div className="relative aspect-[4/3] overflow-hidden bg-surface md:col-span-7">
            <Image
              draggable={false}
              src="/images/residence/living.webp"
              alt="Living room with afternoon sun through tall windows"
              fill
              priority
              sizes="(min-width: 768px) 58vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="relative hidden overflow-hidden bg-surface md:col-span-5 md:block">
            <Image
              draggable={false}
              src="/images/residence/wall-light.webp"
              alt="Late sun on a bedroom wall"
              fill
              sizes="42vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>

      <Container className="grid gap-12 pt-28 md:pt-40 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 className="max-w-[14ch] text-h2">What we hold ourselves to</h2>
        </div>
        <ul className="lg:col-span-6 lg:col-start-7">
          {principles.map((p) => (
            <li key={p.title} className="border-t border-line py-8 last:border-b">
              <h3 className="text-h3">{p.title}</h3>
              <p className="mt-3 max-w-[50ch] text-[0.9375rem] leading-[1.6] text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="grid gap-12 pt-28 pb-28 md:pt-40 md:pb-40 lg:grid-cols-12 lg:gap-8">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface lg:col-span-6">
          <Image
            draggable={false}
            src="/images/residence/dining.webp"
            alt="Dining table and chairs with sunlight through a glass-block wall"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-end lg:col-span-5 lg:col-start-8">
          <h2 className="max-w-[14ch] text-h2">Ask us anything before you book</h2>
          <p className="mt-6 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
            Not sure which unit suits you, arriving late, or staying for a few weeks? Message us on WhatsApp
            or call any of our numbers, and we will help you plan your stay.
          </p>
          <div className="mt-8">
            <WhatsAppButton side="top">Chat on WhatsApp</WhatsAppButton>
          </div>
        </div>
      </Container>
    </>
  );
}
