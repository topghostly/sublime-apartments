"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, CircleAlert, ImagePlus, Plus, RotateCcw, X } from "lucide-react";
import { requestPhotoUpload, saveApartment } from "@/app/admin/actions";
import { amenityIcons } from "@/components/apartments/amenity-icon";
import { Button } from "@/components/ui/button";
import { FadeImage } from "@/components/ui/fade-image";
import { AMENITY_OPTIONS, freeSlug, slugFor } from "@/lib/admin/schemas";
import type { Apartment, AmenityIcon, Flat } from "@/content/types";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";
import { nairaInput } from "@/lib/money";
import { PHOTO_ACCEPT, PHOTO_MAX_MB, toWebp } from "@/lib/photo-client";

type Photo = {
  /** Stable id for React. */
  id: string;
  name: string;
  alt: string;
  /** What the browser shows: a local preview while uploading, then the stored photo. */
  url: string;
  /** Object key in the photo bucket, once uploaded. */
  key?: string;
  status: "uploading" | "done" | "error";
  file?: File;
};

const MAX_MB = PHOTO_MAX_MB;
const ACCEPT = PHOTO_ACCEPT;
const AREAS = ["Oba Ile"];
const CHECK_IN = ["From 12 noon", "From 1pm", "From 2pm", "From 3pm", "From 4pm"];
const CHECK_OUT = ["By 10am", "By 11am", "By 12 noon"];

