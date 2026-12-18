"use server";

import type { z } from "zod";
import { demoBookings } from "@/lib/admin/demo";
import { apartmentSchema, blockSchema, clashingBooking, inviteSchema } from "@/lib/admin/schemas";
import { stayLabel } from "@/lib/admin/bookings";
import { site } from "@/content/site";

// Every admin form posts here. In the preview each action validates exactly as the
// connected version will, then answers "preview" instead of writing anything.
// Connecting = replacing each `preview(...)` with the database or Sanity write.

export type FormState = {
  status: "idle" | "error" | "preview";
  message?: string;
  /** First problem per field, keyed by field name (`photos.0.alt` for nested ones). */
  errors?: Record<string, string>;
  /** Extra result to show, such as a setup link. */
  detail?: string;
};

const NOT_SAVED = "This is a preview, so nothing was saved.";

const preview = (message: string, detail?: string): FormState => ({
  status: "preview",
  message: `${message} ${NOT_SAVED}`,
  detail,
});

function invalid(error: z.ZodError): FormState {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    errors[key] ??= issue.message;
  }
  return { status: "error", message: "Some details need fixing. They are marked in red.", errors };
}

export async function saveApartment(_: FormState, form: FormData): Promise<FormState> {
  let photos: unknown = [];
  try {
    photos = JSON.parse(String(form.get("photos") ?? "[]"));
  } catch {}
  const parsed = apartmentSchema.safeParse({
    ...Object.fromEntries(form),
    amenities: form.getAll("amenities"),
    houseRules: form.getAll("houseRules").filter((r) => String(r).trim()),
    photos,
  });
  if (!parsed.success) return invalid(parsed.error);
  // Connected: upload photos to Sanity, create or update the apartment document,
  // and keep `icalUrl` in Neon (Sanity Free datasets are public).
  const editing = form.get("mode") === "edit";
  return preview(`${parsed.data.name} passed every check and would be ${editing ? "updated" : "added"}.`);
}

export async function blockDates(_: FormState, form: FormData): Promise<FormState> {
  const parsed = blockSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const clash = clashingBooking(parsed.data, demoBookings);
  if (clash) {
    return {
      status: "error",
      message: `Those dates overlap booking ${clash.ref} (${stayLabel(clash.checkIn, clash.checkOut)}). Pick other nights.`,
    };
  }
  // Connected: insert into `blocks` in Neon; the public calendar and the .ics feed pick it up.
  return preview(
    `${stayLabel(parsed.data.from, parsed.data.to)} would be blocked for ${parsed.data.reason.toLowerCase()}.`,
  );
}

export async function invitePerson(_: FormState, form: FormData): Promise<FormState> {
  const parsed = inviteSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  // Connected: create the user, store a hashed one-time token (24 hours), return the link.
  const first = parsed.data.name.split(" ")[0];
  return preview(
    `${first} would get a setup link. Send it on WhatsApp: it works once and expires in 24 hours.`,
    `${site.url}/admin/setup/sample-link-for-${first.toLowerCase()}`,
  );
}

export async function masterKeySignIn(_: FormState, form: FormData): Promise<FormState> {
  const key = String(form.get("key") ?? "");
  if (key.length < 32)
    return { status: "error", errors: { key: "The master key is at least 32 characters." } };
  // Connected: compare against ADMIN_MASTER_KEY_HASH, rate-limit, alert on Telegram, start a session.
  return preview("The key would be checked and the developer alerted on Telegram.");
}

/** For one-click actions (mark replied, cancel, remove a block, disable someone). */
export async function quickAction(_: FormState, form: FormData): Promise<FormState> {
  return preview(String(form.get("done") ?? "Done."));
}
