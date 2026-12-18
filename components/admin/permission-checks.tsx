"use client";

import { ALL_PERMISSIONS, PERMISSIONS, type Permission } from "@/lib/auth/permissions";

/** The permission checkboxes, used when inviting someone and when changing their access. */
export function PermissionChecks({
  idPrefix,
  checked,
  onChange,
  lockTeam,
  compact = false,
}: {
  idPrefix: string;
  checked: readonly Permission[];
  onChange: (next: Permission[]) => void;
  /** Only owners can hand out the Team permission. */
  lockTeam: boolean;
  compact?: boolean;
}) {
  const toggle = (p: Permission) =>
    onChange(checked.includes(p) ? checked.filter((x) => x !== p) : [...checked, p]);

  return (
    <fieldset>
      <legend className="sr-only">What they can do</legend>
      <ul className={compact ? "flex flex-wrap gap-2" : "space-y-1"}>
        {ALL_PERMISSIONS.map((p) => {
          const id = `${idPrefix}-${p}`;
          const locked = p === "team" && lockTeam;
          const on = checked.includes(p);
          return (
            <li key={p}>
              {compact ? (
                <label
                  htmlFor={id}
                  title={locked ? "Only the owner can change this" : PERMISSIONS[p].hint}
                  className={`inline-flex h-8 items-center gap-2 rounded-full px-3 text-[0.8125rem] shadow-[inset_0_0_0_1px_var(--color-line)] transition-colors has-checked:bg-ink has-checked:text-paper has-checked:shadow-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${locked ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:shadow-[inset_0_0_0_1px_var(--color-ink)]"}`}
                >
                  <input
                    id={id}
                    type="checkbox"
                    name="permissions"
                    value={p}
                    checked={on}
                    disabled={locked}
                    onChange={() => toggle(p)}
                    className="sr-only"
                  />
                  {PERMISSIONS[p].label}
                </label>
              ) : (
                <label
                  htmlFor={id}
                  className={`-mx-2.5 flex items-start gap-3 rounded-[2px] p-2.5 ${locked ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-surface"}`}
                >
                  <input
                    id={id}
                    type="checkbox"
                    name="permissions"
                    value={p}
                    checked={on}
                    disabled={locked}
                    onChange={() => toggle(p)}
                    className="mt-0.5 size-4 shrink-0 accent-ink"
                  />
                  <span>
                    <span className="block text-[0.9375rem]">{PERMISSIONS[p].label}</span>
                    <span className="block text-[0.8125rem] leading-[1.45] text-muted">
                      {locked ? "Only the owner can give this." : PERMISSIONS[p].hint}
                    </span>
                  </span>
                </label>
              )}
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
