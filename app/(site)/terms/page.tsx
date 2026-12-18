import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of stay"
      updated="18 December 2026"
      sections={[
        {
          heading: "Booking",
          text: "A booking is confirmed once we have received payment and sent you a written confirmation. Until then, dates are held but not guaranteed.",
        },
        {
          heading: "Check-in and check-out",
          text: "Check-in is from 2pm and check-out is by 12 noon. Early check-in or late check-out depends on the bookings either side of yours; ask and we will do our best.",
        },
        {
          heading: "Caution deposit",
          text: "We hold a refundable caution deposit for each stay and return it within 48 hours of check-out, less the cost of any damage beyond normal use.",
        },
        {
          heading: "Cancellations",
          text: "Our cancellation policy matches the one on our other booking channels and is confirmed in writing when you book.",
        },
        {
          heading: "House rules",
          text: "No parties or events, no smoking indoors, and no more overnight guests than booked. Breaking these rules may end the stay without a refund.",
        },
      ]}
    />
  );
}
