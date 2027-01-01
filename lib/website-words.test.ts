import { describe, expect, it } from "vitest";
import { apartments } from "@/content/apartments";
import { firstWords } from "@/content/first-words";
import { websiteWords } from "./website-words";

const slug = "mini-flat-oba-ile";
const plain = apartments.find((a) => a.slug === slug)!;
const stored = {
  ...firstWords[slug],
  amenities: firstWords[slug].amenities.map((label) => ({ icon: "power" as const, label })),
};

describe("websiteWords", () => {
  it("shows the plain words while the admin still has the first ones", () => {
    for (const a of apartments) {
      const first = firstWords[a.slug];
      const shown = websiteWords(a.slug, {
        ...first,
        amenities: first.amenities.map((label) => ({ icon: "power" as const, label })),
      });
      const { tagline, summary, description, amenities, houseRules } = a;
      expect(shown).toEqual({ tagline, summary, description, amenities, houseRules });
    }
  });

  it("keeps whatever the team wrote, part by part", () => {
    const shown = websiteWords(slug, { ...stored, tagline: "Our words", houseRules: ["One rule"] });
    expect(shown.tagline).toBe("Our words");
    expect(shown.houseRules).toEqual(["One rule"]);
    expect(shown.summary).toBe(plain.summary);
  });

  it("leaves a new apartment alone", () => {
    expect(websiteWords("penthouse", stored).tagline).toBe(stored.tagline);
  });
});
