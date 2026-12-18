// Shaped like the future Sanity schemas (handoff v2, section 3).

export type Img = { src: string; alt: string };

/** ISO calendar dates, `yyyy-mm-dd`. `to` is the check-out day and is exclusive. */
export type DateRange = { from: string; to: string };

export type AmenityIcon =
  | "wifi"
  | "power"
  | "shield"
  | "car"
  | "kitchen"
  | "snowflake"
  | "tv"
  | "desk"
  | "sparkles"
  | "washer"
  | "droplets"
  | "concierge";

export type Amenity = { icon: AmenityIcon; label: string };

export type Apartment = {
  slug: string;
  name: string;
  area: string;
  city: string;
  tagline: string;
  summary: string;
  description: string[];
  pricePerNight: number;
  cleaningFee: number;
  cautionFee: number;
  minNights: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  sizeSqm: number;
  images: Img[];
  amenities: Amenity[];
  houseRules: string[];
  checkIn: string;
  checkOut: string;
  /** Demo bookings until the Airbnb iCal feed is wired up. */
  booked: DateRange[];
};

/** Block content, shaped like Sanity portable text so the swap is mechanical. */
export type BlogBlock =
  | { _type: "paragraph"; text: string }
  | { _type: "heading"; text: string }
  | { _type: "image"; src: string; alt: string; caption?: string }
  | { _type: "quote"; text: string; cite?: string }
  | { _type: "list"; items: string[] };

/** Evergreen notes for guests, written once in code. */
export type Guide = {
  slug: string;
  title: string;
  excerpt: string;
  cover: Img;
  section: "Before you arrive" | "During your stay";
  /** `yyyy-mm`: shown as "Updated December 2026". */
  updated: string;
  body: BlogBlock[];
};

export type BlogCategory = "Lagos" | "Food" | "Hosting";

/** The client's posts. Local samples now, Sanity `post` documents later. */
export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  cover: Img;
  /** `yyyy-mm-dd` */
  publishedAt: string;
  author: string;
  category: BlogCategory;
  body: BlogBlock[];
};
