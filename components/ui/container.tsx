import type { ComponentPropsWithoutRef } from "react";

/** Page-width wrapper: 1600px max, 20 / 40 / 64px side padding. */
export function Container({ className = "", ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-[1600px] px-5 md:px-10 lg:px-16 ${className}`}
      {...props}
    />
  );
}
