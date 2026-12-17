import localFont from "next/font/local";

// Neue Haas Grotesk Display Pro. Needs a Monotype web licence before launch.
export const haas = localFont({
  src: [
    { path: "./fonts/NHaasGroteskDSPro-45Lt.woff2", weight: "300", style: "normal" },
    { path: "./fonts/NHaasGroteskDSPro-55Rg.woff2", weight: "400", style: "normal" },
    { path: "./fonts/NHaasGroteskDSPro-56It.woff2", weight: "400", style: "italic" },
    { path: "./fonts/NHaasGroteskDSPro-65Md.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-haas",
  display: "swap",
});
