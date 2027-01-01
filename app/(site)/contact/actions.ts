"use server";

import { z } from "zod";
import { db, schema } from "@/lib/db";

// The contact form. Messages land in the admin's Enquiries, where the team replies on WhatsApp.

export type EnquiryState =
  | { status: "idle" }
  | { status: "sent"; name: string }
  | { status: "error"; message: string; errors?: Record<string, string> };

const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please write your name.")
    .max(80, "This name is too long. Please write a shorter one."),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,20}$/, "Please write your phone or WhatsApp number, like 0803 000 0000."),
  email: z.union([z.literal(""), z.email("This email address is not correct. Please check it.")]).optional(),
  message: z
    .string()
    .trim()
    .min(5, "Please write your message.")
    .max(2000, "Your message is too long. Please make it shorter."),
});

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  // A field people never see. Bots fill it in; pretend it worked and drop it.
  if (String(form.get("company") ?? "")) return { status: "sent", name: "there" };

  const parsed = enquirySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { status: "error", message: "Please check what you wrote above.", errors };
  }
  const { name, phone, email, message } = parsed.data;
  try {
    await db.insert(schema.enquiries).values({ name, phone, email: email || null, message });
  } catch {
    return {
      status: "error",
      message: "Your message did not go. Please try again, or message us on WhatsApp.",
    };
  }
  return { status: "sent", name: name.split(" ")[0] };
}
