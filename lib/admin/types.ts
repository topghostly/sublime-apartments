// Shapes the admin reads, mapped from the Neon tables in lib/data/admin.ts.
// lib/admin/demo.ts holds the same shapes as fixtures for tests and the seed script.

export type BookingStatus = "confirmed" | "awaiting-payment" | "cancelled";
export type BookingSource = "website" | "whatsapp" | "phone" | "airbnb";

export type AdminBooking = {
  ref: string;
  /** Apartment slug. */
  apartment: string;
  apartmentName?: string;
  /** `yyyy-mm-dd`; `checkOut` is exclusive. */
  checkIn: string;
  checkOut: string;
  /** The flat the guest stays in. Missing until someone picks one, as for Airbnb stays. */
  unitId?: string;
  unitName?: string;
  /** Airbnb's feed doesn't say how many guests. */
  guests?: number;
  source: BookingSource;
  status: BookingStatus;
  /** Airbnb's calendar feed carries no guest details, so Airbnb stays have none. */
  guest?: { name: string; phone: string; email?: string };
  /** In kobo. Airbnb stays have none: Airbnb takes the payment. */
  total?: number;
  /** Sum of the booking's payments, in kobo. */
  paid: number;
  /** Unpaid bookings hold their dates until then (ISO time). Cleared once money comes in. */
  holdUntil?: string;
  /** The hold ran out with nothing paid: the dates are free again. Worked out by the database. */
  holdExpired?: boolean;
  createdAt: string;
  note?: string;
};

export type PaymentMethod = "transfer" | "cash" | "card" | "paystack";

export type Payment = {
  id: string;
  /** In kobo. */
  amount: number;
  method: PaymentMethod;
  reference?: string;
  receivedAt: string;
  recordedBy?: string;
  note?: string;
};

export type EnquiryStatus = "new" | "replied" | "closed";

export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  message: string;
  receivedAt: string;
  status: EnquiryStatus;
};

export const BLOCK_REASONS = ["Owner stay", "Maintenance", "Other"] as const;
export type BlockReason = (typeof BLOCK_REASONS)[number];

export type Block = {
  id: string;
  apartment: string;
  from: string;
  to: string;
  reason: BlockReason;
  /** The flat it takes off sale. The demo data names it; the database gives the id too. */
  unitId?: string;
  unitName: string;
  note?: string;
};

export type Passkey = { id: string; device: string; addedAt: string; lastUsedAt?: string };

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  status: "active" | "invited" | "disabled";
  passkeys: Passkey[];
  lastSignInAt?: string;
};
