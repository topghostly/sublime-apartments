"use server";

import { z } from "zod";
import { db, schema } from "@/lib/db";

// The contact form. Messages land in the admin's Enquiries, where the team replies on WhatsApp.

export type EnquiryState =
  | { status: "idle" }
  | { status: "sent"; name: string }
  | { status: "error"; message: string; errors?: Record<string, string> };

const enquirySchema = z.object({
  name: z.string().trim().min(1, "Add your name.").max(80, "Keep your name under 80 characters."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,20}$/, "Add a phone or WhatsApp number, like +234 803 000 0000."),
  email: z.union([z.literal(""), z.email("Check the email address.")]).optional(),
  message: z
    .string()
    .trim()
    .min(5, "Tell us a little about your stay.")
    .max(2000, "Keep the message under 2000 characters."),
});

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  // A field people never see. Bots fill it in; pretend it worked and drop it.
  if (String(form.get("company") ?? "")) return { status: "sent", name: "there" };

  const parsed = enquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: "A few details need fixing.", errors };
  }
  const { name, phone, email, message } = parsed.data;
  try {
    await db.insert(schema.enquiries).values({ name, phone, email: email || null, message });
  } catch {
    return {
      status: "error",
      message: "Your message didn't send. Please try again, or message us on WhatsApp.",
    };
  }
  return { status: "sent", name: name.split(" ")[0] };
}
