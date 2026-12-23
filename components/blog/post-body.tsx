import Image from "next/image";
import Link from "next/link";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PostBody as Body } from "@/content/types";
import { focalPoint, photoSrc, type SanityPhoto } from "@/lib/sanity/image";

// A post written in Sanity Studio, set like the guides' BlockContent: the opening
// paragraph larger as a lead, ruled lists, quotes with a rule on the left.

const text = "text-[1.0625rem] leading-[1.7] text-ink/85";
const listItem = "grid border-b border-line py-3.5 text-[1.0625rem] leading-[1.6] text-ink/85";

type Photo = SanityPhoto & { alt: string; caption?: string | null };

const isEmpty = (value: { children?: object[] }) =>
  !(value.children ?? []).some((c) => "text" in c && typeof c.text === "string" && c.text.trim());

const components: PortableTextComponents = {
  block: {
    // Empty lines from pressing Enter twice in the editor would only add gaps.
    normal: ({ children, value, index }) =>
      isEmpty(value) ? null : <p className={index === 0 ? "text-lead text-ink" : text}>{children}</p>,
    h2: ({ children }) => <h2 className="text-h3">{children}</h2>,
    h3: ({ children }) => <h3 className="text-[1.125rem] leading-[1.4] font-medium">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l border-ink pl-6 md:pl-8">
        <p className="text-h3 font-light text-ink">{children}</p>
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="border-t border-line">{children}</ul>,
    number: ({ children }) => <ol className="border-t border-line">{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => (
      <li className={`${listItem} grid-cols-[1.25rem_1fr]`}>
        <span aria-hidden="true" className="mt-[0.7em] size-1.5 rounded-full bg-ink/30" />
        <span>{children}</span>
      </li>
    ),
    number: ({ children, index }) => (
      <li className={`${listItem} grid-cols-[1.75rem_1fr]`}>
        <span aria-hidden="true" className="text-muted tabular-nums">
          {index + 1}.
        </span>
        <span>{children}</span>
      </li>
    ),
  },
  marks: {
    strong: ({ children }) => <strong className="font-medium text-ink">{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    link: ({ children, value }) => {
      const href: string = value?.href ?? "";
      const className = "text-ink underline decoration-1 underline-offset-4 hover:no-underline";
      return href.startsWith("/") ? (
        <Link href={href} className={className}>
          {children}
        </Link>
      ) : (
        <a
          href={href}
          className={className}
          {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }: { value: Photo }) =>
      value.asset ? (
        <figure>
          <div className="relative aspect-[3/2] overflow-hidden bg-surface">
            <Image
              draggable={false}
              src={photoSrc(value, 2000)}
              alt={value.alt ?? ""}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              style={{ objectPosition: focalPoint(value.hotspot, value.crop) }}
            />
          </div>
          {value.caption && (
            <figcaption className="mt-3 text-[0.875rem] leading-[1.5] text-muted">{value.caption}</figcaption>
          )}
        </figure>
      ) : null,
  },
};

export function PostBody({ body }: { body: Body }) {
  return (
    <div className="[&>*+*]:mt-6 [&>blockquote]:my-12 [&>figure]:my-12 [&>h2]:mt-14 [&>h2+*]:mt-4 [&>h3]:mt-10 [&>h3+*]:mt-3">
      <PortableText value={body} components={components} />
    </div>
  );
}
