import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { sanity } from "./config";

const builder = createImageUrlBuilder({ projectId: sanity.projectId, dataset: sanity.dataset });

type Hotspot = { x: number; y: number };
type Crop = { top: number; bottom: number; left: number; right: number };
export type SanityPhoto = { asset?: { _ref: string }; hotspot?: Hotspot | null; crop?: Crop | null };

/** The photo as the editor cropped it, large enough for next/image to resize from. */
export const photoSrc = (image: SanityImageSource, width = 2400) =>
  builder.image(image).width(width).fit("max").auto("format").url();

/** Link-preview image: 1200x630 JPEG cut around the editor's focal point (WhatsApp skips webp). */
export const ogPhotoSrc = (image: SanityImageSource) =>
  builder.image(image).width(1200).height(630).fit("crop").format("jpg").quality(78).url();

/**
 * CSS object-position for the editor's focal point. Covers are shown at different shapes on
 * phone and desktop, so the crop happens in CSS; this keeps the chosen spot in view.
 * The hotspot is measured on the original photo, so it is moved into the cropped area.
 */
export function focalPoint(hotspot?: Hotspot | null, crop?: Crop | null): string | undefined {
  if (!hotspot) return undefined;
  const c = crop ?? { top: 0, bottom: 0, left: 0, right: 0 };
  const within = (v: number, start: number, end: number) =>
    Math.min(1, Math.max(0, (v - start) / (1 - start - end || 1)));
  const x = within(hotspot.x, c.left, c.right);
  const y = within(hotspot.y, c.top, c.bottom);
  return `${+(x * 100).toFixed(1)}% ${+(y * 100).toFixed(1)}%`;
}
