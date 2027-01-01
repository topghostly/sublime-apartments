import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { ClipVideo } from "@/components/video/clip-video";
import { building, twoBedroom } from "@/content/photos";
import { clips } from "@/content/videos";

export const metadata: Metadata = {
  title: "About",
  description:
    "Sublime Apartments has furnished shortlet apartments in Oba Ile, Akure. We take care of every guest ourselves.",
};

const principles = [
  {
    title: "Everything works",
    text: "Electricity and internet are on 24 hours a day, and every door has a smart lock. If anything stops working while you are here, we fix it while you are here.",
  },
  {
    title: "You talk to a real person",
    text: "You talk to the people who take care of the apartments, on WhatsApp or by phone. A house manager checks the apartment when you are leaving.",
  },
  {
    title: "No hidden charges",
    text: "You see the price for one night on this website before you book. You also pay a caution fee, and we give it back if nothing is damaged. There is no extra website fee.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A clean and quiet place to stay in Akure"
        description="We have one single room, two mini flats and six 2-bedroom apartments. All of them are at one address in Oba Ile."
      />

      <Container>
        <div className="grid gap-2 md:grid-cols-12 md:gap-3">
          <div className="relative aspect-[4/3] overflow-hidden bg-surface sm:aspect-video md:col-span-8">
            <ClipVideo clip={clips.building} priority sizes="(min-width: 768px) 66vw, 100vw" />
          </div>
          <div className="relative hidden overflow-hidden bg-surface md:col-span-4 md:block">
            <Image
              draggable={false}
              src={building.courtyard.src}
              alt={building.courtyard.alt}
              fill
              sizes="33vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>

      <Container className="grid gap-12 pt-28 md:pt-40 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 className="max-w-[14ch] text-h2">What you can expect from us</h2>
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
            src={twoBedroom.musiciansDining.src}
            alt={twoBedroom.musiciansDining.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-end lg:col-span-5 lg:col-start-8">
          <h2 className="max-w-[14ch] text-h2">Ask us anything before you book</h2>
          <p className="mt-6 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
            Don&apos;t know which one to choose? Coming late? Staying for a few weeks? Message us on WhatsApp
            or call any of our numbers, and we will help you.
          </p>
          <div className="mt-8">
            <WhatsAppButton side="top">Chat on WhatsApp</WhatsAppButton>
          </div>
        </div>
      </Container>
    </>
  );
}
