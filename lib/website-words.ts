import { apartments } from "@/content/apartments";
import { firstWords } from "@/content/first-words";
import type { Apartment } from "@/content/types";

type Words = Pick<Apartment, "tagline" | "summary" | "description" | "amenities" | "houseRules">;

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * The words the website shows for an apartment. Anything the team has written in the admin wins.
 * A part that still has the words it was first saved with is shown in the plainer English of
 * content/apartments.ts instead, so the website reads simply whatever the database still holds.
 */
export function websiteWords(slug: string, stored: Words): Words {
  const first = firstWords[slug];
  const plain = apartments.find((a) => a.slug === slug);
  const { tagline, summary, description, amenities, houseRules } = stored;
  if (!first || !plain) return { tagline, summary, description, amenities, houseRules };
  const labels = amenities.map((a) => a.label);
  return {
    tagline: tagline === first.tagline ? plain.tagline : tagline,
    summary: summary === first.summary ? plain.summary : summary,
    description: same(description, first.description) ? plain.description : description,
    amenities: same(labels, first.amenities) ? plain.amenities : amenities,
    houseRules: same(houseRules, first.houseRules) ? plain.houseRules : houseRules,
  };
}
