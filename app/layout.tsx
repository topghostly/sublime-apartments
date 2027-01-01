import type { Metadata, Viewport } from "next";
import { haas } from "./fonts";
import { logoIcons } from "@/components/logo";
import { site } from "@/content/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Sublime Apartments | Shortlet apartments in Oba Ile, Akure",
    template: "%s | Sublime Apartments",
  },
  description: site.description,
  icons: logoIcons,
  alternates: { types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: `${site.name} blog` }] } },
  openGraph: {
    siteName: site.name,
    locale: "en_NG",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the intro script sets data-intro on <html> before React hydrates.
    <html lang="en-NG" className={`${haas.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-[60] bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
