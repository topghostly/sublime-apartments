import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy", robots: { index: false } };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated="1 January 2027"
      sections={[
        {
          heading: "What we ask you for",
          text: "When you send us a message or book, we keep your name, phone number, email address, your dates and the number of people coming. To confirm a booking, we also ask to see a valid ID.",
        },
        {
          heading: "Why we ask for it",
          text: "We use it only for your booking: to confirm your dates, tell you how to come in, take your payment and reach you while you are here.",
        },
        {
          heading: "Who else sees it",
          text: "We do not sell your details. We share only what is needed with the companies that help us with bookings, like the ones that handle payment and email.",
        },
        {
          heading: "How long we keep it",
          text: "We keep booking records for as long as Nigerian law says we must, for tax and accounts. After that, we delete them.",
        },
        {
          heading: "Your rights",
          text: "The Nigeria Data Protection Act gives you the right to see, correct or delete the details we keep about you. Email us at sublimeapartmentng@gmail.com, or message us on WhatsApp, and we will reply within 30 days.",
        },
      ]}
    />
  );
}
