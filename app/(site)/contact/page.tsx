import type { Metadata } from "next";
import { Fragment } from "react";
import { Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { ContactForm } from "@/components/contact/contact-form";
import { FindUs } from "@/components/find-us";
import { site, telHref, whatsappHref } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Send a WhatsApp message or call Sublime Apartments to book a place to stay in Oba Ile, Akure.",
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
        title="Call us or send a message"
        description="WhatsApp is the fastest way to ask about dates and prices. You can also call us or send an email."
      />
      <Container className="grid grid-cols-[minmax(0,1fr)] gap-16 lg:grid-cols-12 lg:gap-8">
        <ul className="lg:col-span-5">
          {ways.map(({ icon: Icon, label, value, href }, i) => {
            const inner = (
              <>
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-5 shrink-0" />
                <span className="w-20 shrink-0 text-[0.9375rem] text-muted sm:w-24">{label}</span>
                <span className="min-w-0 text-[0.9375rem] wrap-break-word">
                  {/* On a narrow phone the email address breaks before the @. */}
                  {value.split("@").map((part, n) => (
                    <Fragment key={n}>
                      {n > 0 && (
                        <>
                          <wbr />@
                        </>
                      )}
                      {part}
                    </Fragment>
                  ))}
                </span>
              </>
            );
            return (
              <li key={i} className="border-t border-line last:border-b">
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="flex items-center gap-3 py-5 transition-colors hover:bg-surface sm:gap-4"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="flex items-center gap-3 py-5 sm:gap-4">{inner}</div>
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
      <Container className="pt-28 pb-28 md:pt-40 md:pb-40">
        <h2 className="max-w-[16ch] text-h2">How to find us</h2>
        <FindUs className="mt-10 md:mt-14" />
      </Container>
    </>
  );
}
