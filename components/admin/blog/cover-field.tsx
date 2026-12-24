"use client";

import { useRef, useState, type DragEvent } from "react";
import Image from "next/image";
import { Crosshair, ImagePlus, LoaderCircle } from "lucide-react";
import { inputClass } from "@/components/admin/form-kit";
import type { CoverValue } from "@/lib/blog-editor";
import { PHOTO_ACCEPT } from "@/lib/photo-client";
import { focalPoint, photoSrc } from "@/lib/sanity/image";
import { uploadBlogPhoto } from "./upload";

// The cover photo: upload, a tap on the photo to choose what must stay in view, and the two
// shapes the website cuts it to (phone 4:3, computer 16:9), so nobody is surprised later.

const image = (c: CoverValue) => ({ asset: { _ref: c.assetId }, hotspot: c.hotspot, crop: c.crop });

export function CoverField({
  value,
  onChange,
  error,
  altError,
}: {
  value: CoverValue | null;
  onChange: (value: CoverValue | null) => void;
  error?: string;
  altError?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true);
    setUploadError(null);
    const result = await uploadBlogPhoto(file);
    setUploading(false);
    if (!result.ok) return setUploadError(result.message);
    // A new photo keeps the description already written, and starts centred.
    onChange({ assetId: result.assetId, alt: value?.alt ?? "", hotspot: null, crop: null });
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void upload(file);
  };

  const picker = (
    <input
      ref={fileRef}
      type="file"
      accept={PHOTO_ACCEPT}
      className="hidden"
      onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) void upload(file);
      }}
    />
  );

  const message = uploadError ?? error;

  if (!value) {
    return (
      <div id="post-cover" tabIndex={-1} className="outline-none">
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`grid h-56 w-full place-items-center bg-paper text-center transition-shadow md:h-64 ${
            dragging
              ? "shadow-[inset_0_0_0_2px_var(--color-ink)]"
              : error
                ? "shadow-[inset_0_0_0_1px_var(--color-bad)]"
                : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]"
          }`}
        >
          <span className="flex flex-col items-center gap-3 px-6">
            {uploading ? (
              <LoaderCircle aria-hidden="true" strokeWidth={1.5} className="size-7 animate-spin text-muted" />
            ) : (
              <ImagePlus aria-hidden="true" strokeWidth={1.25} className="size-7 text-muted" />
            )}
            <span className="text-[0.9375rem]">{uploading ? "Uploading…" : "Add a cover photo"}</span>
            {!uploading && (
              <span className="text-[0.8125rem] text-muted">
                Tap to choose, or drop a photo here. Wide photos work best.
              </span>
            )}
          </span>
        </button>
        {message && <p className="mt-2 text-[0.8125rem] text-bad">{message}</p>}
        {picker}
      </div>
    );
  }

  const position = focalPoint(value.hotspot, value.crop) ?? "50% 50%";
  // Previews match the website (Studio's crop, if any, applied); the picker shows the whole photo.
  const src = photoSrc(image(value), 1600);
  const full = photoSrc({ asset: { _ref: value.assetId } }, 1600);

  return (
    <div id="post-cover" tabIndex={-1} className="space-y-4 outline-none">
      <div className="grid gap-4 md:grid-cols-[1fr_11rem]">
        <div>
          <button
            type="button"
            aria-label="Tap the part of the photo that must always stay in view"
            onClick={(e) => {
              const box = e.currentTarget.getBoundingClientRect();
              const x = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
              const y = Math.min(1, Math.max(0, (e.clientY - box.top) / box.height));
              onChange({ ...value, hotspot: { x: +x.toFixed(3), y: +y.toFixed(3) }, crop: null });
            }}
            className="group relative block w-full cursor-crosshair overflow-hidden bg-surface-2"
          >
            {/* The whole photo, uncut, so the focal point can be anywhere on it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={full} alt="" className="block h-auto w-full select-none" draggable={false} />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper/90 text-ink shadow-[0_2px_12px_rgb(0_0_0/0.25)]"
              style={{
                left: `${(value.hotspot?.x ?? 0.5) * 100}%`,
                top: `${(value.hotspot?.y ?? 0.5) * 100}%`,
              }}
            >
              <Crosshair strokeWidth={1.75} className="size-4.5" />
            </span>
            {uploading && (
              <span className="absolute inset-0 grid place-items-center bg-paper/70">
                <LoaderCircle aria-hidden="true" strokeWidth={1.5} className="size-7 animate-spin" />
              </span>
            )}
          </button>
          <p className="mt-2 text-[0.8125rem] leading-[1.5] text-muted">
            Tap the part of the photo that must always show, such as a face or the view. The website cuts the
            photo to fit phones and computers around that spot.
          </p>
        </div>
        <div className="grid grid-cols-2 content-start gap-3 md:grid-cols-1">
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
              <Image
                src={src}
                alt=""
                fill
                sizes="176px"
                className="object-cover"
                style={{ objectPosition: position }}
              />
            </div>
            <figcaption className="mt-1.5 text-[0.75rem] text-muted">On a phone</figcaption>
          </figure>
          <figure>
            <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
              <Image
                src={src}
                alt=""
                fill
                sizes="176px"
                className="object-cover"
                style={{ objectPosition: position }}
              />
            </div>
            <figcaption className="mt-1.5 text-[0.75rem] text-muted">On a computer</figcaption>
          </figure>
        </div>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 text-[0.875rem]">
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="underline decoration-1 underline-offset-4 hover:no-underline"
        >
          Replace photo
        </button>
        <button type="button" onClick={() => onChange(null)} className="text-muted hover:text-bad">
          Remove
        </button>
      </div>
      {uploadError && <p className="text-[0.8125rem] text-bad">{uploadError}</p>}

      <div>
        <label htmlFor="post-cover-alt" className="mb-2 block text-[0.875rem]">
          Describe the photo
        </label>
        <input
          id="post-cover-alt"
          value={value.alt}
          onChange={(e) => onChange({ ...value, alt: e.target.value })}
          placeholder="For example: The living room at dusk, city lights through the window"
          aria-invalid={!!altError}
          className={inputClass}
        />
        <p className={`mt-2 text-[0.8125rem] leading-[1.5] ${altError ? "text-bad" : "text-muted"}`}>
          {altError ?? "Read out to people who can't see the photo, and used by Google."}
        </p>
      </div>
      {picker}
    </div>
  );
}
