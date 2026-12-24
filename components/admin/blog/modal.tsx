"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** A small modal, rendered outside the editor so its fields don't fight the text cursor. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] bg-paper p-0 text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.35)] backdrop:bg-ink/40"
    >
      <div className="p-6">
        <h2 className="text-[1.125rem] font-medium">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </dialog>,
    document.body,
  );
}
