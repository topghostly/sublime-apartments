/**
 * Link-preview image for a photo in public/images: a 1200x630 JPEG made by `npm run og`.
 * JPEG because WhatsApp handles it reliably; webp previews often fail to show.
 * Photos added in the admin are not in public/images, so they are used as they are.
 * Blog posts get theirs from Sanity's image CDN instead: ogPhotoSrc in lib/sanity/image.ts.
 */
export function ogImage(src: string): string {
  if (!src.startsWith("/images/")) return src;
  const name = src
    .replace("/images/", "")
    .replace(/\.\w+$/, "")
    .replaceAll("/", "-");
  return `/images/og/${name}.jpg`;
}