function Section({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-8 first-of-type:border-t-0 first-of-type:pt-0 lg:grid-cols-[15rem_1fr] lg:gap-10">
      <div>
        <h2 className="text-[1.0625rem] font-medium tracking-[-0.01em]">{title}</h2>
        {hint && <p className="mt-2 max-w-[34ch] text-[0.875rem] leading-[1.55] text-muted">{hint}</p>}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

/**
 * Add or edit an apartment. Photos upload straight to storage as soon as they are added
 * (resized first); saving sends their keys and descriptions to `saveApartment`.
 */
export function ApartmentForm({
  apartment,
  taken,
}: {
  apartment?: Apartment;
  /** Web addresses other apartments use, archived ones included, with their names. */
  taken: { slug: string; name: string }[];
}) {
  const editing = !!apartment;
  const { state, pending, onSubmit, formRef } = useFormAction(saveApartment);
  const e = state.errors ?? {};

  const [name, setName] = useState(apartment?.name ?? "");
  const [slug, setSlug] = useState(apartment?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(editing);
  const [area, setArea] = useState(apartment?.area ?? "");

  // The address follows the name and area, moving to the next free one if it is taken,
  // until someone types their own. A live apartment keeps its address unless changed by hand.
  const usedBy = new Map(taken.map((t) => [t.slug, t.name]));
  const base = slugFor(name, area);
  const suggested = freeSlug(base, usedBy.keys());
  const shownSlug = slugTouched ? slug : suggested;
  const clashWith = usedBy.get(shownSlug.trim());
  const slugError =
    e.slug ??
    (clashWith
      ? `${clashWith} already uses this address. ${freeSlug(shownSlug.trim(), usedBy.keys())} is free.`
      : undefined);
  const [summary, setSummary] = useState(apartment?.summary ?? "");
  const [rules, setRules] = useState<string[]>(apartment?.houseRules ?? [""]);
  const [flats, setFlats] = useState<Flat[]>(
    apartment?.flats?.length ? apartment.flats : [{ name: "Flat 1" }],
  );
  // After a save the page comes back with the saved flats and their ids: use those, so a flat
  // added a moment ago isn't sent as new again.
  const [savedFlats, setSavedFlats] = useState(apartment?.flats);
  if (apartment?.flats !== savedFlats) {
    setSavedFlats(apartment?.flats);
    if (apartment?.flats?.length) setFlats(apartment.flats);
  }
  const [photos, setPhotos] = useState<Photo[]>(
    apartment?.images.map((img) => ({
      id: img.key ?? img.src,
      key: img.key,
      name: img.alt,
      alt: img.alt,
      url: img.src,
      status: "done" as const,
    })) ?? [],
  );
  // New apartments upload into a folder of their own before they have an id.
  const [folder] = useState(() => apartment?.id ?? crypto.randomUUID());
  const uploading = photos.some((p) => p.status === "uploading");
  const [photoNote, setPhotoNote] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const uid = useId();

  // Free the browser's copies of photos when they are removed or the form closes.
  const urls = useRef(new Set<string>());
  useEffect(() => {
    const made = urls.current;
    return () => made.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const update = (id: string, change: Partial<Photo>) =>
    setPhotos((all) => all.map((x) => (x.id === id ? { ...x, ...change } : x)));

  const upload = async (photo: Photo) => {
    update(photo.id, { status: "uploading" });
    try {
      const body = await toWebp(photo.file!);
      const target = await requestPhotoUpload("image/webp", folder);
      if (!target.ok) throw new Error(target.message);
      const res = await fetch(target.url, {
        method: "PUT",
        body,
        headers: { "Content-Type": "image/webp" },
      });
      if (!res.ok) throw new Error(`Upload failed (${res.status})`);
      update(photo.id, { status: "done", key: target.key });
    } catch {
      update(photo.id, { status: "error" });
    }
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const ok: Photo[] = [];
    const skipped: string[] = [];
    for (const f of Array.from(files)) {
      if (!ACCEPT.split(",").includes(f.type) || f.size > MAX_MB * 1024 * 1024) {
        skipped.push(f.name);
        continue;
      }
      const url = URL.createObjectURL(f);
      urls.current.add(url);
      ok.push({ id: crypto.randomUUID(), name: f.name, alt: "", url, status: "uploading", file: f });
    }
    setPhotos((p) => [...p, ...ok]);
    ok.forEach(upload);
    setPhotoNote(
      skipped.length
        ? `Skipped ${skipped.join(", ")}: use JPG, PNG, WebP or HEIC files under ${MAX_MB} MB.`
        : ok.length
          ? `Added ${ok.length} photo${ok.length === 1 ? "" : "s"}. Describe each one below.`
          : "",
    );
  };

  const move = (i: number, by: number) =>
    setPhotos((p) => {
      const next = [...p];
      const [item] = next.splice(i, 1);
      next.splice(i + by, 0, item);
      return next;
    });

  const removePhoto = (i: number) =>
    setPhotos((p) => {
      const gone = p[i];
      if (urls.current.has(gone.url)) {
        URL.revokeObjectURL(gone.url);
        urls.current.delete(gone.url);
      }
      return p.filter((_, j) => j !== i);
    });

  const desc = apartment?.description.join("\n\n") ?? "";
  const chosen = new Set<AmenityIcon>(apartment?.amenities.map((a) => a.icon) ?? []);

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      className="bg-paper p-5 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-8"
    >
      <input type="hidden" name="mode" value={editing ? "edit" : "new"} />
      <input
        type="hidden"
        name="photos"
        value={JSON.stringify(photos.filter((p) => p.key).map(({ key, alt }) => ({ key, alt })))}
      />
      {apartment?.id && <input type="hidden" name="id" value={apartment.id} />}

      <Section
        title="The basics"
        hint="What guests see first, on the apartment list and at the top of its page."
      >
        <Field label="Name" name="name" error={e.name}>
          <input
            id="name"
            name="name"
            value={name}
            onChange={(ev) => setName(ev.target.value)}
            placeholder="2-Bedroom Apartment"
            className={inputClass}
            {...invalidProps("name", e.name)}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Area" name="area" error={e.area}>
            <input
              id="area"
              name="area"
              list={`${uid}-areas`}
              value={area}
              onChange={(ev) => setArea(ev.target.value)}
              placeholder="Oba Ile"
              className={inputClass}
              {...invalidProps("area", e.area)}
            />
            <datalist id={`${uid}-areas`}>
              {AREAS.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </Field>
          <Field label="Tagline" name="tagline" error={e.tagline} hint="One line, for the apartment card.">
            <input
              id="tagline"
              name="tagline"
              defaultValue={apartment?.tagline}
              maxLength={80}
              className={inputClass}
              {...invalidProps("tagline", e.tagline)}
            />
          </Field>
        </div>
        <Field
          label="Web address"
          name="slug"
          error={slugError}
          hint={
            !slugTouched && suggested !== base
              ? `${usedBy.get(base)} already uses ${base}, so this one gets ${suggested}. Adding the street to the name tells them apart for guests too.`
              : editing
                ? "Changing it breaks links already shared, like on WhatsApp."
                : "Made from the name and area."
          }
        >
          <div className="relative flex items-stretch after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_var(--color-line)] focus-within:after:shadow-[inset_0_0_0_1px_var(--color-ink)] has-[[aria-invalid=true]]:after:shadow-[inset_0_0_0_1px_var(--color-bad)]">
            <span className="hidden items-center bg-surface px-3 text-[0.875rem] whitespace-nowrap text-muted sm:flex">
              sublimeapartments.ng/apartments/
            </span>
            <input
              id="slug"
              name="slug"
              value={shownSlug}
              onChange={(ev) => {
                setSlugTouched(true);
                setSlug(ev.target.value);
              }}
              className={`${inputClass} shadow-none focus:shadow-none`}
              {...invalidProps("slug", slugError)}
            />
          </div>
          {!editing && slugTouched && shownSlug !== suggested && (
            <button
              type="button"
              onClick={() => setSlugTouched(false)}
              className="mt-2 text-[0.8125rem] underline decoration-1 underline-offset-4 hover:no-underline"
            >
              Use {suggested || "the address made from the name"} instead
            </button>
          )}
        </Field>
        <Field
          label="Summary"
          name="summary"
          error={e.summary}
          hint={`${summary.length} of 200 characters. Shown in search results and link previews.`}
        >
          <textarea
            id="summary"
            name="summary"
            rows={2}
            maxLength={200}
            value={summary}
            onChange={(ev) => setSummary(ev.target.value)}
            className={`${inputClass} resize-y`}
            {...invalidProps("summary", e.summary)}
          />
        </Field>
        <Field
          label="Description"
          name="description"
          error={e.description}
          hint="Leave a blank line between paragraphs."
        >
          <textarea
            id="description"
            name="description"
            rows={7}
            defaultValue={desc}
            className={`${inputClass} resize-y`}
            {...invalidProps("description", e.description)}
          />
        </Field>
      </Section>

      <Section
        title="Photos"
        hint="The first photo is the cover. Daylight photos of every room work best; 8 to 12 is plenty."
      >
        <div
          onDragOver={(ev) => {
            ev.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(ev) => {
            ev.preventDefault();
            setDragging(false);
            addFiles(ev.dataTransfer.files);
          }}
          className={`grid place-items-center gap-3 px-6 py-10 text-center transition-colors ${dragging ? "bg-surface-2" : "bg-surface"} ${e.photos ? "shadow-[inset_0_0_0_1px_var(--color-bad)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}
        >
          <ImagePlus aria-hidden="true" strokeWidth={1.25} className="size-8 text-muted" />
          <p className="text-[0.9375rem]">Drag photos here, or</p>
          {/* No `name`: files upload straight to storage, never through the form. */}
          <input
            ref={fileInput}
            id="photo-files"
            type="file"
            accept={ACCEPT}
            multiple
            className="sr-only"
            onChange={(ev) => {
              addFiles(ev.target.files);
              ev.target.value = "";
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
            Choose photos
          </Button>
          <p className="text-[0.8125rem] text-muted">
            JPG, PNG, WebP or HEIC, up to {MAX_MB} MB each. They are resized for the web as they upload.
          </p>
        </div>
        <p role="status" className="text-[0.875rem] text-muted empty:hidden">
          {photoNote}
        </p>
        {e.photos && <p className="text-[0.8125rem] text-bad">{e.photos}</p>}

        {photos.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {photos.map((p, i) => {
              const altError = e[`photos.${i}.alt`];
              const altId = `photo-alt-${i}`;
              return (
                <li key={p.id} className="bg-surface">
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface-2">
                    {p.url.startsWith("blob:") ? (
                      // eslint-disable-next-line @next/next/no-img-element -- local preview while it uploads
                      <img
                        draggable={false}
                        src={p.url}
                        alt=""
                        className={`size-full object-cover transition-[opacity,filter] duration-500 ${p.status === "uploading" ? "opacity-60 blur-[2px]" : ""}`}
                      />
                    ) : (
                      // Stored photos come through next/image: small, cached thumbnails, not the
                      // full file from the bucket each time the form opens.
                      <FadeImage
                        src={p.url}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 20vw, (min-width: 640px) 40vw, 90vw"
                        className="object-cover"
                      />
                    )}
                    {p.status === "uploading" && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-paper/50">
                        <span className="block h-full w-1/3 animate-[upload-bar_1.2s_ease-in-out_infinite] bg-ink" />
                        <span className="sr-only">Uploading {p.name}</span>
                      </span>
                    )}
                    {p.status === "error" && (
                      <div className="absolute inset-0 grid place-items-center bg-paper/85 p-4 text-center">
                        <div>
                          <p className="flex items-center justify-center gap-2 text-[0.875rem] text-bad">
                            <CircleAlert aria-hidden="true" strokeWidth={1.5} className="size-4" />
                            Didn&apos;t upload
                          </p>
                          <button
                            type="button"
                            onClick={() => upload(p)}
                            className="mt-2 inline-flex items-center gap-1.5 text-[0.875rem] underline decoration-1 underline-offset-4 hover:no-underline"
                          >
                            <RotateCcw aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                            Try again
                          </button>
                        </div>
                      </div>
                    )}
                    {i === 0 && (
                      <span className="absolute top-2 left-2 bg-ink px-2 py-1 text-[0.75rem] text-paper">
                        Cover
                      </span>
                    )}
                    <div className="absolute top-2 right-2 flex gap-1">
                      <IconButton label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}>
                        <ArrowLeft className="size-4" strokeWidth={1.5} />
                      </IconButton>
                      <IconButton
                        label="Move later"
                        disabled={i === photos.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        <ArrowRight className="size-4" strokeWidth={1.5} />
                      </IconButton>
                      <IconButton label={`Remove ${p.name}`} onClick={() => removePhoto(i)}>
                        <X className="size-4" strokeWidth={1.5} />
                      </IconButton>
                    </div>
                  </div>
                  <div className="p-3">
                    <label htmlFor={altId} className="mb-1.5 block text-[0.8125rem] text-muted">
                      Describe this photo
                    </label>
                    <input
                      id={altId}
                      value={p.alt}
                      onChange={(ev) =>
                        setPhotos((all) => all.map((x, j) => (j === i ? { ...x, alt: ev.target.value } : x)))
                      }
                      placeholder="Main bedroom with a wooden bed"
                      className={`${inputClass} py-2.5 text-[0.875rem]`}
                      {...invalidProps(altId, altError)}
                    />
                    {altError && (
                      <p id={`${altId}-error`} className="mt-1.5 text-[0.8125rem] text-bad">
                        {altError}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title="Rooms and guests" hint="For one flat of this type. List every flat below.">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-5">
          {(
            [
              ["bedrooms", "Bedrooms", apartment?.bedrooms],
              ["beds", "Beds", apartment?.beds],
              ["bathrooms", "Bathrooms", apartment?.bathrooms],
              ["maxGuests", "Most guests", apartment?.maxGuests],
              ["sizeSqm", "Size (m²)", apartment?.sizeSqm],
            ] as const
          ).map(([key, label, value]) => (
            <Field key={key} label={label} name={key} error={e[key]}>
              <input
                id={key}
                name={key}
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={value}
                className={inputClass}
                {...invalidProps(key, e[key])}
              />
            </Field>
          ))}
        </div>
      </Section>

      <Section
        title="Prices"
        hint="In naira, with kobo after a point if needed. The total a guest sees is nightly price times nights, plus cleaning. Leave the cleaning fee at 0 if there is none. With the deposit at 0, guests are told its amount is confirmed when they book."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {(
            [
              ["pricePerNight", "Price per night", apartment?.pricePerNight],
              ["cleaningFee", "Cleaning fee, per stay", apartment?.cleaningFee],
              ["cautionFee", "Security deposit", apartment?.cautionFee],
            ] as const
          ).map(([key, label, value]) => (
            <Field key={key} label={label} name={key} error={e[key]}>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">
                  ₦
                </span>
                <input
                  id={key}
                  name={key}
                  inputMode="decimal"
                  autoComplete="off"
                  defaultValue={value === undefined ? undefined : nairaInput(value)}
                  className={`${inputClass} pl-8 tabular-nums`}
                  {...invalidProps(key, e[key])}
                />
              </div>
            </Field>
          ))}
          <Field label="Minimum stay, in nights" name="minNights" error={e.minNights}>
            <input
              id="minNights"
              name="minNights"
              type="number"
              inputMode="numeric"
              min={1}
              defaultValue={apartment?.minNights ?? 2}
              className={inputClass}
              {...invalidProps("minNights", e.minNights)}
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Flats"
        hint="Every flat of this type, by the name the team uses for it. Each booking goes in one flat, and the website shows a night as booked only once every flat is taken."
      >
        <input
          type="hidden"
          name="flats"
          value={JSON.stringify(flats.map((f) => ({ id: f.id, name: f.name })))}
        />
        <fieldset>
          <legend className="sr-only">Flats</legend>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {flats.map((f, i) => {
              const err = e[`flats.${i}.name`];
              return (
                <li key={f.id ?? `new-${i}`}>
                  <div className="flex gap-2">
                    <input
                      aria-label={`Flat ${i + 1} name`}
                      value={f.name}
                      onChange={(ev) =>
                        setFlats((all) => all.map((x, j) => (j === i ? { ...x, name: ev.target.value } : x)))
                      }
                      maxLength={30}
                      placeholder="Flat 1"
                      className={inputClass}
                      {...invalidProps(`flat-${i}`, err)}
                    />
                    {flats.length > 1 && (
                      <IconButton
                        label={`Remove ${f.name || `flat ${i + 1}`}`}
                        onClick={() => setFlats((all) => all.filter((_, j) => j !== i))}
                        boxed
                      >
                        <X className="size-4" strokeWidth={1.5} />
                      </IconButton>
                    )}
                  </div>
                  {err && (
                    <p id={`flat-${i}-error`} className="mt-1.5 text-[0.8125rem] text-bad">
                      {err}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          {e.flats && <p className="mt-2 text-[0.8125rem] text-bad">{e.flats}</p>}
          <button
            type="button"
            onClick={() => setFlats((all) => [...all, { name: nextFlatName(all) }])}
            className="mt-3 inline-flex items-center gap-2 text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
          >
            <Plus aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Add a flat
          </button>
        </fieldset>
      </Section>

      <Section title="Amenities" hint="Tick what the apartment has. These show as a list with icons.">
        <fieldset>
          <legend className="sr-only">Amenities</legend>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {AMENITY_OPTIONS.map(({ icon, label }) => {
              const Icon = amenityIcons[icon];
              return (
                <label
                  key={icon}
                  className="flex cursor-pointer items-center gap-3 px-3.5 py-3 text-[0.9375rem] shadow-[inset_0_0_0_1px_var(--color-line)] has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-ink)]"
                >
                  <input
                    type="checkbox"
                    name="amenities"
                    value={icon}
                    defaultChecked={chosen.has(icon)}
                    className="size-4 accent-ink"
                  />
                  <Icon aria-hidden="true" strokeWidth={1.5} className="size-[1.125rem] text-muted" />
                  {label}
                </label>
              );
            })}
          </div>
          {e.amenities && <p className="mt-2 text-[0.8125rem] text-bad">{e.amenities}</p>}
        </fieldset>
      </Section>

      <Section title="House rules and times">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Check-in" name="checkIn" error={e.checkIn}>
            <select
              id="checkIn"
              name="checkIn"
              defaultValue={apartment?.checkIn ?? "From 2pm"}
              className={inputClass}
            >
              {CHECK_IN.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Check-out" name="checkOut" error={e.checkOut}>
            <select
              id="checkOut"
              name="checkOut"
              defaultValue={apartment?.checkOut ?? "By 12 noon"}
              className={inputClass}
            >
              {CHECK_OUT.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <fieldset>
          <legend className="mb-2 text-[0.875rem]">Rules</legend>
          <ul className="space-y-2">
            {rules.map((r, i) => {
              const err = e[`houseRules.${i}`];
              return (
                <li key={i}>
                  <div className="flex gap-2">
                    <input
                      aria-label={`Rule ${i + 1}`}
                      name="houseRules"
                      value={r}
                      onChange={(ev) => setRules((all) => all.map((x, j) => (j === i ? ev.target.value : x)))}
                      placeholder="No pets or animals."
                      className={inputClass}
                      {...invalidProps(`rule-${i}`, err)}
                    />
                    <IconButton
                      label={`Remove rule ${i + 1}`}
                      onClick={() => setRules((all) => all.filter((_, j) => j !== i))}
                      boxed
                    >
                      <X className="size-4" strokeWidth={1.5} />
                    </IconButton>
                  </div>
                  {err && (
                    <p id={`rule-${i}-error`} className="mt-1.5 text-[0.8125rem] text-bad">
                      {err}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={() => setRules((all) => [...all, ""])}
            className="mt-3 inline-flex items-center gap-2 text-[0.9375rem] underline decoration-1 underline-offset-4 hover:no-underline"
          >
            <Plus aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Add a rule
          </button>
        </fieldset>
      </Section>

      <Section
        title="Airbnb calendar"
        hint="Airbnb is not linked yet, so bookings there don't show here. You can save the link now, ready for when it is. It is never shown on the site."
      >
        <Field
          label="Airbnb calendar link (optional)"
          name="icalUrl"
          error={e.icalUrl}
          hint="In Airbnb, open this listing's calendar settings and copy the export link. It ends in .ics."
        >
          <input
            id="icalUrl"
            name="icalUrl"
            type="url"
            inputMode="url"
            placeholder="https://www.airbnb.com/calendar/ical/…"
            defaultValue={apartment?.icalUrl}
            className={inputClass}
            {...invalidProps("icalUrl", e.icalUrl)}
          />
        </Field>
      </Section>

      <Section title="On the website">
        <label className="flex cursor-pointer items-start gap-3 text-[0.9375rem]">
          <input
            type="checkbox"
            name="listed"
            defaultChecked={apartment?.listed ?? false}
            className="mt-0.5 size-4 accent-ink"
          />
          <span>
            Show this apartment on the website
            <span className="mt-1 block text-[0.875rem] text-muted">
              Leave it off while you add photos and check the details.
            </span>
          </span>
        </label>
      </Section>

      <div className="sticky bottom-0 -mx-5 -mb-5 space-y-4 border-t border-line bg-paper/95 px-5 py-4 backdrop-blur-md md:-mx-8 md:-mb-8 md:px-8">
        <FormMessage state={state} />
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button href="/admin/apartments" variant="outline">
            Cancel
          </Button>
          {uploading ? (
            <Button type="button" disabled aria-disabled>
              Waiting for photos…
            </Button>
          ) : (
            <SubmitButton pending={pending}>{editing ? "Save changes" : "Add apartment"}</SubmitButton>
          )}
        </div>
      </div>
    </form>
  );
}

/** "Flat 9" after "Flat 8": the last name with its number moved on by one. */
function nextFlatName(flats: Flat[]): string {
  const last = flats.at(-1)?.name.trim() ?? "";
  const m = last.match(/^(.*?)(\d+)$/);
  const taken = new Set(flats.map((f) => f.name.trim().toLowerCase()));
  for (let n = m ? Number(m[2]) + 1 : flats.length + 1; ; n++) {
    const name = `${m ? m[1] : "Flat "}${n}`;
    if (!taken.has(name.toLowerCase())) return name;
  }
}

function IconButton({
  label,
  onClick,
  disabled,
  boxed,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  boxed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`grid shrink-0 place-items-center rounded-[2px] transition-colors disabled:opacity-30 ${boxed ? "size-12 shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]" : "size-8 bg-paper/90 hover:bg-paper"}`}
    >
      {children}
    </button>
  );
}
