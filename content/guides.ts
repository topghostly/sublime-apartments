import type { Guide } from "./types";

// Evergreen notes for guests. Written once, in code; the blog is where the client writes.
// Everything here comes from the client's house rules and flyer. Keep private details
// (door codes, Wi-Fi password) out: they go in the booking confirmation.
export const guides: Guide[] = [
  {
    slug: "arriving-and-leaving",
    title: "Arriving and leaving",
    excerpt:
      "Where to find us, what to bring, check-in and check-out times, and what to do before you leave.",
    cover: {
      src: "/images/studio/bedside.webp",
      alt: "A bedside lamp glowing in the evening",
    },
    section: "Before you arrive",
    updated: "2026-12",
    body: [
      {
        _type: "paragraph",
        text: "Sublime Apartments is at No. 2 Kayode Falowo Street, just inside Oba Ile First Gate in Akure. Here is what to expect on the day you arrive and the day you leave.",
      },
      { _type: "heading", text: "Before you travel" },
      {
        _type: "paragraph",
        text: "We need a valid means of identification to confirm your booking, so have one ready. Only the guests registered with us can stay, so tell us if the number of people coming changes.",
      },
      { _type: "heading", text: "Checking in" },
      {
        _type: "paragraph",
        text: "Check-in is from 2pm on the day you arrive. If it is your first visit, open the address in Google Maps or call us for directions.",
      },
      { _type: "heading", text: "Checking out" },
      {
        _type: "paragraph",
        text: "Check-out is by 12 noon. Leaving later is charged as a full extra day, so tell us early if your plans change.",
      },
      {
        _type: "paragraph",
        text: "At least 30 minutes before you leave, let the house manager know, so they can inspect the apartment. Without that inspection, the security deposit may be kept.",
      },
      { _type: "heading", text: "Before you go" },
      {
        _type: "list",
        items: [
          "Switch off the lights, water heater, air conditioning and electronics.",
          "Close the windows and lock the doors.",
          "Tell the house manager about anything that has been damaged. Damage is paid for in full before you leave.",
        ],
      },
    ],
  },
  {
    slug: "house-rules",
    title: "Our house rules",
    excerpt: "The few rules that keep every unit ready for the next guest, all in one place.",
    cover: {
      src: "/images/residence/linen.webp",
      alt: "Fresh white bed linen striped with light from the blinds",
    },
    section: "Before you arrive",
    updated: "2026-12",
    body: [
      {
        _type: "paragraph",
        text: "Our house rules are short, and they keep every unit clean, safe and ready for the next guest. They are the same for every apartment.",
      },
      { _type: "heading", text: "In the apartment" },
      {
        _type: "list",
        items: [
          "Please don't rearrange the furniture.",
          "No eating in the bedrooms.",
          "Clean the kitchen after you use it.",
          "Switch off the lights, water heater, air conditioning and electronics when you aren't using them or when you go out.",
          "Close the windows and lock the doors when you leave.",
        ],
      },
      { _type: "heading", text: "Guests" },
      {
        _type: "paragraph",
        text: "Only the guests registered with us may stay: up to two in the single room or a mini flat, and up to four in a two-bedroom apartment.",
      },
      { _type: "heading", text: "Pets" },
      {
        _type: "paragraph",
        text: "No pets or animals are allowed inside the apartment for any reason. If one is found, the booking ends without a refund.",
      },
      { _type: "heading", text: "Damage" },
      {
        _type: "paragraph",
        text: "Any damage to any part of the apartment is paid for in full before you leave.",
      },
    ],
  },
  {
    slug: "electricity-internet-and-hot-water",
    title: "Electricity, internet and hot water",
    excerpt:
      "What runs around the clock, how the water heater works, and what to switch off when you go out.",
    cover: {
      src: "/images/residence/wall-light.webp",
      alt: "A warm wall light glowing in the apartment at night",
    },
    section: "During your stay",
    updated: "2026-12",
    body: [
      {
        _type: "paragraph",
        text: "Electricity and internet are on 24 hours a day in every unit, so you can work, charge your phone and keep cool at any hour.",
      },
      { _type: "heading", text: "Internet" },
      {
        _type: "paragraph",
        text: "The connection runs around the clock. If it stops working, message us on WhatsApp and we will look into it.",
      },
      { _type: "heading", text: "Hot water" },
      {
        _type: "paragraph",
        text: "Each unit has a water heater. Switch it on a little while before you shower, and off again when you are done.",
      },
      { _type: "heading", text: "Air conditioning" },
      {
        _type: "paragraph",
        text: "Around 24°C is comfortable for most people. Please switch the air conditioning off when you go out for the day.",
      },
      { _type: "heading", text: "Locking up" },
      {
        _type: "paragraph",
        text: "The doors open with a smart lock. When you leave, check the door has locked behind you and the windows are closed.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
