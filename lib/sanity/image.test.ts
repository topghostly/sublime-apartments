import { describe, expect, it } from "vitest";
import { focalPoint, ogPhotoSrc, photoSrc } from "./image";

const photo = { asset: { _ref: "image-abc123-2000x1500-webp" } };

describe("focalPoint", () => {
  it("is left to CSS when the editor set no focal point", () => {
    expect(focalPoint(undefined)).toBeUndefined();
    expect(focalPoint(null, null)).toBeUndefined();
  });

  it("turns the hotspot into percentages", () => {
    expect(focalPoint({ x: 0.25, y: 0.8 })).toBe("25% 80%");
  });

  it("measures the hotspot inside the crop, not the original photo", () => {
    // Cropped to the right half: a spot at 75% of the original is the middle of what is left.
    expect(focalPoint({ x: 0.75, y: 0.5 }, { left: 0.5, right: 0, top: 0, bottom: 0 })).toBe("50% 50%");
  });

  it("stays inside the photo", () => {
    expect(focalPoint({ x: 0.1, y: 1.2 }, { left: 0.5, right: 0, top: 0, bottom: 0 })).toBe("0% 100%");
  });
});

describe("photo URLs", () => {
  it("serve this project's photo from Sanity's CDN in the browser's best format", () => {
    expect(photoSrc(photo)).toBe(
      "https://cdn.sanity.io/images/0inrb4qr/production/abc123-2000x1500.webp?w=2400&fit=max&auto=format",
    );
  });

  it("make link previews as 1200x630 JPEGs", () => {
    const url = new URL(ogPhotoSrc(photo));
    expect(url.searchParams.get("w")).toBe("1200");
    expect(url.searchParams.get("h")).toBe("630");
    expect(url.searchParams.get("fm")).toBe("jpg");
    expect(url.searchParams.get("fit")).toBe("crop");
  });
});
