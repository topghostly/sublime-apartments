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

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  cover: Img;
  date: string;
  readMinutes: number;
  body: { heading?: string; text: string }[];
};
