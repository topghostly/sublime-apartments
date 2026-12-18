"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, KeyRound } from "lucide-react";
import { browserSupportsWebAuthn, startAuthentication, startRegistration } from "@simplewebauthn/browser";
import {
  addPasskeyOptions,
  addPasskeyVerify,
  setupOptions,
  setupVerify,
  signInOptions,
  signInVerify,
  type CeremonyResult,
} from "@/app/admin/auth-actions";
import { Button } from "@/components/ui/button";

type Mode = { kind: "sign-in" } | { kind: "setup"; token: string } | { kind: "add" };

/** What the browser says when someone closes the prompt or it times out. */
function friendly(err: unknown): string {
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "AbortError")
    return "The passkey prompt was closed. Try again when you're ready.";
  if (name === "InvalidStateError")
    return "This device already has a passkey for you. Sign in with it instead.";
  if (name === "SecurityError")
    return "Passkeys only work on the site's own address. Open the admin from there.";
  return "Something went wrong with the passkey. Try again.";
}

async function run(mode: Mode): Promise<CeremonyResult> {
  if (mode.kind === "sign-in") {
    const options = await signInOptions();
    return signInVerify(await startAuthentication({ optionsJSON: options }));
  }
  const res = mode.kind === "setup" ? await setupOptions(mode.token) : await addPasskeyOptions();
  if (!res.ok) return res;
  const credential = await startRegistration({ optionsJSON: res.options });
  return mode.kind === "setup" ? setupVerify(mode.token, credential) : addPasskeyVerify(credential);
}

/** Starts a passkey prompt (sign in, first setup, or another device) and reports the result. */
export function PasskeyButton({
  mode,
  children,
  done,
}: {
  mode: Mode;
  children: ReactNode;
  /** Where to go after it works. Without one the page refreshes in place. */
  done?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  const onClick = () => {
    setError("");
    setAdded(false);
    if (!browserSupportsWebAuthn()) {
      setError("This browser can't use passkeys. Open the admin in Safari, Chrome or Edge.");
      return;
    }
    startTransition(async () => {
      try {
        const result = await run(mode);
        if (!result.ok) return setError(result.message);
        if (done) router.replace(done);
        else {
          setAdded(true);
          router.refresh();
        }
      } catch (err) {
        setError(friendly(err));
      }
    });
  };

  return (
    <div>
      <Button
        type="button"
        icon={KeyRound}
        className="w-full"
        onClick={onClick}
        disabled={pending}
        aria-disabled={pending}
      >
        {pending ? "Waiting for your device…" : children}
      </Button>
      <div role="status" aria-live="polite">
        {error && (
          <p className="mt-4 flex gap-3 bg-bad/8 p-4 text-[0.9375rem] leading-[1.5] text-bad">
            <CircleAlert aria-hidden="true" strokeWidth={1.5} className="mt-0.5 size-[1.125rem] shrink-0" />
            {error}
          </p>
        )}
        {added && <p className="mt-4 bg-surface p-4 text-[0.9375rem]">Passkey added.</p>}
      </div>
    </div>
  );
}
