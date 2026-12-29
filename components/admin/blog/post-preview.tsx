"use client";

import Image from "next/image";
import { Monitor, Smartphone } from "lucide-react";
import { PostBody } from "@/components/blog/post-body";
import type { PostBody as Body } from "@/content/types";
import { bodyHasText, type PostForm } from "@/lib/blog-editor";
import { postDate } from "@/lib/format";
import { focalPoint, photoSrc } from "@/lib/sanity/image";

export type Device = "phone" | "computer";

/** Phone or computer, for the preview. */
export function DeviceToggle({ device, onChange }: { device: Device; onChange: (d: Device) => void }) {
  return (
    <div role="group" aria-label="Screen" className="flex h-10 items-center rounded-[2px] bg-surface p-1">
      {(
        [
          ["phone", "Phone", Smartphone],
          ["computer", "Computer", Monitor],
        ] as const
      ).map(([value, label, Icon]) => (
        <button
          key={value}
          type="button"
          aria-pressed={device === value}
          onClick={() => onChange(value)}
          className="inline-flex h-8 items-center gap-2 rounded-[2px] px-3 text-[0.875rem] text-muted aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
        >
          <Icon aria-hidden="true" strokeWidth={1.5} className="size-4" />
          {label}
        </button>
      ))}
    </div>
  );
}

/** The post as it will look on the website, laid out like app/(site)/blog/[slug]/page.tsx. */
export function PostPreview({ form, device }: { form: PostForm; device: Device }) {
  const { cover } = form;
  const phone = device === "phone";
  return (
    <div
      className={`mx-auto bg-paper ${phone ? "max-w-[390px]" : ""} shadow-[inset_0_0_0_1px_var(--color-line)]`}
    >
      <article className={phone ? "px-5 py-10" : "px-6 py-12 md:px-12 md:py-16"}>
        <p className="flex flex-wrap gap-x-3 text-[0.875rem]">
          <span>{form.category || "No category yet"}</span>
          {form.publishedAt && (
            <time dateTime={form.publishedAt} className="text-muted">
              {postDate(form.publishedAt)}
            </time>
          )}
        </p>
        <h1
          className={`mt-4 max-w-[18ch] ${phone ? "text-[2.25rem] leading-[1.05] tracking-[-0.03em]" : "text-h1"}`}
        >
          {form.title || <span className="text-muted">Untitled post</span>}
        </h1>
        {form.excerpt && (
          <p className="mt-6 max-w-[40ch] text-[0.9375rem] leading-[1.6] text-muted">{form.excerpt}</p>
        )}
        <div
          className={`relative mt-10 overflow-hidden bg-surface ${phone ? "aspect-[4/3]" : "aspect-[16/9]"}`}
        >
          {cover ? (
            <Image
              src={photoSrc({ asset: { _ref: cover.assetId }, hotspot: cover.hotspot, crop: cover.crop })}
              alt={cover.alt}
              fill
              sizes={phone ? "390px" : "1000px"}
              className="object-cover"
              style={{ objectPosition: focalPoint(cover.hotspot, cover.crop) }}
            />
          ) : (
            <p className="absolute inset-0 grid place-items-center text-[0.875rem] text-muted">
              No cover photo yet
            </p>
          )}
        </div>
        <div className={`mt-12 max-w-[68ch] ${phone ? "" : "mx-auto"}`}>
          {bodyHasText(form.body) ? (
            <PostBody body={form.body as unknown as Body} />
          ) : (
            <p className="text-[0.9375rem] text-muted">The post is empty so far.</p>
          )}
        </div>
      </article>
    </div>
  );
}
