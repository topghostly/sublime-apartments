"use client";

import { useState, type ReactNode } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Starts a passkey ceremony. Connected: fetch options from the server, call
 * `startAuthentication` or `startRegistration` from @simplewebauthn/browser, then
 * post the result back for verification. In the preview it explains what would happen.
 */
export function PasskeyButton({
  children,
  previewNote,
  after,
}: {
  children: ReactNode;
  previewNote: string;
  /** Shown under the note, such as a link into the preview. */
  after?: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <Button type="button" icon={KeyRound} className="w-full" onClick={() => setShown(true)}>
        {children}
      </Button>
      <div role="status">
        {shown && (
          <div className="mt-4 bg-surface p-4 text-[0.9375rem] leading-[1.55]">
            <p>{previewNote}</p>
            {after && <div className="mt-3">{after}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
