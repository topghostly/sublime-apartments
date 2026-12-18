"use client";

import { useState } from "react";
import { savePermissions } from "@/app/admin/actions";
import type { Permission } from "@/lib/auth/permissions";
import { useFormAction } from "./form-kit";
import { PermissionChecks } from "./permission-checks";

/** One person's access, as toggles. Save appears once something changes. */
export function PermissionsForm({
  userId,
  name,
  initial,
  canGrantTeam,
}: {
  userId: string;
  name: string;
  initial: Permission[];
  canGrantTeam: boolean;
}) {
  const { state, pending, onSubmit } = useFormAction(savePermissions);
  const [checked, setChecked] = useState<Permission[]>(initial);
  const [saved, setSaved] = useState<Permission[]>(initial);
  const [sent, setSent] = useState<Permission[]>(initial);
  const changed = checked.length !== saved.length || checked.some((p) => !saved.includes(p));

  // Only treat the toggles as saved once the server says so.
  const [handled, setHandled] = useState(state);
  if (handled !== state) {
    setHandled(state);
    if (state.status === "saved") setSaved(sent);
  }

  return (
    <form
      onSubmit={(e) => {
        setSent(checked);
        onSubmit(e);
      }}
      aria-label={`What ${name} can do`}
    >
      <input type="hidden" name="userId" value={userId} />
      <PermissionChecks
        idPrefix={`p-${userId}`}
        checked={checked}
        onChange={setChecked}
        lockTeam={!canGrantTeam}
        compact
      />
      <div className="flex flex-wrap items-center gap-3 [&:not(:empty)]:mt-3" role="status">
        {changed && (
          <>
            <button
              type="submit"
              disabled={pending}
              className="h-8 rounded-[2px] bg-ink px-3.5 text-[0.8125rem] font-medium text-paper disabled:opacity-50"
            >
              {pending ? "Saving…" : "Save access"}
            </button>
            <button
              type="button"
              onClick={() => setChecked(saved)}
              className="text-[0.8125rem] text-muted underline decoration-1 underline-offset-4 hover:text-ink"
            >
              Undo
            </button>
          </>
        )}
        {state.status === "error" && changed && <p className="text-[0.8125rem] text-bad">{state.message}</p>}
        {!changed && state.status !== "idle" && (
          <p className={`text-[0.8125rem] ${state.status === "error" ? "text-bad" : "text-muted"}`}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
