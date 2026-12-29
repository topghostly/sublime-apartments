import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of stay"
      updated="29 December 2026"
      sections={[
        {
          heading: "Booking",
          text: "A booking is confirmed once we have received payment, seen a valid means of identification and sent you a written confirmation. Until then, dates are held but not guaranteed.",
        },
        {
          heading: "Check-in and check-out",
          text: "Check-in is from 2pm on the day you arrive, and check-out is by 12 noon. Leaving after 12 noon is charged as a full extra day.",
        },
        {
          heading: "Security deposit",
          text: "We hold a refundable security deposit for each stay. Tell the house manager at least 30 minutes before you check out, so they can inspect the apartment. If you don't, the deposit may be kept.",
        },
        {
          heading: "Damage",
          text: "Any damage to any part of the apartment is paid for in full before you leave.",
        },
        {
          heading: "Cancellations",
          text: "Our cancellation policy matches the one on our other booking channels and is confirmed in writing when you book.",
        },
        {
          heading: "Guests",
          text: "Only the guests registered with us may stay: up to two in the single room or a mini flat, and up to four in a two-bedroom apartment.",
        },
        {
          heading: "Pets",
          text: "No pets or animals are allowed in the apartment for any reason. If one is found, the booking ends without a refund.",
        },
      ]}
    />
  );
}
