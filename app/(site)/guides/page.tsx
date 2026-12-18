import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/logo";
import { GuideRow } from "@/components/guides/guide-row";
import { guides } from "@/content/guides";
import { site } from "@/content/site";
import type { Guide } from "@/content/types";

export const metadata: Metadata = {
  title: "Guides",
  description:
    "Practical notes for your stay in Lekki: getting here, getting around, and how the apartment works.",
  alternates: { canonical: "/guides" },
};

const sections: Guide["section"][] = ["Before you arrive", "During your stay"];

export default function GuidesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Guides"
        title="What to know before and during your stay"
        description={
          <>
            Practical notes we keep up to date. For stories and what is on in Lagos, read the{" "}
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
            <h2 className="text-h3 lg:col-span-3">{section}</h2>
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
              <p className="max-w-[22ch] text-h3">Something we have not covered?</p>
              <LogoMark className="h-10 w-auto shrink-0 text-ink/15" />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
                Ask us on WhatsApp. If it is useful to other guests too, it becomes the next guide.
              </p>
              <Button href={`https://wa.me/${site.whatsapp}`} icon={MessageCircle}>
                Ask on WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
