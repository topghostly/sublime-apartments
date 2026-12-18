"use client";

import { useEffect, useState } from "react";
import { invitePerson } from "@/app/admin/actions";
import type { Permission } from "@/lib/auth/permissions";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";
import { PermissionChecks } from "./permission-checks";

/** Invite someone: pick what they can do, get a one-time link to send them. */
export function InviteForm({ canGrantTeam }: { canGrantTeam: boolean }) {
  const { state, pending, onSubmit, formRef } = useFormAction(invitePerson);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const e = state.errors ?? {};

  // Clear the form once the link is made, ready for the next person.
  const [handled, setHandled] = useState(state);
  if (handled !== state) {
    setHandled(state);
    if (state.status === "saved") setPermissions([]);
  }
  useEffect(() => {
    if (state.status === "saved") formRef.current?.reset();
  }, [state, formRef]);

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      <Field label="Name" name="name" error={e.name}>
        <input
          id="name"
          name="name"
          autoComplete="off"
          className={inputClass}
          {...invalidProps("name", e.name)}
        />
      </Field>
      <Field label="Email" name="email" error={e.email} hint="Used to recognise them, not to sign in.">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="off"
          className={inputClass}
          {...invalidProps("email", e.email)}
        />
      </Field>
      <div>
        <p className="mb-2 text-[0.875rem]">What they can do</p>
        <PermissionChecks
          idPrefix="invite"
          checked={permissions}
          onChange={setPermissions}
          lockTeam={!canGrantTeam}
        />
        <p className="mt-2 text-[0.8125rem] text-muted">You can change this any time.</p>
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel="Making the link">
        Create setup link
      </SubmitButton>
    </form>
  );
}
