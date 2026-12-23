/**
 * Link-preview image for a guide's cover photo: a 1200x630 JPEG made by `npm run og`.
 * JPEG because WhatsApp handles it reliably; webp previews often fail to show.
 * Blog posts get theirs from Sanity's image CDN instead: ogPhotoSrc in lib/sanity/image.ts.
 */
export function ogImage(coverSrc: string): string {
  const name = coverSrc
    .split("/")
    .pop()!
    .replace(/\.\w+$/, "");
  return `/images/og/${name}.jpg`;
}
