import type { ComponentType } from "react";
// The logo the whole site uses, including the opening animation and the browser tab icon.
// "./logo-modern" is the black one. "./logo-real" is the client's own, in red and blue.
// Change this one line to switch. (The very first logo is kept, unused, in ./logo-chevron.)
import { logo } from "./logo-modern";

/** One logo, drawn for each place the site shows it. */
export type LogoSet = {
  /** Its folder of icons in public/brand. */
  name: "modern" | "real";
  /** The bar at the top of the website. `light` is white, for photos. */
  Header: ComponentType<{ light?: boolean }>;
  /** On the black footer. */
  Footer: ComponentType;
  /** Above the sign-in forms. */
  Card: ComponentType;
  /** Top of the admin menu, with the word "Admin". */
  Admin: ComponentType;
  /** Just the roofs and tower, in the current text colour: faint marks and placeholders. */
  Mark: ComponentType<{ className?: string }>;
  /** Builds itself in the opening animation. */
  Intro: ComponentType;
};

export const Logo: LogoSet = logo;
export const LogoMark = logo.Mark;

export const logoIcons = {
  icon: { url: `/brand/${logo.name}/icon.svg`, type: "image/svg+xml" },
  apple: `/brand/${logo.name}/apple-icon.png`,
};
