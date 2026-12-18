// What a person can do in the admin. The owner ticks these per person on the Team page,
// so one person can hold any mix (blog and bookings, say). Owners have all of them.
// Client-safe: no server imports.

export const PERMISSIONS = {
  bookings: {
    label: "Bookings and calendar",
    hint: "Take bookings, record payments, block and unblock dates.",
  },
  enquiries: { label: "Enquiries", hint: "Read contact form messages and mark them replied." },
  apartments: { label: "Apartments", hint: "Add apartments, edit details, prices and photos." },
  blog: { label: "Blog", hint: "Write and publish blog posts." },
  money: {
    label: "Money",
    hint: "See what's owed across all bookings, and remove payments recorded by mistake.",
  },
  team: { label: "Team", hint: "Invite people and change what they can do." },
} as const;

export type Permission = keyof typeof PERMISSIONS;

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as Permission[];

export const isPermission = (p: string): p is Permission => p in PERMISSIONS;

/** What the signed-in person is allowed to do. */
export type Access = { isOwner: boolean; permissions: readonly Permission[] };

export const can = (access: Access, p: Permission): boolean =>
  access.isOwner || access.permissions.includes(p);
