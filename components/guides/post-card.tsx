import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/content/types";
import { formatDate } from "@/lib/format";

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={`/guides/${post.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <Image
          src={post.cover.src}
          alt={post.cover.alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
        />
      </div>
      <p className="mt-5 text-[0.875rem] text-muted">
        {formatDate(post.date, { year: true }).replace(/^\w+ /, "")}, {post.readMinutes} min read
      </p>
      <h3 className="text-h3 mt-2 max-w-[24ch] decoration-1 underline-offset-4 group-hover:underline">{post.title}</h3>
      <p className="mt-3 max-w-[44ch] text-[0.9375rem] text-muted">{post.excerpt}</p>
    </Link>
  );
}
