import "server-only";
import { headers } from "next/headers";

/**
 * Who passkeys belong to. A passkey only works on the domain it was made on, so set APP_URL
 * to the site's stable address (the Vercel production URL for the demo, then the real domain).
 * Locally it falls back to the request's own host, such as localhost:3000.
 */
export async function relyingParty() {
  let origin = process.env.APP_URL?.replace(/\/$/, "");
  if (!origin) {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
    const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    origin = `${proto}://${host}`;
  }
  return { rpName: "Sublime Apartments", rpID: new URL(origin).hostname, origin };
}

/** A readable name for the device a passkey was made on, from its browser. */
export function deviceName(userAgent: string | null): string {
  const ua = userAgent ?? "";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? "Android phone" : "Android tablet";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows computer";
  if (/CrOS/.test(ua)) return "Chromebook";
  if (/Linux/.test(ua)) return "Linux computer";
  return "Device";
}
