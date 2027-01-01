import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/content/types";
import { postDate } from "@/lib/format";

export function PostMeta({ post, className = "" }: { post: BlogPost; className?: string }) {
  return (
    <p className={`flex flex-wrap gap-x-3 text-[0.875rem] ${className}`}>
      <span>{post.category}</span>
      <time dateTime={post.publishedAt} className="text-muted">
        {postDate(post.publishedAt)}
      </time>
    </p>
  );
}

export function BlogCard({
  post,
  sizes = "(min-width: 768px) 50vw, 100vw",
}: {
  post: BlogPost;
  sizes?: string;
}) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface">
        <Image
          draggable={false}
          src={post.cover.src}
          alt={post.cover.alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
          style={{ objectPosition: post.cover.position }}
        />
      </div>
      <PostMeta post={post} className="mt-5" />
      <h3 className="mt-2 max-w-[26ch] text-h3 decoration-1 underline-offset-4 group-hover:underline">
        {post.title}
      </h3>
      <p className="mt-3 max-w-[48ch] text-[0.9375rem] leading-[1.6] text-muted">{post.excerpt}</p>
    </Link>
  );
}

/** One post across the full width: photo on the left, words on the right. For when it is the only one. */
export function BlogFeature({ post }: { post: BlogPost }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group grid gap-x-8 md:grid-cols-12 lg:gap-x-12">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface md:col-span-7 md:aspect-[3/2]">
        <Image
          draggable={false}
          src={post.cover.src}
          alt={post.cover.alt}
          fill
          sizes="(min-width: 768px) 58vw, 100vw"
          className="object-cover transition-transform duration-[1200ms] ease-out-quart group-hover:scale-[1.03]"
          style={{ objectPosition: post.cover.position }}
        />
      </div>
      <div className="mt-5 md:col-span-5 md:mt-0 md:self-end">
        <PostMeta post={post} />
        <h3 className="mt-3 max-w-[18ch] text-h2 decoration-1 underline-offset-[6px] group-hover:underline">
          {post.title}
        </h3>
        <p className="mt-5 max-w-[44ch] text-[0.9375rem] leading-[1.6] text-muted">{post.excerpt}</p>
      </div>
    </Link>
  );
}
