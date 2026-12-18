import type { BlogPost } from "./types";
import { newestFirst } from "@/lib/blog";

// Sample posts for the preview. The client will write the real ones in Sanity Studio.
const posts: BlogPost[] = [
  {
    slug: "december-in-lagos",
    title: "December in Lagos: how to plan your stay around it",
    excerpt:
      "The city's busiest month is also its best. Book early, leave early, and keep your evenings free.",
    cover: {
      src: "/images/blog/lagos-night-road.webp",
      alt: "A Lagos road at dusk with the streetlights coming on",
    },
    publishedAt: "2026-12-10",
    author: "Sublime Apartments",
    category: "Lagos",
    body: [
      {
        _type: "paragraph",
        text: "Every December, Lagos fills up. People come home for Christmas, weddings stack up on every Saturday, and there is a concert or a party most nights. It is the most fun the city has all year, and the hardest month to plan for at the last minute.",
      },
      { _type: "heading", text: "Book your flights and stay first" },
      {
        _type: "paragraph",
        text: "Flights into Lagos for the week before Christmas sell out early, and so do good apartments on the island. If you know your dates by October, book then. If you are still deciding, send us the dates you are thinking of and we will tell you honestly how busy they look.",
      },
      { _type: "heading", text: "Expect the traffic, then add an hour" },
      {
        _type: "paragraph",
        text: "December traffic is not like the rest of the year. A drive that takes 20 minutes in March can take an hour on a December evening, especially around Victoria Island and the Lekki toll gate. Leave early, and plan one outing a day instead of three.",
      },
      {
        _type: "quote",
        text: "The guests who enjoy December most are the ones who pick one thing a day and leave the rest of the evening open.",
      },
      { _type: "heading", text: "A short checklist" },
      {
        _type: "list",
        items: [
          "Book an airport pickup, even if you normally take Uber.",
          "Buy event tickets online before you fly. Many sell out.",
          "Carry some cash in naira: card machines get busy too.",
          "Keep a quiet day in the middle of your trip. You will need it.",
        ],
      },
      {
        _type: "paragraph",
        text: "Whatever you are coming for, we are on WhatsApp the whole month, including Christmas Day and New Year's Eve.",
      },
    ],
  },
  {
    slug: "why-we-chose-lekki-phase-1",
    title: "Why we chose Lekki Phase 1",
    excerpt:
      "We looked at Ikoyi, Victoria Island and further along the expressway. This is why we ended up here.",
    cover: {
      src: "/images/blog/lekki-street.webp",
      alt: "A quiet residential street lined with white houses and palm trees",
    },
    publishedAt: "2026-11-24",
    author: "Sublime Apartments",
    category: "Hosting",
    body: [
      {
        _type: "paragraph",
        text: "Before we furnished anything, we spent weeks deciding where the first apartment should be. We wanted somewhere guests could sleep well, get to meetings on time, and walk out to dinner without a long drive.",
      },
      { _type: "heading", text: "Quiet streets, close to everything" },
      {
        _type: "paragraph",
        text: "Phase 1 is mostly residential. The side streets are calm at night, but Admiralty Way, with its restaurants, pharmacies and supermarkets, is a few minutes away. Ikoyi is just over the Link Bridge, and Victoria Island is a short drive outside rush hour.",
      },
      { _type: "heading", text: "Power and water you can plan around" },
      {
        _type: "paragraph",
        text: "No part of Lagos has perfect power. What matters is what a building does when the grid goes off. We chose a building where we could install an inverter and generator properly, and treat the water, so guests never notice an outage.",
      },
      {
        _type: "quote",
        text: "We asked ourselves where we would want to stay on a two-week work trip. The answer kept being here.",
      },
      { _type: "heading", text: "What we gave up" },
      {
        _type: "paragraph",
        text: "Phase 1 is not the cheapest part of Lekki, and it is further from the mainland than we would like for airport runs. We think a calm street and a short trip to the island are worth it, and most of our guests agree.",
      },
    ],
  },
  {
    slug: "what-we-check-before-every-guest",
    title: "What we check before every guest arrives",
    excerpt: "Cleaning is only part of it. This is the list we work through before anyone walks in.",
    cover: {
      src: "/images/blog/made-bed.webp",
      alt: "A freshly made bed with crisp white pillows and a bedside lamp",
    },
    publishedAt: "2026-11-06",
    author: "Sublime Apartments",
    category: "Hosting",
    body: [
      {
        _type: "paragraph",
        text: "A clean apartment is the minimum. What guests remember is that everything simply works: the shower is hot, the Wi‑Fi connects first time, and the air conditioning is already on when they walk in. So before every arrival, we go through the same list.",
      },
      { _type: "heading", text: "The list" },
      {
        _type: "list",
        items: [
          "Inverter batteries charged and the generator fuelled and test-run.",
          "Water tank full and the treatment filter checked.",
          "Wi‑Fi speed tested in both bedrooms, and the backup router charged.",
          "Air conditioning filters cleaned and every unit switched on an hour before arrival.",
          "Fresh linen and towels, and the beds made with the spare set in the cupboard.",
          "Drinking water, tea, coffee and a few basics in the kitchen.",
          "Every bulb, socket and remote control tested.",
        ],
      },
      { _type: "heading", text: "Why it is a written list" },
      {
        _type: "paragraph",
        text: "Things go wrong when someone relies on memory at the end of a long day. A written list means the same checks happen whether it is a quiet Tuesday in March or the busiest week of December.",
      },
      {
        _type: "paragraph",
        text: "If you ever find something we missed, tell us on WhatsApp. It goes on the list.",
      },
    ],
  },
  {
    slug: "a-slow-weekend-in-lekki",
    title: "A slow weekend in Lekki",
    excerpt:
      "Treetop walkways, an afternoon at the beach and an art gallery you can lose an hour in, all within a short drive.",
    cover: {
      src: "/images/lekki/canopy-walk.webp",
      alt: "Canopy walkway through palm forest at the Lekki Conservation Centre",
    },
    publishedAt: "2026-10-22",
    author: "Sublime Apartments",
    category: "Lagos",
    body: [
      {
        _type: "paragraph",
        text: "Lekki is easy to treat as somewhere you sleep between meetings. If you have a free weekend, it rewards a slower look.",
      },
      { _type: "heading", text: "Saturday morning: the Conservation Centre" },
      {
        _type: "paragraph",
        text: "The Lekki Conservation Centre is a protected patch of forest and wetland off the Lekki-Epe Expressway. Go early, before the heat, and walk the canopy walkway above the trees. Wear proper shoes and bring water.",
      },
      { _type: "heading", text: "Saturday afternoon: art" },
      {
        _type: "paragraph",
        text: "The Nike Art Gallery has several floors of Nigerian painting, sculpture and textiles, and you can easily spend an hour there. The Lekki Arts and Crafts Market is good for fabrics and carvings if you are happy to bargain.",
      },
      {
        _type: "image",
        src: "/images/blog/art-market.webp",
        alt: "A man standing beside paintings and carved masks at a craft stall",
        caption: "Craft stalls sell paintings, masks and fabric. Prices start high, so bargain.",
      },
      { _type: "heading", text: "Sunday: the beach" },
      {
        _type: "paragraph",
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
    publishedAt: "2026-10-08",
    author: "Sublime Apartments",
    category: "Food",
    body: [
      {
        _type: "paragraph",
        text: "Lekki Phase 1 has more places to eat than you could get through in a month. These are the kinds of places we send guests to first. Ask us on WhatsApp for this week's favourites.",
      },
      { _type: "heading", text: "Admiralty Way" },
      {
        _type: "paragraph",
        text: "The main road through Phase 1 is lined with restaurants, from Nigerian kitchens to grills and sushi. Most are a short ride away, and many deliver.",
      },
      { _type: "heading", text: "Jollof" },
      {
        _type: "paragraph",
        text: "Every kitchen in Lagos will tell you its jollof is the best. The smoky party kind, cooked over wood in a big pot, is the one to look for. Order it with fried plantain and grilled chicken or fish.",
      },
      {
        _type: "image",
        src: "/images/blog/jollof.webp",
        alt: "Jollof rice in a white dish with grilled fish, skewers and fresh vegetables",
      },
      { _type: "heading", text: "Suya" },
      {
        _type: "paragraph",
        text: "Spiced, grilled beef sold by the roadside in the evening. Ask for it with onions and extra yaji, and eat it while it is hot.",
      },
      { _type: "heading", text: "Cooking in" },
      {
        _type: "paragraph",
        text: "The kitchen has everything you need. Supermarkets nearby stock both local and imported groceries, and we can arrange a delivery before you arrive.",
      },
    ],
  },
];

export const blogPosts = newestFirst(posts);

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
