"use client";

import { useCallback, useState, type ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover } from "@/components/booking/popover";
import { site, whatsappHref } from "@/content/site";

type Props = {
  children: ReactNode;
  /** The guest's first message, such as a booking request with their dates. */
  message?: string;
  /** `button` is the site's Button; `link` is plain text with an icon, styled by `className`. */
  look?: "button" | "link";
  /** Leave the WhatsApp icon off, for a link inside a sentence. */
  icon?: boolean;
  variant?: "primary" | "light" | "outline";
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Fill the width of its container, like the booking card's button. */
  block?: boolean;
  align?: "start" | "end";
  side?: "bottom" | "top";
};

/**
 * Opens a chat on WhatsApp. The team has two WhatsApp lines, so this asks which one first:
 * a small menu on wide screens, a sheet from the bottom on phones.
 */
export function WhatsAppButton({
  children,
  message,
  look = "button",
  icon = true,
  variant,
  size,
  className = "",
  block = false,
  align = "start",
  side = "bottom",
}: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const trigger = {
    type: "button" as const,
    onClick: () => setOpen((o) => !o),
    "aria-expanded": open,
    "aria-haspopup": "dialog" as const,
    "data-popover-trigger": true,
  };

  return (
    <div className={`relative ${block ? "block" : "inline-block"}`}>
      {look === "link" ? (
        <button {...trigger} className={className}>
          {icon && <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-5" />}
          {children}
        </button>
      ) : (
        <Button
          {...trigger}
          variant={variant}
          size={size}
          icon={icon ? MessageCircle : undefined}
          className={className}
        >
          {children}
        </Button>
      )}
      <Popover
        open={open}
        onClose={close}
        title="Choose a WhatsApp number"
        align={align}
        side={side}
        className="md:w-80"
      >
        <p className="hidden font-medium md:block">Choose a WhatsApp number</p>
        <p className="text-[0.9375rem] leading-[1.5] text-muted md:mt-1">
          You can use any of the two. Both are ours.
        </p>
        <ul className="mt-4">
          {site.whatsapp.map((phone) => (
            <li key={phone} className="border-t border-line last:border-b">
              <a
                href={whatsappHref(phone, message)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
                className="flex items-center justify-between gap-4 py-4 text-[1.0625rem] tabular-nums transition-colors hover:text-ink/60"
              >
                {phone}
                <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-5 text-muted" />
              </a>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}
