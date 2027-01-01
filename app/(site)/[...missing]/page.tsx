import { notFound } from "next/navigation";

// Nothing links here, so there is no quick page change for Next.js to check in development.
export const instant = false;

// Sends unmatched public URLs to (site)/not-found.tsx, inside the site layout.
export default function Missing() {
  notFound();
}
