// Placeholder contact details until the client confirms his own.
export const site = {
  name: "Sublime Apartments",
  domain: "sublimeapartments.ng",
  url: "https://sublimeapartments.ng",
  description:
    "Serviced shortlet apartments in Lekki Phase 1, Lagos, with steady power, fast Wi-Fi and a host who picks up. Book direct for the best rate.",
  phone: "+234 800 000 0000",
  /** Digits only, for wa.me links. */
  whatsapp: "2348000000000",
  email: "hello@sublimeapartments.ng",
  instagram: "https://instagram.com/sublimeapartments",
  tiktok: "https://tiktok.com/@sublimeapartments",
  area: "Lekki Phase 1, Lagos",
  hours: "Guest support 24 hours, every day",
} as const;

export const nav = [
  { href: "/apartments", label: "Apartments" },
  { href: "/guides", label: "Guides" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
