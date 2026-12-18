"use client";

import type { ReactNode } from "react";
import { quickAction } from "@/app/admin/actions";
import { useFormAction } from "./form-kit";

/** A one-click admin action (mark replied, cancel, remove). Shows its result under the button. */
export function QuickAction({
  label,
  done,
  icon,
  tone = "default",
  confirm,
}: {
  label: string;
  /** What the connected version would report, e.g. "Marked as replied." */
  done: string;
  /** An icon element, e.g. `<XCircle />`. Elements (not components) can cross from server pages. */
  icon?: ReactNode;
  tone?: "default" | "danger";
  /** Ask before doing something that can't be undone. */
  confirm?: string;
}) {
  const { state, pending, onSubmit } = useFormAction(quickAction);
  return (
    <form
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) return e.preventDefault();
        onSubmit(e);
      }}
      className="contents"
    >
      <input type="hidden" name="done" value={done} />
      <div className="flex flex-col items-start gap-1.5">
        <button
          type="submit"
          disabled={pending}
          className={`inline-flex h-10 items-center gap-2 rounded-[2px] px-3.5 text-[0.9375rem] shadow-[inset_0_0_0_1px_var(--color-line)] transition-[box-shadow,transform] duration-300 ease-out-quart hover:shadow-[inset_0_0_0_1px_currentColor] active:scale-[0.98] disabled:opacity-50 ${tone === "danger" ? "text-bad" : "text-ink"}`}
        >
          {icon && (
            <span aria-hidden="true" className="[&>svg]:size-4 [&>svg]:stroke-[1.5]">
              {icon}
            </span>
          )}
          {label}
        </button>
        <p role="status" className="max-w-[32ch] text-[0.8125rem] leading-[1.4] text-muted">
          {state.status === "preview" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}
