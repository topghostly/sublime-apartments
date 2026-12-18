import { notFound } from "next/navigation";

// Sends unmatched public URLs to (site)/not-found.tsx, inside the site layout.
export default function Missing() {
  notFound();
}
