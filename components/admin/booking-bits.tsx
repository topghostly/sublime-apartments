import type { AdminBooking, PaymentMethod } from "@/lib/admin/types";

export const guestName = (b: AdminBooking) => b.guest?.name ?? "Airbnb guest";

export const apartmentName = (b: AdminBooking) => b.apartmentName ?? b.apartment;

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
