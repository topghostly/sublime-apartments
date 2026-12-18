"use client";

import { masterKeySignIn } from "@/app/admin/actions";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";

export function MasterKeyForm() {
  const { state, pending, onSubmit, formRef } = useFormAction(masterKeySignIn);
  const e = state.errors ?? {};
  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      <Field label="Master key" name="key" error={e.key}>
        <input
          id="key"
          name="key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          className={inputClass}
          {...invalidProps("key", e.key)}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton pending={pending}>Sign in</SubmitButton>
    </form>
  );
}
