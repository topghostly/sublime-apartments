// Makes 1200x630 JPEG link-preview images for every guide cover and apartment cover, and the
// site's own preview (app/opengraph-image.jpg), shown when any other page is shared.
// Run with `npm run og` after changing one of those photos.
// Blog posts don't need this: Sanity makes their preview images (lib/sanity/image.ts).
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { apartments } from "../content/apartments";
import { guides } from "../content/guides";
import { building } from "../content/photos";
import { ogImage } from "../lib/og";

const root = process.cwd();
const jobs = [...guides.map((g) => g.cover.src), ...apartments.map((a) => a.images[0].src)].map((src) => ({
  src,
  out: join("public", ogImage(src)),
}));
jobs.push({ src: building.front.src, out: "app/opengraph-image.jpg" });

await Promise.all(
  jobs.map(async ({ src, out }) => {
    await mkdir(dirname(join(root, out)), { recursive: true });
    await sharp(join(root, "public", src))
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(join(root, out));
    console.log(out);
  }),
);
