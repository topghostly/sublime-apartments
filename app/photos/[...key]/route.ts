import { readPhoto } from "@/lib/storage";

// Apartment photos from the bucket, at a stable address on this site. See lib/storage-url.ts.
const KEY = /^apartments\/[\w-]+\/[\w.-]+\.(webp|jpe?g)$/;

export async function GET(_req: Request, ctx: RouteContext<"/photos/[...key]">) {
  const key = (await ctx.params).key.join("/");
  const photo = KEY.test(key) ? await readPhoto(key) : null;
  if (!photo) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  return new Response(photo.body as Uint8Array<ArrayBuffer>, {
    headers: {
      "Content-Type": photo.type,
      "Content-Length": String(photo.body.byteLength),
      // Keys never change content, so browsers and the CDN can keep a photo for a year.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
