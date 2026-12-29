import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { ContactForm } from "@/components/contact/contact-form";
import { site, telHref, whatsappHref } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "WhatsApp or call Sublime Apartments to book a shortlet in Oba Ile, Akure.",
};

type Way = { icon: LucideIcon; label: string; value: string; href?: string };

const ways: Way[] = [
  // One row per line. Only the first of each kind is labelled, so they read as one group.
  ...site.whatsapp.map((phone, i) => ({
    icon: MessageCircle,
    label: i === 0 ? "WhatsApp" : "",
    value: phone,
    href: whatsappHref(phone),
  })),
  ...site.phones.map((phone, i) => ({
    icon: Phone,
    label: i === 0 ? "Phone" : "",
    value: phone,
    href: telHref(phone),
  })),
  { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
  { icon: MapPin, label: "Address", value: site.address, href: site.maps },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Ask us anything about your stay"
        description="For dates and prices, WhatsApp is quickest. You can also call or email us."
      />
      <Container className="grid gap-16 pb-28 md:pb-40 lg:grid-cols-12 lg:gap-8">
        <ul className="lg:col-span-5">
          {ways.map(({ icon: Icon, label, value, href }, i) => {
            const inner = (
              <>
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-5 shrink-0" />
                <span className="w-24 shrink-0 text-[0.9375rem] text-muted">{label}</span>
                <span className="text-[0.9375rem]">{value}</span>
              </>
            );
            return (
              <li key={i} className="border-t border-line last:border-b">
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-4 py-5 transition-colors hover:bg-surface"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="flex items-center gap-4 py-5">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 className="mb-8 text-h3">Send a message</h2>
          <ContactForm />
        </div>
      </Container>
    </>
  );
}
