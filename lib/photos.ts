import { apartments } from "@/content/apartments";
import type { Img } from "@/content/types";

/** Photos the seed uploaded: stand-ins, not ones the team added in the admin. */
const SEEDED = "apartments/seed-";

/**
 * The photos the website shows for an apartment. Photos added in the admin win. While an
 * apartment only has seeded ones, the client's photos in content/photos.ts are shown instead,
 * so a stock picture never reaches a guest whatever the database still holds.
 */
export function websitePhotos(slug: string, stored: Img[]): Img[] {
  const added = stored.filter((p) => !p.key?.startsWith(SEEDED));
  if (added.length) return added;
  return apartments.find((a) => a.slug === slug)?.images ?? [];
}
