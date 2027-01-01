"use client";

import { LoadError } from "@/components/load-error";

/**
 * Covers sign-in and the panel's own layout, which checks who is signed in before any page
 * shows. An error page never catches the layout beside it, so (panel)/error.tsx can't do this.
 */
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return <LoadError retry={retry} home={{ href: "/admin", label: "Go to the overview" }} />;
}
