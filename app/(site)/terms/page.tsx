import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of your stay"
      updated="1 January 2027"
      sections={[
        {
          heading: "Booking",
          text: "Your booking is confirmed when we have received your payment, seen your valid ID and sent you a message that says it is confirmed. Before that, we keep the dates for you, but they are not guaranteed.",
        },
        {
          heading: "Coming and leaving",
          text: "You can come in from 2pm on your first day. You leave by 12 noon on your last day. If you leave after 12 noon, you pay for one more full day.",
        },
        {
          heading: "Caution fee",
          text: "You pay a caution fee (security deposit) for each stay, and we give it back if nothing is damaged. Tell the house manager at least 30 minutes before you leave, so they can check the apartment. If you don't tell them, we may keep the caution fee.",
        },
        {
          heading: "Damage",
          text: "If you damage any part of the apartment, you pay for it in full before you leave.",
        },
        {
          heading: "If you cancel",
          text: "Our rules for cancelling are the same as on the other places where you can book us. We send them to you in writing when you book.",
        },
        {
          heading: "Guests",
          text: "Only the people you told us about can stay: up to 2 in the single room or a mini flat, and up to 4 in a 2-bedroom apartment.",
        },
        {
          heading: "Pets",
          text: "No pets or animals for any reason. If we find one, your booking ends and we will not return your money.",
        },
      ]}
    />
  );
}
