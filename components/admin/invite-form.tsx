"use client";

import { invitePerson } from "@/app/admin/actions";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";

/** Invite someone: they get a one-time link to create their passkey. */
export function InviteForm() {
  const { state, pending, onSubmit, formRef } = useFormAction(invitePerson);
  const e = state.errors ?? {};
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
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Create setup link</SubmitButton>
    </form>
  );
}
