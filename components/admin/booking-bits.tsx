import type { AdminBooking, PaymentMethod } from "@/lib/admin/types";

export const guestName = (b: AdminBooking) => b.guest?.name ?? "Airbnb guest";

export const apartmentName = (b: AdminBooking) => b.apartmentName ?? b.apartment;

/** "2-Bedroom Apartment, Flat 3", or just the apartment until a flat is chosen. */
export const placeName = (b: AdminBooking) => `${apartmentName(b)}${b.unitName ? `, ${b.unitName}` : ""}`;

/** A live stay still to come that no one has given a flat yet. */
export const needsFlat = (b: AdminBooking, today: string) =>
  !b.unitId && b.status !== "cancelled" && !b.holdExpired && b.checkOut > today;

export const sourceLabel: Record<AdminBooking["source"], string> = {
  website: "Website",
  whatsapp: "WhatsApp",
  phone: "Phone call",
  airbnb: "Airbnb",
};

export const methodLabel: Record<PaymentMethod, string> = {
  transfer: "Bank transfer",
  cash: "Cash",
  card: "Card (POS)",
  paystack: "Paystack",
};

/** Digits only, for wa.me and tel: links. */
export const digits = (phone: string) => phone.replace(/\D/g, "");
