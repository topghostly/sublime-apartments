import { defineQuery } from "groq";

// Field names match the Studio's schemaTypes/post.ts. After changing a query, run
// `npm run typegen` in ../studio-sublime-apartment to refresh sanity.types.ts.

export const POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    cover { asset, hotspot, crop, alt },
    publishedAt,
    author,
    category
  }
`);

export const POST_QUERY = defineQuery(`
  *[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    cover { asset, hotspot, crop, alt },
    publishedAt,
    author,
    category,
    body[] {
      ...,
      _type == "image" => { asset, hotspot, crop, alt, caption }
    }
  }
`);
