import type { Guide } from "./types";

// Evergreen notes for guests. Written once, in code; the blog is where the client writes.
// Keep private details (address, door codes, Wi-Fi password) out: they go in the booking confirmation.
export const guides: Guide[] = [
  {
    slug: "airport-to-lekki",
    title: "Getting from the airport to Lekki",
    excerpt:
      "How long the drive takes, the best time to land, and why we suggest booking a pickup for your first night.",
    cover: {
      src: "/images/lekki/bridge-dusk.webp",
      alt: "The Lekki-Ikoyi Link Bridge at dusk, seen from a car",
    },
    section: "Before you arrive",
    updated: "2026-12",
    body: [
      {
        _type: "paragraph",
        text: "Murtala Muhammed International Airport is on the mainland, in Ikeja. The apartment is on the island side, in Lekki Phase 1. The distance is not huge, but the drive depends almost entirely on when you land.",
      },
      { _type: "heading", text: "How long it takes" },
      {
        _type: "paragraph",
        text: "Late at night or early on a Sunday, the drive can take under an hour. On a weekday evening it can take two hours or more. If you have a choice of flights, an arrival after 9pm or before 6am is usually the easiest.",
      },
      { _type: "heading", text: "Pickup, ride-hailing or a taxi" },
      {
        _type: "paragraph",
        text: "Uber and Bolt both work in Lagos and are the simplest option once you have a local SIM or Wi‑Fi. For your first arrival we suggest booking a pickup through us: the driver meets you at arrivals with your name, knows the address, and will wait if your flight is late.",
      },
      { _type: "heading", text: "Before you land" },
      {
        _type: "paragraph",
        text: "Send us your flight number on WhatsApp. We will confirm the pickup, share the driver's name and number, and make sure the apartment is cool and ready when you walk in.",
      },
    ],
  },
  {
    slug: "getting-around-lagos",
    title: "Getting around Lagos from Lekki",
    excerpt:
      "Ride-hailing, buses, what to avoid, and how to time your trips so you spend less of the day in traffic.",
    cover: { src: "/images/lekki/danfo.webp", alt: "Yellow danfo minibuses parked on a Lagos street" },
    section: "Before you arrive",
    updated: "2026-12",
    body: [
      {
        _type: "paragraph",
        text: "Most of what guests want to see is on the island: Lekki, Ikoyi and Victoria Island. Getting between them is easy if you pick the right way to travel and the right time to leave.",
      },
      { _type: "heading", text: "Ride-hailing" },
      {
        _type: "paragraph",
        text: "Uber and Bolt are the easiest way to get around. Prices change with demand, so the same trip can cost twice as much at 6pm as at 2pm. Check the driver and plate match the app before you get in.",
      },
      { _type: "heading", text: "Buses and tricycles" },
      {
        _type: "paragraph",
        text: "The yellow danfo minibuses are cheap and go almost everywhere, but they are crowded and the routes are not written down. They are fun with a local friend and hard work with luggage. Motorbike taxis (okada) are banned in Lekki and much of the island, so we suggest you don't take one.",
      },
      { _type: "heading", text: "Timing" },
      {
        _type: "list",
        items: [
          "Weekday rush hours run from about 6.30am to 10am and 4pm to 8pm.",
          "Crossing to the mainland is quickest before 6.30am or after 8pm.",
          "Fridays are busier than other weekdays, and December is busier than any other month.",
          "Saturday mornings and Sundays are the calmest times to explore.",
        ],
      },
      { _type: "heading", text: "Paying" },
      {
        _type: "paragraph",
        text: "Cards and bank transfers are accepted almost everywhere. Keep some cash in naira for small purchases, tips and the odd place whose card machine is down.",
      },
    ],
  },
  {
    slug: "power-water-and-wifi",
    title: "Power, water and Wi‑Fi in the apartment",
    excerpt: "What keeps the lights on, which water to drink, and what to do if the internet drops.",
    cover: {
      src: "/images/residence/wall-light.webp",
      alt: "A warm wall light glowing in the apartment at night",
    },
    section: "During your stay",
    updated: "2026-12",
    body: [
      {
        _type: "paragraph",
        text: "These are the things that usually go wrong in a Lagos rental, so we set them up before anything else. You should never have to think about them, but here is how they work.",
      },
      { _type: "heading", text: "Power" },
      {
        _type: "paragraph",
        text: "The apartment runs on grid power. When the grid goes off, an inverter takes over straight away, so the lights, Wi‑Fi and fridge stay on. If an outage runs long, the generator starts. We fuel and service it, and you never need to touch it.",
      },
      { _type: "heading", text: "Water" },
      {
        _type: "paragraph",
        text: "Tap water is treated and fine for showers, washing and cooking. For drinking, use the bottled water we leave in the kitchen, and tell us when you are running low.",
      },
      { _type: "heading", text: "Wi‑Fi" },
      {
        _type: "paragraph",
        text: "The connection is fibre, fast enough for video calls in both bedrooms. The network name and password are in your welcome message. If it drops, restart the router in the living room, and message us if it is not back within five minutes: there is a mobile data backup we can switch on.",
      },
      { _type: "heading", text: "Air conditioning" },
      {
        _type: "paragraph",
        text: "Every room has its own unit and remote. Around 24°C is comfortable for most people. Please switch units off when you go out for the day.",
      },
    ],
  },
  {
    slug: "working-from-lekki",
    title: "Working from Lekki for a week",
    excerpt: "Power, internet and a proper desk, plus how to plan your days around Lagos traffic.",
    cover: { src: "/images/residence/workspace.webp", alt: "A desk by the window set up for work" },
    section: "During your stay",
    updated: "2026-12",
    body: [
      {
        _type: "paragraph",
        text: "Plenty of our guests are in Lagos for work. The apartment is set up so that a week of calls and deadlines is easy.",
      },
      { _type: "heading", text: "Power and internet" },
      {
        _type: "paragraph",
        text: "The apartment runs on grid power with an inverter and generator behind it, so there are no blackouts mid-call. Fibre internet is fast enough for video, and we keep a mobile data backup in the flat.",
      },
      { _type: "heading", text: "Plan around the traffic" },
      {
        _type: "paragraph",
        text: "Put in-person meetings on the island where you can, and travel to the mainland outside rush hour. A 9am meeting in Ikeja usually means leaving before 7am.",
      },
      { _type: "heading", text: "When you need a change of scene" },
      {
        _type: "paragraph",
        text: "There are co-working spaces in Lekki and Victoria Island with day passes. Ask us and we will point you to one that suits the kind of work you do.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
