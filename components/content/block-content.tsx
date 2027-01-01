import Image from "next/image";
import { ClipVideo } from "@/components/video/clip-video";
import type { BlogBlock } from "@/content/types";
import { clips } from "@/content/videos";

/**
 * Renders block content for guides and blog posts. Mirrors Sanity's portable
 * text types, so the renderer stays when the content moves to the CMS.
 * The opening paragraph is set larger as a lead.
 */
export function BlockContent({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="[&>*+*]:mt-6 [&>blockquote]:my-12 [&>figure]:my-12 [&>h2]:mt-14 [&>h2+*]:mt-4">
      {blocks.map((b, i) => {
        switch (b._type) {
          case "paragraph":
            return (
              <p
                key={i}
                className={i === 0 ? "text-lead text-ink" : "text-[1.0625rem] leading-[1.7] text-ink/85"}
              >
                {b.text}
              </p>
            );
          case "heading":
            return (
              <h2 key={i} className="text-h3">
                {b.text}
              </h2>
            );
          case "list":
            return (
              <ul key={i} className="border-t border-line">
                {b.items.map((item) => (
                  <li
                    key={item}
                    className="grid grid-cols-[1.25rem_1fr] border-b border-line py-3.5 text-[1.0625rem] leading-[1.6] text-ink/85"
                  >
                    <span aria-hidden="true" className="mt-[0.7em] size-1.5 rounded-full bg-ink/30" />
                    {item}
                  </li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l border-ink pl-6 md:pl-8">
                <p className="text-h3 font-light text-ink">{b.text}</p>
                {b.cite && <footer className="mt-4 text-[0.9375rem] text-muted">{b.cite}</footer>}
              </blockquote>
            );
          case "clip":
            return (
              <figure key={i}>
                <div
                  className={`relative overflow-hidden bg-surface ${b.clip === "kitchen" ? "aspect-[4/5] max-w-sm" : "aspect-video"}`}
                >
                  <ClipVideo clip={clips[b.clip]} sizes="(min-width: 1024px) 50vw, 100vw" />
                </div>
                {b.caption && (
                  <figcaption className="mt-3 text-[0.875rem] leading-[1.5] text-muted">
                    {b.caption}
                  </figcaption>
                )}
              </figure>
            );
          case "image":
            return (
              <figure key={i}>
                <div className="relative aspect-[3/2] overflow-hidden bg-surface">
                  <Image
                    draggable={false}
                    src={b.src}
                    alt={b.alt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
                {b.caption && (
                  <figcaption className="mt-3 text-[0.875rem] leading-[1.5] text-muted">
                    {b.caption}
                  </figcaption>
                )}
              </figure>
            );
        }
      })}
    </div>
  );
}
