"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Plus, X } from "lucide-react";
import { saveApartment } from "@/app/admin/actions";
import { amenityIcons } from "@/components/apartments/amenity-icon";
import { Button } from "@/components/ui/button";
import { AMENITY_OPTIONS, slugify } from "@/lib/admin/schemas";
import type { Apartment, AmenityIcon } from "@/content/types";
import { Field, FormMessage, SubmitButton, inputClass, invalidProps, useFormAction } from "./form-kit";

type Photo = { key: string; name: string; alt: string; url: string };

const MAX_MB = 15;
const ACCEPT = "image/jpeg,image/png,image/webp,image/heic";
const AREAS = ["Lekki Phase 1", "Ikoyi", "Victoria Island", "Oniru", "Ikate", "Banana Island"];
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
 * Add or edit an apartment. Posts to `saveApartment`, which checks everything the
 * connected version will. Photos stay in the browser in the preview: only their
 * names and descriptions are sent.
 */
export function ApartmentForm({ apartment }: { apartment?: Apartment }) {
  const editing = !!apartment;
  const { state, pending, onSubmit, formRef } = useFormAction(saveApartment);
  const e = state.errors ?? {};

  const [name, setName] = useState(apartment?.name ?? "");
  const [slug, setSlug] = useState(apartment?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(editing);
  const [summary, setSummary] = useState(apartment?.summary ?? "");
  const [rules, setRules] = useState<string[]>(apartment?.houseRules ?? [""]);
  const [photos, setPhotos] = useState<Photo[]>(
    apartment?.images.map((img) => ({ key: img.src, name: img.src, alt: img.alt, url: img.src })) ?? [],
  );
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
      ok.push({ key: `${f.name}-${f.lastModified}-${Math.random()}`, name: f.name, alt: "", url });
    }
    setPhotos((p) => [...p, ...ok]);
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
        value={JSON.stringify(photos.map(({ name, alt }) => ({ name, alt })))}
      />

      <Section
        title="The basics"
        hint="What guests see first, on the apartment list and at the top of its page."
      >
        <Field label="Name" name="name" error={e.name}>
          <input
            id="name"
            name="name"
            value={name}
            onChange={(ev) => {
              setName(ev.target.value);
              if (!slugTouched) setSlug(slugify(ev.target.value));
            }}
            placeholder="The Residence"
            className={inputClass}
            {...invalidProps("name", e.name)}
          />
        </Field>
        <Field
          label="Web address"
          name="slug"
          error={e.slug}
          hint="Made from the name. Change it only before the apartment goes live."
        >
          <div className="relative flex items-stretch after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_var(--color-line)] focus-within:after:shadow-[inset_0_0_0_1px_var(--color-ink)] has-[[aria-invalid=true]]:after:shadow-[inset_0_0_0_1px_var(--color-bad)]">
            <span className="hidden items-center bg-surface px-3 text-[0.875rem] whitespace-nowrap text-muted sm:flex">
              sublimeapartments.ng/apartments/
            </span>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(ev) => {
                setSlugTouched(true);
                setSlug(ev.target.value);
              }}
              className={`${inputClass} shadow-none focus:shadow-none`}
              {...invalidProps("slug", e.slug)}
            />
          </div>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Area" name="area" error={e.area}>
            <input
              id="area"
              name="area"
              list={`${uid}-areas`}
              defaultValue={apartment?.area}
              placeholder="Lekki Phase 1"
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
          {/* No `name`: files never go to the server in the preview. */}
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
          <p className="text-[0.8125rem] text-muted">JPG, PNG, WebP or HEIC, up to {MAX_MB} MB each.</p>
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
                <li key={p.key} className="bg-surface">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local previews before upload */}
                    <img src={p.url} alt="" className="size-full object-cover" />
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

      <Section title="Rooms and guests">
        <div className="grid grid-cols-2 gap-5 md:grid-cols-5">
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
        hint="In naira. The total a guest sees is nightly price times nights, plus cleaning."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {(
            [
              ["pricePerNight", "Price per night", apartment?.pricePerNight],
              ["cleaningFee", "Cleaning fee, per stay", apartment?.cleaningFee],
              ["cautionFee", "Caution deposit", apartment?.cautionFee],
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
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1000}
                  defaultValue={value}
                  className={`${inputClass} pl-8`}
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
                      placeholder="No parties or events."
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
        hint="Keeps availability in step with Airbnb. The link is stored privately and never shown on the site."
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
            defaultChecked={editing}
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
          <SubmitButton pending={pending}>{editing ? "Save changes" : "Add apartment"}</SubmitButton>
        </div>
      </div>
    </form>
  );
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
