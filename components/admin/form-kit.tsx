"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  startTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import type { FormState } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

const idle: FormState = { status: "idle" };

/**
 * Wraps a server action. Submits through a transition instead of the form's
 * `action` prop, so React doesn't clear the fields when the server sends errors back.
 */
export function useFormAction(action: Action) {
  const [state, dispatch, pending] = useActionState(action, idle);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => dispatch(data));
  };

  // After a failed save, move focus to the first field that needs fixing.
  useEffect(() => {
    if (state.status === "error" && state.errors) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    }
  }, [state]);

  return { state, pending, onSubmit, formRef };
}

export const inputClass =
  "w-full rounded-[2px] bg-paper px-3.5 py-3 text-[0.9375rem] shadow-[inset_0_0_0_1px_var(--color-line)] outline-none transition-shadow placeholder:text-muted/70 focus:shadow-[inset_0_0_0_1px_var(--color-ink)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--color-bad)]";

export function Field({
  label,
  name,
  hint,
  error,
  className = "",
  children,
}: {
  label: string;
  name: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-2 block text-[0.875rem]">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="mt-2 text-[0.8125rem] text-bad">
          {error}
        </p>
      ) : (
        hint && <p className="mt-2 text-[0.8125rem] leading-[1.5] text-muted">{hint}</p>
      )}
    </div>
  );
}

/** Props that tie an input to its error message. */
export const invalidProps = (name: string, error?: string) =>
  error ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};

export function FormMessage({ state, className = "" }: { state: FormState; className?: string }) {
  if (state.status === "idle" || !state.message) return <div role="status" className="sr-only" />;
  const isError = state.status === "error";
  const Icon = isError ? CircleAlert : CircleCheck;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex gap-3 p-4 text-[0.9375rem] leading-[1.5] ${isError ? "bg-bad/8 text-bad" : "bg-ok/8"} ${className}`}
    >
      <Icon aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-[1.125rem] shrink-0" />
      <div className="min-w-0">
        <p>{state.message}</p>
        {state.detail && <CopyLine text={state.detail} />}
      </div>
    </div>
  );
}

export function CopyLine({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <code className="min-w-0 bg-paper px-2.5 py-1.5 text-[0.8125rem] break-all text-ink shadow-[inset_0_0_0_1px_var(--color-line)]">
        {text}
      </code>
      <button
        type="button"
        onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true))}
        className="text-[0.875rem] text-ink underline decoration-1 underline-offset-4 hover:no-underline"
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}

export function SubmitButton({
  pending,
  children,
  pendingLabel = "Saving",
}: {
  pending: boolean;
  children: ReactNode;
  pendingLabel?: string;
}) {
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? `${pendingLabel}…` : children}
    </Button>
  );
}
