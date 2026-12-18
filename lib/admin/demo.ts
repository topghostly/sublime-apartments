import type { AdminBooking, Block, Enquiry, TeamMember } from "./types";

// Sample data for the admin preview. Names, phones and emails are made up.
// The booked nights match `booked` in content/apartments.ts so the public calendar agrees.

export const demoBookings: AdminBooking[] = [
  {
    ref: "SA-2398",
    apartment: "the-residence",
    checkIn: "2026-12-05",
    checkOut: "2026-12-08",
    guests: 2,
    source: "whatsapp",
    status: "confirmed",
    guest: { name: "Emeka Nwosu", phone: "+234 803 000 0101", email: "emeka@example.com" },
    total: 470_000,
    paid: 470_000,
    createdAt: "2026-11-21T14:02:00Z",
  },
  {
    ref: "SA-2402",
    apartment: "the-residence",
    checkIn: "2026-12-10",
    checkOut: "2026-12-12",
    guests: 1,
    source: "website",
    status: "cancelled",
    guest: { name: "Ifeoma Eze", phone: "+234 805 000 0102", email: "ifeoma@example.com" },
    total: 320_000,
    paid: 0,
    createdAt: "2026-12-01T09:40:00Z",
    note: "Trip moved to January. Said she would book again.",
  },
  {
    ref: "SA-2408",
    apartment: "the-residence",
    checkIn: "2026-12-16",
    checkOut: "2026-12-20",
    guests: 2,
    source: "website",
    status: "confirmed",
    guest: { name: "Chidinma Okeke", phone: "+234 802 000 0103", email: "chidinma@example.com" },
    total: 620_000,
    paid: 620_000,
    paymentRef: "T849201736",
    createdAt: "2026-12-04T18:22:00Z",
    note: "Arriving late on the 16th. Asked for an airport pickup.",
  },
  {
    ref: "SA-2411",
    apartment: "the-residence",
    checkIn: "2026-12-24",
    checkOut: "2026-12-28",
    source: "airbnb",
    status: "confirmed",
    createdAt: "2026-12-06T11:15:00Z",
  },
  {
    ref: "SA-2413",
    apartment: "the-residence",
    checkIn: "2026-12-31",
    checkOut: "2027-01-03",
    guests: 4,
    source: "whatsapp",
    status: "awaiting-payment",
    guest: { name: "Tunde Bakare", phone: "+234 806 000 0104" },
    total: 470_000,
    paid: 200_000,
    createdAt: "2026-12-12T20:31:00Z",
    note: "Paid a deposit by transfer. Balance due before New Year's Eve.",
  },
  {
    ref: "SA-2415",
    apartment: "the-residence",
    checkIn: "2027-01-15",
    checkOut: "2027-01-18",
    guests: 2,
    source: "website",
    status: "confirmed",
    guest: { name: "Folake Adeyemi", phone: "+234 809 000 0105", email: "folake@example.com" },
    total: 470_000,
    paid: 470_000,
    paymentRef: "T851104982",
    createdAt: "2026-12-14T08:47:00Z",
  },
  {
    ref: "SA-2419",
    apartment: "the-residence",
    checkIn: "2027-02-06",
    checkOut: "2027-02-09",
    source: "airbnb",
    status: "confirmed",
    createdAt: "2026-12-16T16:03:00Z",
  },
];

export const demoBlocks: Block[] = [
  {
    id: "blk-1",
    apartment: "the-residence",
    from: "2027-01-08",
    to: "2027-01-10",
    reason: "Maintenance",
    note: "Air conditioning service and deep clean.",
  },
];

export const demoEnquiries: Enquiry[] = [
  {
    id: "enq-104",
    name: "Kemi Adebayo",
    phone: "+234 807 000 0201",
    email: "kemi@example.com",
    checkIn: "2027-01-22",
    checkOut: "2027-01-26",
    guests: 3,
    message:
      "Hello, is the apartment free for these dates? We are three adults coming for a wedding in Ikoyi. Do you offer an airport pickup?",
    receivedAt: "2026-12-18T08:14:00Z",
    status: "new",
  },
  {
    id: "enq-103",
    name: "David Mensah",
    phone: "+233 24 000 0202",
    message:
      "I'm in Lagos for two weeks of work in February. Do you give a discount for longer stays, and is the internet good enough for video calls?",
    receivedAt: "2026-12-17T19:05:00Z",
    status: "new",
  },
  {
    id: "enq-102",
    name: "Aisha Bello",
    phone: "+234 808 000 0203",
    email: "aisha@example.com",
    checkIn: "2026-12-24",
    checkOut: "2026-12-27",
    guests: 2,
    message: "Hi, any chance of Christmas? Two of us.",
    receivedAt: "2026-12-15T12:30:00Z",
    status: "replied",
  },
  {
    id: "enq-101",
    name: "Samuel Okafor",
    phone: "+234 810 000 0204",
    message: "Can I park two cars?",
    receivedAt: "2026-12-09T10:02:00Z",
    status: "closed",
  },
];

export const demoTeam: TeamMember[] = [
  {
    id: "u-1",
    name: "Owner",
    email: "admin@sublimeapartments.ng",
    status: "active",
    passkeys: [
      { id: "pk-1", device: "iPhone", addedAt: "2026-12-02", lastUsedAt: "2026-12-18" },
      { id: "pk-2", device: "MacBook", addedAt: "2026-12-02", lastUsedAt: "2026-12-15" },
    ],
    lastSignInAt: "2026-12-18T07:50:00Z",
  },
  {
    id: "u-2",
    name: "Developer",
    email: "developer@sublimeapartments.ng",
    status: "active",
    passkeys: [{ id: "pk-3", device: "Android phone", addedAt: "2026-12-01", lastUsedAt: "2026-12-17" }],
    lastSignInAt: "2026-12-17T21:12:00Z",
  },
  {
    id: "u-3",
    name: "Blessing",
    email: "blessing@example.com",
    status: "invited",
    passkeys: [],
  },
];

/** The person signed in to the preview. */
export const demoUser = demoTeam[0];
