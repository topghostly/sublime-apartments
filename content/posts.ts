import type { Post } from "./types";

// Sample guides until the client's writer takes over (handoff v2, section 2).
export const posts: Post[] = [
  {
    slug: "airport-to-lekki",
    title: "Getting from the airport to Lekki",
    excerpt:
      "How long the drive takes, the best time to land, and why we suggest booking a pickup for your first night.",
    cover: { src: "/images/lekki/bridge-dusk.webp", alt: "The Lekki-Ikoyi Link Bridge at dusk, seen from a car" },
    date: "2026-12-02",
    readMinutes: 4,
    body: [
      {
        text: "Murtala Muhammed International Airport is on the mainland, in Ikeja. The apartment is on the island side, in Lekki Phase 1. The distance is not huge, but the drive depends almost entirely on when you land.",
      },
      {
        heading: "How long it takes",
        text: "Late at night or early on a Sunday, the drive can take under an hour. On a weekday evening it can take two hours or more. If you have a choice of flights, an arrival after 9pm or before 6am is usually the easiest.",
      },
      {
        heading: "Pickup, ride-hailing or a taxi",
        text: "Uber and Bolt both work in Lagos and are the simplest option once you have a local SIM or Wi‑Fi. For your first arrival we suggest booking a pickup through us: the driver meets you at arrivals with your name, knows the address, and will wait if your flight is late.",
      },
      {
        heading: "Before you land",
        text: "Send us your flight number on WhatsApp. We will confirm the pickup, share the driver's name and number, and make sure the apartment is cool and ready when you walk in.",
      },
    ],
  },
  {
    slug: "a-slow-weekend-in-lekki",
    title: "A slow weekend in Lekki",
    excerpt:
      "Treetop walkways, an afternoon at the beach and an art gallery you can lose an hour in, all within a short drive.",
    cover: { src: "/images/lekki/canopy-walk.webp", alt: "Canopy walkway through palm forest at the Lekki Conservation Centre" },
    date: "2026-11-18",
    readMinutes: 5,
    body: [
      {
        text: "Lekki is easy to treat as somewhere you sleep between meetings. If you have a free weekend, it rewards a slower look.",
      },
      {
        heading: "Saturday morning: the Conservation Centre",
        text: "The Lekki Conservation Centre is a protected patch of forest and wetland off the Lekki-Epe Expressway. Go early, before the heat, and walk the canopy walkway above the trees. Wear proper shoes and bring water.",
      },
      {
        heading: "Saturday afternoon: art",
        text: "The Nike Art Gallery has several floors of Nigerian painting, sculpture and textiles, and you can easily spend an hour there. The Lekki Arts and Crafts Market is good for fabrics and carvings if you are happy to bargain.",
      },
      {
        heading: "Sunday: the beach",
        text: "The beaches along the Lekki coast are busiest on Sunday afternoons. Hire a cabana for shade, order grilled fish, and keep to the shallows: the Atlantic currents here are strong.",
      },
    ],
  },
  {
    slug: "eating-near-the-apartment",
    title: "Eating well near the apartment",
    excerpt:
      "Suya after dark, jollof that is worth the queue, and the cafés that open early enough for a working breakfast.",
    cover: { src: "/images/lekki/cafe.webp", alt: "A Lagos café with plants hanging from the ceiling" },
    date: "2026-10-30",
    readMinutes: 3,
    body: [
      {
        text: "Lekki Phase 1 has more places to eat than you could get through in a month. These are the kinds of places we send guests to first. Ask us on WhatsApp for this week's favourites.",
      },
      {
        heading: "Admiralty Way",
        text: "The main road through Phase 1 is lined with restaurants, from Nigerian kitchens to grills and sushi. Most are a short ride away, and many deliver.",
      },
      {
        heading: "Suya",
        text: "Spiced, grilled beef sold by the roadside in the evening. Ask for it with onions and extra yaji, and eat it while it is hot.",
      },
      {
        heading: "Cooking in",
        text: "The kitchen has everything you need. Supermarkets nearby stock both local and imported groceries, and we can arrange a delivery before you arrive.",
      },
    ],
  },
  {
    slug: "working-from-lekki",
    title: "Working from Lekki for a week",
    excerpt:
      "Power, internet and a proper desk, plus how to plan your days around Lagos traffic.",
    cover: { src: "/images/residence/workspace.webp", alt: "A desk by the window set up for work" },
    date: "2026-10-12",
    readMinutes: 4,
    body: [
      {
        text: "Plenty of our guests are in Lagos for work. The apartment is set up so that a week of calls and deadlines is easy.",
      },
      {
        heading: "Power and internet",
        text: "The apartment runs on grid power with an inverter and generator behind it, so there are no blackouts mid-call. Fibre internet is fast enough for video, and we keep a mobile data backup in the flat.",
      },
      {
        heading: "Plan around the traffic",
        text: "Put in-person meetings on the island where you can, and travel to the mainland outside rush hour. A 9am meeting in Ikeja usually means leaving before 7am.",
      },
      {
        heading: "When you need a change of scene",
        text: "There are co-working spaces in Lekki and Victoria Island with day passes. Ask us and we will point you to one that suits the kind of work you do.",
      },
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
