// Contact details from the client's flyer, confirmed December 2026. Opening hours and the
// TikTok handle are left out until the client gives them.
const phones = ["0807 908 0147", "0803 848 9466", "0808 177 4281"] as const;

export const site = {
  name: "Sublime Apartments",
  domain: "sublimeapartments.ng",
  url: "https://sublimeapartments.ng",
  description:
    "Serviced shortlet apartments in Oba Ile, Akure: a single room, mini flats and two-bedroom apartments with 24-hour electricity and internet. Book direct on WhatsApp.",
  /** The main line, shown wherever there is room for only one number. */
  phone: phones[0],
  phones,
  /** Lines on WhatsApp. Both reach the team; guests pick either. */
  whatsapp: [phones[0], phones[1]],
  email: "sublimeapartmentng@gmail.com",
  instagram: "https://instagram.com/sublimeapartments",
  x: "https://x.com/sublimeaparte",
  area: "Oba Ile, Akure",
  city: "Akure",
  address: "No. 2 Kayode Falowo Street, Oba Ile First Gate, Akure, Ondo State",
  maps: "https://www.google.com/maps/search/?api=1&query=Kayode+Falowo+Street%2C+Oba+Ile%2C+Akure",
} as const;

/** `0807 908 0147` → `2348079080147`: the international form, without the plus. */
const international = (phone: string) => `234${phone.replace(/\D/g, "").replace(/^0/, "")}`;

/** `0807 908 0147` → `tel:+2348079080147`, so the number works when dialled from abroad. */
export function telHref(phone: string): string {
  return `tel:+${international(phone)}`;
}

/** A chat with one of the WhatsApp lines, with the first message written for the guest. */
export function whatsappHref(phone: string, text?: string): string {
  return `https://wa.me/${international(phone)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export const nav = [
  { href: "/apartments", label: "Apartments" },
  { href: "/guides", label: "Guides" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
