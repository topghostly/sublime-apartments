import { building, twoBedroom } from "./photos";
import type { Guide } from "./types";

// Evergreen notes for guests. Written once, in code; the blog is where the client writes.
// Everything here comes from the client's house rules and flyer. Keep private details
// (door codes, Wi-Fi password) out: they go in the booking confirmation.
export const guides: Guide[] = [
  {
    slug: "arriving-and-leaving",
    title: "Coming and leaving",
    excerpt: "Where we are, what to bring, what time to come, and what to do before you leave.",
    cover: building.gate,
    section: "Before you come",
    updated: "2027-01",
    body: [
      {
        _type: "paragraph",
        text: "We are at No. 2 Kayode Falowo Street, just inside Oba Ile First Gate in Akure. This page tells you what to do on the day you come and the day you leave.",
      },
      { _type: "heading", text: "Before you come" },
      {
        _type: "list",
        items: [
          "Have a valid ID ready. We need to see it before we can confirm your booking.",
          "Tell us how many people are coming. Only the people you told us about can stay.",
          "If the number of people changes, send us a message before you come.",
        ],
      },
      { _type: "heading", text: "The day you come" },
      {
        _type: "paragraph",
        text: "You can come in from 2pm. If it is your first time, open our address on Google Maps, or call us and we will tell you the way. The number 2 is on the wall beside the gate.",
      },
      {
        _type: "clip",
        clip: "gate",
        caption: "The gate, the compound and the front doors.",
      },
      { _type: "heading", text: "The day you leave" },
      {
        _type: "paragraph",
        text: "Leave by 12 noon. If you leave later, you will pay for one more day. If your plan changes, tell us early.",
      },
      {
        _type: "paragraph",
        text: "Tell the house manager at least 30 minutes before you leave, so they can check the apartment. If you don't tell them, we may keep your caution fee.",
      },
      { _type: "heading", text: "Before you go" },
      {
        _type: "list",
        items: [
          "Switch off the lights, water heater, AC and other electronics.",
          "Close the windows and lock the doors.",
          "If anything is damaged, tell the house manager. You will pay for it in full before you leave.",
        ],
      },
    ],
  },
  {
    slug: "house-rules",
    title: "Our house rules",
    excerpt: "A few simple rules that keep the apartments clean and safe for everybody.",
    cover: twoBedroom.skylineBed,
    section: "Before you come",
    updated: "2027-01",
    body: [
      {
        _type: "paragraph",
        text: "Our rules are few. They keep the apartments clean, safe and ready for the next person. They are the same for every apartment.",
      },
      { _type: "heading", text: "Inside the apartment" },
      {
        _type: "list",
        items: [
          "Please don't move the furniture.",
          "Don't eat in the bedroom.",
          "Clean the kitchen after you use it.",
          "Switch off the lights, water heater, AC and other electronics when you are not using them, and when you go out.",
          "Close the windows and lock the doors when you go out.",
        ],
      },
      { _type: "heading", text: "How many people can stay" },
      {
        _type: "list",
        items: [
          "Single room: up to 2 people.",
          "Mini flat: up to 2 people.",
          "2-bedroom apartment: up to 4 people.",
        ],
      },
      {
        _type: "paragraph",
        text: "Only the people you told us about when you booked can stay.",
      },
      { _type: "heading", text: "Pets" },
      {
        _type: "paragraph",
        text: "No pets or animals. If we find one, your booking ends and we will not return your money.",
      },
      { _type: "heading", text: "Damage" },
      {
        _type: "paragraph",
        text: "If you damage anything in the apartment, you will pay for it in full before you leave.",
      },
    ],
  },
  {
    slug: "electricity-internet-and-hot-water",
    title: "Electricity, internet and hot water",
    excerpt:
      "What is on 24 hours a day, how to use the water heater, and what to switch off when you go out.",
    cover: twoBedroom.riverLiving,
    section: "While you are here",
    updated: "2027-01",
    body: [
      {
        _type: "paragraph",
        text: "Electricity and internet are on 24 hours a day in every apartment. You can work, charge your phone and use the AC at any time, day or night.",
      },
      { _type: "heading", text: "Internet" },
      {
        _type: "paragraph",
        text: "The internet is always on. If it stops working, send us a message on WhatsApp and we will check it.",
      },
      { _type: "heading", text: "Hot water" },
      {
        _type: "paragraph",
        text: "Every apartment has a water heater. Switch it on a few minutes before you bathe. Switch it off when you finish.",
      },
      { _type: "heading", text: "AC" },
      {
        _type: "paragraph",
        text: "If you don't know what number to use, try 24. Please switch off the AC when you go out.",
      },
      { _type: "heading", text: "Kitchen and washing machine" },
      {
        _type: "paragraph",
        text: "The mini flats and 2-bedroom apartments have a kitchen and a washing machine. Please clean the kitchen after you use it.",
      },
      {
        _type: "clip",
        clip: "kitchen",
        caption: "The kitchen in one of our mini flats: gas cooker, microwave, fridge and washing machine.",
      },
      { _type: "heading", text: "Locking the door" },
      {
        _type: "paragraph",
        text: "The front door has a smart lock. When you go out, check that the door has locked behind you and that the windows are closed.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
