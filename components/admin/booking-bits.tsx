import type { AdminBooking } from "@/lib/admin/types";
import { getApartment } from "@/content/apartments";

export const guestName = (b: AdminBooking) => b.guest?.name ?? "Airbnb guest";

export const apartmentName = (slug: string) => getApartment(slug)?.name ?? slug;

export const sourceLabel: Record<AdminBooking["source"], string> = {
  website: "Website",
  whatsapp: "WhatsApp",
  airbnb: "Airbnb",
};

/** Digits only, for wa.me and tel: links. */
export const digits = (phone: string) => phone.replace(/\D/g, "");
