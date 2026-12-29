"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type PopoverProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Desktop alignment under the trigger row. */
  align?: "start" | "end";
  /** Desktop: open below the trigger, or above it when there's no room underneath. */
  side?: "bottom" | "top";
  className?: string;
};

/**
 * Dropdown panel on desktop, bottom sheet on phones.
 * Closes on outside click and Escape.
 */
export function Popover({
  open,
  onClose,
  title,
  children,
  footer,
  align = "start",
  side = "bottom",
  className = "",
}: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        ref.current &&
        !ref.current.contains(target) &&
        !(target as Element).closest?.("[data-popover-trigger]")
      ) {
        onClose();
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 z-40 bg-ink/40 md:hidden" />
      <div
        ref={ref}
        role="dialog"
        aria-label={title}
        className={[
          "fixed inset-x-0 bottom-0 z-50 max-h-[88svh] overflow-y-auto bg-paper text-ink",
          "md:absolute md:inset-x-auto md:max-h-none md:overflow-visible md:shadow-[0_24px_60px_-20px_rgb(0_0_0/0.28),0_0_0_1px_var(--color-line)]",
          side === "top"
            ? "md:top-auto md:bottom-[calc(100%+8px)]"
            : "md:top-[calc(100%+8px)] md:bottom-auto",
          align === "end" ? "md:right-0" : "md:left-0",
          className,
        ].join(" ")}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4 md:hidden">
          <p className="font-medium">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 place-items-center"
          >
            <X strokeWidth={1.5} className="size-5" />
          </button>
        </div>
        <div className="p-5 md:p-6">{children}</div>
        {footer && <div className="border-t border-line px-5 py-4 md:px-6">{footer}</div>}
      </div>
    </>
  );
}
