// Makes 1200x630 JPEG link-preview images for every guide cover.
// Run with `npm run og` after giving a guide a new cover photo.
// Blog posts don't need this: Sanity makes their preview images (lib/sanity/image.ts).
import { readFile, mkdir } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const sources = ["content/guides.ts"];
const covers = new Set();
for (const file of sources) {
  const text = await readFile(join(root, file), "utf8");
  for (const m of text.matchAll(/cover:\s*\{\s*src:\s*"([^"]+)"/g)) covers.add(m[1]);
}

await mkdir(join(root, "public/images/og"), { recursive: true });
for (const src of covers) {
  const out = join(root, "public/images/og", basename(src, extname(src)) + ".jpg");
  await sharp(join(root, "public", src))
    .resize(1200, 630, { fit: "cover", position: "attention" })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(out);
  console.log(out.replace(root + "/", ""));
}
