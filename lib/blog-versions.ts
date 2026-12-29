import { fromDocument, toDocument, type PostForm } from "@/lib/blog-editor";

// Earlier versions of blog posts: the rules shared by saving (server) and the history screen.

export type VersionKind = "draft" | "published" | "restored";

/** Saves by one person this close together count as one editing session, so one version. */
export const SESSION_GAP_MS = 10 * 60_000;
/** A long session still leaves a version behind every hour. */
export const SESSION_MAX_MS = 60 * 60_000;

/** Who saved a version. `id` is null for the developer's master key and for unknown authors. */
export type Saver = { id: string | null; name: string | null };

export type LatestVersion = {
  kind: VersionKind;
  savedBy: string | null;
  savedByName: string | null;
  createdAt: Date;
  updatedAt: Date;
};

/**
 * Whether a save carries on the latest version instead of starting a new one: same person,
 * still writing, and the latest version is the draft Sanity still holds. Publishing closes a
 * session (the draft becomes the published version), so does discarding it (Sanity has no
 * draft then, and the discarded writing stays in history); a restore always stands alone.
 */
export function continuesSession(
  latest: LatestVersion | undefined,
  who: Saver,
  kind: VersionKind,
  now: Date,
  hasDraft: boolean,
): boolean {
  if (!latest || !hasDraft || kind === "restored" || latest.kind !== "draft") return false;
  const samePerson = latest.savedBy === who.id && (who.id !== null || latest.savedByName === who.name);
  if (!samePerson) return false;
  const t = now.getTime();
  return t - latest.updatedAt.getTime() <= SESSION_GAP_MS && t - latest.createdAt.getTime() <= SESSION_MAX_MS;
}

/** The form exactly as Sanity would give it back, so equal posts compare equal. */
export const normaliseForm = (form: PostForm): PostForm => fromDocument(toDocument(form));

/** JSON with object keys sorted, so the same post always gives the same text. */
export function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableJson(v)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

/** What the history list calls a version. */
export function versionLabel(kind: VersionKind): string {
  return kind === "published" ? "Published" : kind === "restored" ? "Restored" : "Draft";
}

const lagos = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", ...opts });

/** "Today", "Yesterday" or "Mon 15 Dec" (with the year when it isn't this year), Lagos time. */
export function versionDay(at: Date, now: Date): string {
  const day = (d: Date) => lagos({ year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  if (day(at) === day(now)) return "Today";
  if (day(at) === day(new Date(now.getTime() - 86_400_000))) return "Yesterday";
  const sameYear = lagos({ year: "numeric" }).format(at) === lagos({ year: "numeric" }).format(now);
  // Built from parts: browsers disagree on the comma after the weekday.
  const parts = lagos({ weekday: "short", day: "numeric", month: "short", year: "numeric" }).formatToParts(
    at,
  );
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return [part("weekday"), part("day"), part("month"), sameYear ? "" : part("year")]
    .filter(Boolean)
    .join(" ");
}

/** "14:05", Lagos time. */
export const versionTime = (at: Date) =>
  lagos({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
