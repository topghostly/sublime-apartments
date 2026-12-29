import Link from "next/link";
import { AtSign, Phone, Mail, MapPin } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LogoMark } from "@/components/logo";
import { site, telHref } from "@/content/site";
import { WhatsAppButton } from "@/components/whatsapp-button";

const columns = [
  {
    title: "Stay",
    links: [
      { href: "/apartments", label: "All apartments" },
      { href: "/apartments", label: "Check availability" },
    ],
  },
  {
    title: "Sublime",
    links: [
      { href: "/about", label: "About us" },
      { href: "/guides", label: "Guides" },
      { href: "/blog", label: "Blog" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

const socials = [
  { href: site.instagram, label: "Instagram" },
  { href: site.x, label: "X" },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <Container className="pt-16 pb-10 md:pt-20">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <LogoMark className="h-14 w-auto" />
            <p className="mt-10 max-w-[18ch] text-h2">Your stay in Akure starts here.</p>
            <div className="mt-8">
              <WhatsAppButton variant="light">Chat on WhatsApp</WhatsAppButton>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="lg:col-span-2 lg:col-start-auto">
              <h2 className="text-[0.9375rem] text-paper/50">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[0.9375rem] transition-opacity hover:opacity-60">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="lg:col-span-3">
            <h2 className="text-[0.9375rem] text-paper/50">Reach us</h2>
            <ul className="mt-5 space-y-3 text-[0.9375rem]">
              <li>
                <a
                  href={site.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 hover:opacity-60"
                >
                  <MapPin
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="mt-0.5 size-4 shrink-0 text-paper/50"
                  />
                  {site.address}
                </a>
              </li>
              {site.phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className="flex items-center gap-3 tabular-nums hover:opacity-60">
                    <Phone aria-hidden="true" strokeWidth={1.5} className="size-4 text-paper/50" />
                    {phone}
                  </a>
                </li>
              ))}
              {site.email && (
                <li>
                  <a href={`mailto:${site.email}`} className="flex items-center gap-3 hover:opacity-60">
                    <Mail aria-hidden="true" strokeWidth={1.5} className="size-4 text-paper/50" />
                    {site.email}
                  </a>
                </li>
              )}
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 hover:opacity-60"
                  >
                    <AtSign aria-hidden="true" strokeWidth={1.5} className="size-4 text-paper/50" />
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-paper/15 pt-6 text-[0.875rem] text-paper/50 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Sublime Apartments. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-paper">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-paper">
              Terms
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
