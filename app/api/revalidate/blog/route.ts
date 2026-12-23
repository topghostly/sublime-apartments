import { revalidateTag } from "next/cache";
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { BLOG_TAG } from "@/lib/data/blog";

// Called by Sanity when a post is published, changed or deleted (the "Website: refresh the
// blog" webhook in the project's API settings). It signs each call with
// SANITY_REVALIDATE_SECRET; anything without a valid signature is turned away.

export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new Response("Webhook secret is not set", { status: 500 });

  const signature = request.headers.get(SIGNATURE_HEADER_NAME);
  // Checked against the raw text: re-encoded JSON would not match the signature.
  const body = await request.text();
  const valid = signature ? await isValidSignature(body, signature, secret).catch(() => false) : false;
  if (!valid) return new Response("Invalid signature", { status: 401 });

  // Expire now, so the first visit after publishing already gets the new post.
  revalidateTag(BLOG_TAG, { expire: 0 });
  return Response.json({ revalidated: BLOG_TAG });
}
