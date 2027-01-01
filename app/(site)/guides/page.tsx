import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/logo";
import { GuideRow } from "@/components/guides/guide-row";
import { ClipVideo } from "@/components/video/clip-video";
import { guides } from "@/content/guides";
import { clips, type Clip } from "@/content/videos";
import type { Guide } from "@/content/types";
import { WhatsAppButton } from "@/components/whatsapp-button";

export const metadata: Metadata = {
  title: "Guides",
  description:
    "What to know before you come to Sublime Apartments: coming, leaving, house rules, electricity, internet and hot water.",
  alternates: { canonical: "/guides" },
};

const sections: Guide["section"][] = ["Before you come", "While you are here"];

const sectionClips: Record<Guide["section"], Clip> = {
  "Before you come": clips.gate,
  "While you are here": clips.kitchen,
};

export default function GuidesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Guides"
        title="What to know before you come"
        description={
          <>
            Short answers to the things guests ask us. To read our posts, go to the{" "}
            <Link
              href="/blog"
              className="text-ink underline decoration-1 underline-offset-4 hover:no-underline"
            >
              blog
            </Link>
            .
          </>
        }
      />
      <Container className="pb-28 md:pb-40">
        {sections.map((section) => (
          <section
            key={section}
            className="mt-16 grid gap-6 border-t border-ink pt-8 first:mt-0 md:mt-24 lg:grid-cols-12 lg:gap-8"
          >
            <div className="lg:col-span-3">
              <h2 className="text-h3">{section}</h2>
              <div className="relative mt-6 aspect-[4/3] overflow-hidden bg-surface lg:max-w-[18rem]">
                <ClipVideo clip={sectionClips[section]} sizes="(min-width: 1024px) 18rem, 100vw" />
              </div>
            </div>
            <div className="lg:col-span-9">
              {guides
                .filter((g) => g.section === section)
                .map((g) => (
                  <GuideRow key={g.slug} guide={g} />
                ))}
            </div>
          </section>
        ))}

        <div className="mt-20 md:mt-28 lg:grid lg:grid-cols-12 lg:gap-8">
          <div className="flex min-h-56 flex-col justify-between gap-10 bg-surface p-6 md:p-8 lg:col-span-9 lg:col-start-4">
            <div className="flex items-start justify-between gap-6">
              <p className="max-w-[22ch] text-h3">Do you have another question?</p>
              <LogoMark className="h-8 w-auto shrink-0 text-ink/15" />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
                Ask us on WhatsApp and we will answer you.
              </p>
              <WhatsAppButton align="end">Ask on WhatsApp</WhatsAppButton>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
