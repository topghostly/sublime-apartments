"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { Check, CircleAlert } from "lucide-react";
import { sendEnquiry, type EnquiryState } from "@/app/(site)/contact/actions";
import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";

const idle: EnquiryState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendEnquiry, idle);
  // Submit through a transition so a message with an error isn't cleared from the form.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  if (state.status === "sent") {
    return (
      <div role="status" className="bg-surface p-8">
        <div className="flex items-start justify-between">
          <Check aria-hidden="true" strokeWidth={1.5} className="size-6" />
          <LogoMark className="h-8 w-auto text-ink/15" />
        </div>
        <p className="mt-6 text-h3">Thank you, {state.name}.</p>
        <p className="mt-3 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">
          We have received your message. We will reply on WhatsApp.
        </p>
      </div>
    );
  }

  const errors = state.status === "error" ? (state.errors ?? {}) : {};
  const field =
    "w-full rounded-[2px] bg-paper px-4 py-3.5 text-[1rem] shadow-[inset_0_0_0_1px_var(--color-line)] outline-none transition-shadow placeholder:text-muted/70 focus:shadow-[inset_0_0_0_1px_var(--color-ink)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--color-bad)]";
  const label = "mb-2 block text-[0.875rem] text-muted";
  const err = (name: string) =>
    errors[name] ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};
  const note = (name: string) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-2 text-[0.8125rem] text-bad">
        {errors[name]}
      </p>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid gap-5 sm:grid-cols-2">
      {/* Spam trap: hidden from people and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="name" className={label}>
          Name
        </label>
        <input id="name" name="name" required autoComplete="name" className={field} {...err("name")} />
        {note("name")}
      </div>
      <div>
        <label htmlFor="phone" className={label}>
          Phone or WhatsApp
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          className={field}
          {...err("phone")}
        />
        {note("phone")}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="email" className={label}>
          Email (you can leave this empty)
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={field}
          {...err("email")}
        />
        {note("email")}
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
          placeholder="The day you will come, the day you will leave, and how many people are coming."
          className={`${field} resize-y`}
          {...err("message")}
        />
        {note("message")}
      </div>
      {state.status === "error" && !Object.keys(errors).length && (
        <p role="alert" className="flex gap-3 bg-bad/8 p-4 text-[0.9375rem] text-bad sm:col-span-2">
          <CircleAlert aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-[1.125rem] shrink-0" />
          {state.message}
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" disabled={pending} aria-disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}
