import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Privacy", robots: { index: false } };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated="18 December 2026"
      sections={[
        {
          heading: "What we collect",
          text: "When you enquire or book, we keep your name, phone number, email address, the dates of your stay and the number of guests. At check-in we see a government photo ID to confirm who is staying.",
        },
        {
          heading: "Why we collect it",
          text: "Only to manage your booking: to confirm dates, send check-in details, take payment and contact you during your stay.",
        },
        {
          heading: "Who we share it with",
          text: "We do not sell your details. We share only what is needed with the services that run the booking, such as our payment provider and email service.",
        },
        {
          heading: "How long we keep it",
          text: "We keep booking records for as long as Nigerian law requires for tax and accounting, then delete them.",
        },
        {
          heading: "Your rights",
          text: "Under the Nigeria Data Protection Act you can ask to see, correct or delete the personal data we hold about you. Email us and we will reply within 30 days.",
        },
      ]}
    />
  );
}
