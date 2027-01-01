import { Images } from "lucide-react";
import type { ReactNode } from "react";

/** The small "8 photos" label in the corner of a photo. */
export function PhotoCount({ children }: { children: ReactNode }) {
  return (
    <span className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-paper/95 px-2.5 py-1 text-[0.8125rem] text-ink">
      <Images aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
      {children}
    </span>
  );
}
