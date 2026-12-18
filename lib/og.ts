/**
 * Link-preview image for a cover photo: a 1200x630 JPEG made by `npm run og`.
 * JPEG because WhatsApp handles it reliably; webp previews often fail to show.
 * With Sanity this becomes the image CDN URL with `?w=1200&h=630&fit=crop&fm=jpg`.
 */
export function ogImage(coverSrc: string): string {
  const name = coverSrc
    .split("/")
    .pop()!
    .replace(/\.\w+$/, "");
  return `/images/og/${name}.jpg`;
}
