import type { POST_QUERY_RESULT } from "@/sanity.types";
import type { ClipName } from "./videos";

export type Img = {
  src: string;
  alt: string;
  /** Object key in the photo bucket, for photos uploaded from the admin. */
  key?: string;
  /** CSS object-position: the focal point an editor picked in Sanity. */
  position?: string;
};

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
  | "concierge"
  | "lock"
  | "leaf";

export type Amenity = { icon: AmenityIcon; label: string };

/** One flat of an apartment type, such as Flat 3. `id` is absent before it is saved. */
export type Flat = { id?: string; name: string };

export type Apartment = {
  /** Database id; absent on the local sample in content/apartments.ts. */
  id?: string;
  slug: string;
  name: string;
  area: string;
  city: string;
  tagline: string;
  summary: string;
  description: string[];
  /** In kobo, like every amount. See lib/money.ts. */
  pricePerNight: number;
  cleaningFee: number;
  cautionFee: number;
  minNights: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  /** How many flats this listing has. Each booking takes one. */
  units: number;
  /** The flats themselves, in order. Admin only: the website gets the count. */
  flats?: Flat[];
  sizeSqm?: number;
  images: Img[];
  amenities: Amenity[];
  houseRules: string[];
  checkIn: string;
  checkOut: string;
  /** Airbnb calendar export link. Admin only. */
  icalUrl?: string;
  /** Shown on the website. */
  listed?: boolean;
  /** Retired in the admin: off the website, bookings kept. */
  archived?: boolean;
  /** Nights that can't be booked: every flat is taken by live bookings and blocks. */
  booked: DateRange[];
};

/** Block content for the guides, written in code. Blog posts use Sanity's portable text. */
export type BlogBlock =
  | { _type: "paragraph"; text: string }
  | { _type: "heading"; text: string }
  | { _type: "image"; src: string; alt: string; caption?: string }
  /** One of the short videos in content/videos.ts. */
  | { _type: "clip"; clip: ClipName; caption?: string }
  | { _type: "quote"; text: string; cite?: string }
  | { _type: "list"; items: string[] };

/** Evergreen notes for guests, written once in code. */
export type Guide = {
  slug: string;
  title: string;
  excerpt: string;
  cover: Img;
  section: "Before you come" | "While you are here";
  /** `yyyy-mm`: shown as "Updated December 2026". */
  updated: string;
  body: BlogBlock[];
};

/** A blog post as lists and cards show it. Written by the client in Sanity Studio. */
export type BlogPost = {
  /** Sanity document id, for "Edit" links into the Studio. */
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: Img;
  /** `yyyy-mm-dd` */
  publishedAt: string;
  author: string;
  /** Chosen or added by the writer in the admin. */
  category: string;
};

/** Portable text from the Studio: paragraphs, headings, quotes, lists and photos. */
export type PostBody = NonNullable<POST_QUERY_RESULT>["body"];

/** A whole post, for its own page. */
export type BlogArticle = BlogPost & {
  body: PostBody;
  /** 1200x630 JPEG for link previews. */
  ogImage: string;
};
