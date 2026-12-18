// Shapes the admin reads. Sample data now (lib/admin/demo.ts), Neon tables later.

export type BookingStatus = "confirmed" | "awaiting-payment" | "cancelled";
export type BookingSource = "website" | "whatsapp" | "airbnb";

export type AdminBooking = {
  ref: string;
  apartment: string;
  /** `yyyy-mm-dd`; `checkOut` is exclusive. */
  checkIn: string;
  checkOut: string;
  /** Airbnb's feed doesn't say how many guests. */
  guests?: number;
  source: BookingSource;
  status: BookingStatus;
  /** Airbnb's calendar feed carries no guest details, so Airbnb stays have none. */
  guest?: { name: string; phone: string; email?: string };
  total?: number;
  paid?: number;
  /** Paystack reference, once phase 2 payments are on. */
  paymentRef?: string;
  createdAt: string;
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
