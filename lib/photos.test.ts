import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { apartments } from "@/content/apartments";
import { guides } from "@/content/guides";
import { building, looks, miniFlat, singleRoom, twoBedroom } from "@/content/photos";
import { ogImage } from "./og";
import { websitePhotos } from "./photos";

const onDisk = (src: string) => existsSync(join(process.cwd(), "public", src));
const slug = "mini-flat-oba-ile";
const seeded = { src: "/photos/a", alt: "Stock", key: `apartments/seed-${slug}/dining-1.webp` };
const added = { src: "/photos/b", alt: "Real", key: "apartments/6f1c/lounge.webp" };

describe("websitePhotos", () => {
  it("swaps seeded photos for the client's own", () => {
    const shown = websitePhotos(slug, [seeded]);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.every((p) => p.src.startsWith("/images/mini-flat/"))).toBe(true);
  });

  it("shows only what the team added once they add photos", () => {
    expect(websitePhotos(slug, [seeded, added])).toEqual([added]);
  });

  it("shows nothing for a new apartment with no photos", () => {
    expect(websitePhotos("penthouse", [])).toEqual([]);
  });
});

describe("photo files", () => {
  it("has a file and a description for every photo", () => {
    const all = [building, twoBedroom, miniFlat, singleRoom].flatMap((g) => Object.values(g));
    for (const p of all) {
      expect(onDisk(p.src), p.src).toBe(true);
      expect(p.alt.length).toBeGreaterThan(10);
    }
    for (const l of looks) expect(onDisk(l.painting), l.painting).toBe(true);
  });

  it("has a link-preview image for every guide and apartment", () => {
    for (const src of [...guides.map((g) => g.cover.src), ...apartments.map((a) => a.images[0].src)])
      expect(onDisk(ogImage(src)), ogImage(src)).toBe(true);
  });
});
