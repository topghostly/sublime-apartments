"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Link2, MessageCircle, Share } from "lucide-react";
import { shareLinks } from "@/lib/blog";

const noop = () => () => {};
const hasNativeShare = () => typeof navigator.share === "function";

const item =
  "inline-flex h-10 items-center gap-2 rounded-[2px] px-3.5 text-[0.9375rem] shadow-[inset_0_0_0_1px_var(--color-line)] transition-[box-shadow,transform] duration-300 ease-out-quart hover:shadow-[inset_0_0_0_1px_var(--color-ink)] active:scale-[0.98]";

/** Share row for a post: the phone's share sheet where there is one, then the usual places. */
export function ShareBar({ url, title }: { url: string; title: string }) {
  const native = useSyncExternalStore(noop, hasNativeShare, () => false);
  const [copied, setCopied] = useState(false);
  const links = shareLinks(url, title);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {native && (
        <button
          type="button"
          onClick={() => navigator.share({ title, url }).catch(() => {})}
          className={`${item} bg-ink text-paper shadow-none hover:shadow-none`}
        >
          <Share aria-hidden="true" strokeWidth={1.5} className="size-4" />
          Share
        </button>
      )}
      <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" className={item}>
        <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4" />
        WhatsApp
      </a>
      <a href={links.x} target="_blank" rel="noopener noreferrer" className={item}>
        X
      </a>
      <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={item}>
        LinkedIn
      </a>
      <button type="button" onClick={copy} className={item}>
        {copied ? (
          <Check aria-hidden="true" strokeWidth={1.5} className="size-4" />
        ) : (
          <Link2 aria-hidden="true" strokeWidth={1.5} className="size-4" />
        )}
        <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
      </button>
    </div>
  );
}
