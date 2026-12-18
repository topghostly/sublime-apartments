import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Container } from "@/components/ui/container";
import { ContactForm } from "@/components/contact/contact-form";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "WhatsApp, call or email Sublime Apartments to book a shortlet in Lekki, Lagos.",
};

const ways = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Fastest for bookings",
    href: `https://wa.me/${site.whatsapp}`,
  },
  { icon: Phone, label: "Phone", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
  { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
  { icon: MapPin, label: "Area", value: site.area },
  { icon: Clock, label: "Hours", value: site.hours },
];

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Ask us anything about your stay"
        description="For dates and prices, WhatsApp is quickest. We share the exact address once your booking is confirmed."
      />
      <Container className="grid gap-16 pb-28 md:pb-40 lg:grid-cols-12 lg:gap-8">
        <ul className="lg:col-span-5">
          {ways.map(({ icon: Icon, label, value, href }) => {
            const inner = (
              <>
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-5 shrink-0" />
                <span className="w-24 shrink-0 text-[0.9375rem] text-muted">{label}</span>
                <span className="text-[0.9375rem]">{value}</span>
              </>
            );
            return (
              <li key={label} className="border-t border-line last:border-b">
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
