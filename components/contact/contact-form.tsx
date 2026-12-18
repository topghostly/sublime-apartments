"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";

// Views-only phase: the form does not send anywhere yet (Resend comes later).
export function ContactForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get("name");
    setSentTo(typeof name === "string" && name.trim() ? name.trim().split(" ")[0] : "there");
  };

  if (sentTo) {
    return (
      <div role="status" className="bg-surface p-8">
        <div className="flex items-start justify-between">
          <Check aria-hidden="true" strokeWidth={1.5} className="size-6" />
          <LogoMark className="h-10 w-auto text-ink/15" />
        </div>
        <p className="mt-6 text-h3">Thanks, {sentTo}.</p>
        <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
          This preview of the site does not send messages yet. For a quick answer, message us on WhatsApp.
        </p>
      </div>
    );
  }

  const field =
    "w-full rounded-[2px] bg-paper px-4 py-3.5 text-[1rem] shadow-[inset_0_0_0_1px_var(--color-line)] outline-none transition-shadow placeholder:text-muted/70 focus:shadow-[inset_0_0_0_1px_var(--color-ink)]";
  const label = "mb-2 block text-[0.875rem] text-muted";

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="name" className={label}>
          Name
        </label>
        <input id="name" name="name" required autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor="phone" className={label}>
          Phone or WhatsApp
        </label>
        <input id="phone" name="phone" type="tel" autoComplete="tel" className={field} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="email" className={label}>
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={field} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="message" className={label}>
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder="Your dates, how many guests, and anything we should know."
          className={`${field} resize-y`}
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" size="lg">
          Send message
        </Button>
      </div>
    </form>
  );
}
