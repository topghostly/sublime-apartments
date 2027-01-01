"use client";

import { LoadError } from "@/components/load-error";

export default function SiteError({ retry }: { error: unknown; retry: () => void }) {
  return <LoadError retry={retry} home={{ href: "/contact", label: "Call or message us" }} />;
}
