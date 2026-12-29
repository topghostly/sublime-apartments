"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Editor } from "@portabletext/editor";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleAlert,
  CircleCheck,
  Ellipsis,
  Eye,
  History,
  PenLine,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import {
  deletePost,
  discardChanges,
  publishPost,
  saveDraft,
  unpublishPost,
  type SaveResult,
} from "@/app/admin/(panel)/blog/actions";
import { inputClass } from "@/components/admin/form-kit";
import { StatusPill } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import {
  CATEGORY_MAX,
  EXCERPT_MAX,
  TITLE_SOFT_MAX,
  STATUS_LABEL,
  categoryError,
  emptyPost,
  matchCategory,
  publishErrors,
  sameForm,
  savedAgo,
  slugify,
  type BodyBlock,
  type PostErrors,
  type PostForm,
  type PostStatus,
} from "@/lib/blog-editor";
import type { EditablePost } from "@/lib/data/blog-admin";
import { CoverField } from "./cover-field";
import { DeviceToggle, PostPreview, type Device } from "./post-preview";
import { Modal } from "./modal";

// The text editor runs in the browser only: it needs the page's selection and layout.
const RichText = dynamic(() => import("./rich-text").then((m) => m.RichText), {
  ssr: false,
  loading: () => (
    <div className="min-h-[28rem] bg-paper shadow-[inset_0_0_0_1px_var(--color-line)]" aria-hidden="true" />
  ),
});

// The blog editor. Writing saves a draft by itself a moment after each change; the website
// only changes when Publish is pressed. Everything a post needs before it can go live is
// listed beside the form and ticked off as it's filled in.

type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; at: number }
  | { kind: "error"; message: string; signedOut: boolean }
  | { kind: "conflict" };

type Notice = { tone: "ok" | "bad"; text: string; link?: string };
type Confirm = "delete" | "unpublish" | "discard";

const AUTOSAVE_MS = 1500;
const OFFLINE_MESSAGE = "Couldn't save. Check your connection and try again.";
const OFFLINE: SaveResult = { ok: false, reason: "error", message: OFFLINE_MESSAGE };

/** Field ids, in the order they appear, for jumping to the first thing that needs fixing. */
const FIELD_IDS: [keyof PostErrors, string][] = [
  ["title", "post-title"],
  ["excerpt", "post-excerpt"],
  ["cover", "post-cover"],
  ["coverAlt", "post-cover-alt"],
  ["body", "post-body"],
  ["category", "post-category"],
  ["publishedAt", "post-date"],
  ["author", "post-author"],
  ["slug", "post-slug"],
];

function focusField(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.focus({ preventScroll: true });
  });
}

/** Calls a server action; a dropped connection becomes an ordinary failure. */
async function call(action: () => Promise<SaveResult>): Promise<SaveResult> {
  try {
    return await action();
  } catch {
    return OFFLINE;
  }
}

/**
 * Makes the website show a publish or unpublish on the very next visit. Best effort: Sanity's
 * webhook does the same within seconds if this doesn't get through.
 */
async function refreshWebsite() {
  await fetch("/admin/refresh-blog", { method: "POST" }).catch(() => undefined);
}

function useNow(every = 30_000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, every);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [every]);
  return now;
}

/** A textarea that grows with its text instead of scrolling. */
function useAutoGrow(value: string) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return ref;
}

export function PostEditor({
  post,
  today,
  categories,
  restored = false,
}: {
  post: EditablePost | null;
  today: string;
  /** Categories the posts use, most used first. */
  categories: string[];
  /** Just restored from Earlier versions: say so once. */
  restored?: boolean;
}) {
  const router = useRouter();
  const [initial] = useState(() => post?.form ?? emptyPost(today));
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<PostStatus | null>(post?.status ?? null);
  const [liveSlug, setLiveSlug] = useState(post?.liveSlug ?? null);
  const [save, setSave] = useState<SaveState>(
    post ? { kind: "saved", at: Date.parse(post.updatedAt) } : { kind: "idle" },
  );
  // The web address follows the title until someone edits it, or the post has been live.
  const [autoSlug, setAutoSlug] = useState(
    () => !post?.liveSlug && (!initial.slug || initial.slug === slugify(initial.title)),
  );
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState<PostErrors>({});
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [device, setDevice] = useState<Device>("phone");
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [busy, setBusy] = useState<"publish" | Confirm | null>(null);
  const [notice, setNotice] = useState<Notice | null>(
    restored
      ? {
          tone: "ok",
          text:
            post?.status === "published"
              ? "Earlier version restored. It's the version on the website, so there's nothing to publish."
              : "Earlier version restored. Check it over, then publish to put it on the website.",
        }
      : null,
  );
  const [bodyKey, setBodyKey] = useState(0);
  // For rendering: what the server last saved, and the post's id once it has one.
  const [savedForm, setSavedForm] = useState(initial);
  const [postId, setPostId] = useState(post?.id ?? null);
  const now = useNow();

  // What the server has, and the latest form, for saves that run after a render.
  const meta = useRef({ id: post?.id ?? null, rev: post?.rev ?? null });
  const saved = useRef(initial);
  const latest = useRef(form);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const pending = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blocked = useRef(false);
  const leaving = useRef(false);

  const editorRef = useRef<Editor | null>(null);

  const dirty = !sameForm(form, savedForm);
  const missing = publishErrors(form);
  const errors: PostErrors = { ...(tried ? missing : {}), ...serverErrors };

  /** Runs saves and publishes one after another, so they never overtake each other. */
  const enqueue = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    pending.current += 1;
    const run = queue.current.then(task).finally(() => {
      pending.current -= 1;
    });
    queue.current = run.catch(() => undefined);
    return run;
  }, []);

  /** Takes in the server's answer. True when it saved. */
  const apply = useCallback((r: SaveResult, snapshot: PostForm): boolean => {
    if (r.ok) {
      const first = meta.current.id === null;
      meta.current = { id: r.id, rev: r.rev };
      saved.current = r.form ?? snapshot;
      setSavedForm(saved.current);
      setPostId(r.id);
      setStatus(r.status);
      setLiveSlug(r.liveSlug);
      setSave({ kind: "saved", at: Date.parse(r.savedAt) });
      // The new post now has an address of its own: a refresh opens it instead of a blank one.
      if (first) window.history.replaceState(null, "", `/admin/blog/${r.id}`);
      return true;
    }
    if (r.reason === "conflict") {
      blocked.current = true;
      setSave({ kind: "conflict" });
    } else if (r.reason === "signed-out" || r.reason === "error") {
      setSave({ kind: "error", message: r.message, signedOut: r.reason === "signed-out" });
    }
    return false;
  }, []);

  /** Takes the text as the editor has it now, in case its last change event is still on the way. */
  const syncBody = useCallback(() => {
    const value = editorRef.current?.getSnapshot().context.value;
    if (!value) return;
    const body = value as BodyBlock[];
    if (JSON.stringify(body) === JSON.stringify(latest.current.body)) return;
    latest.current = { ...latest.current, body };
    setForm(latest.current);
  }, []);

  const saveNow = useCallback(
    () =>
      enqueue(async () => {
        syncBody();
        const snapshot = latest.current;
        if (sameForm(snapshot, saved.current)) return true;
        if (blocked.current) return false;
        setSave({ kind: "saving" });
        const r = await call(() => saveDraft(meta.current.id, snapshot, meta.current.rev));
        if (!r.ok && r.reason === "invalid") {
          setServerErrors(r.errors ?? {});
          setSave({ kind: "error", message: r.message, signedOut: false });
          return false;
        }
        return apply(r, snapshot);
      }),
    [apply, enqueue, syncBody],
  );

  const cancelTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  // The "restored" notice shows once: a refresh opens the editor without it.
  useEffect(() => {
    if (restored) window.history.replaceState(null, "", window.location.pathname);
  }, [restored]);

  // Autosave: a moment after the last change. A new post saves once something is written.
  useEffect(() => {
    if (!dirty || blocked.current) return;
    if (!meta.current.id && sameForm(form, emptyPost(today))) return;
    cancelTimer();
    timer.current = setTimeout(() => void saveNow(), AUTOSAVE_MS);
    return cancelTimer;
  }, [form, dirty, saveNow, today]);

  // Leaving with unsaved work: the browser asks first. Leaving inside the admin saves it.
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (leaving.current) return;
      if (pending.current > 0 || !sameForm(latest.current, saved.current)) e.preventDefault();
    };
    const onOnline = () => void saveNow();
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("online", onOnline);
      if (!leaving.current && !sameForm(latest.current, saved.current)) void saveNow();
    };
  }, [saveNow]);

  // Ctrl+S or Cmd+S saves straight away instead of opening the browser's "Save page".
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        cancelTimer();
        void saveNow();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saveNow]);

  // `latest` is updated here, not after the render: Publish pressed right after a change sees it.
  const update = (patch: Partial<PostForm>) => {
    const next = { ...latest.current, ...patch };
    if (autoSlug && patch.title !== undefined) next.slug = slugify(next.title);
    latest.current = next;
    setForm(next);
    if (patch.slug !== undefined || (autoSlug && patch.title !== undefined)) setServerErrors({});
  };

  const retry = () => {
    if (save.kind === "error") setSave({ kind: "saving" });
    void saveNow();
  };

  const backToList = async () => {
    cancelTimer();
    if (!(await saveNow())) return;
    leaving.current = true;
    router.push("/admin/blog");
  };

  const openHistory = async () => {
    cancelTimer();
    if (!(await saveNow())) return;
    leaving.current = true;
    router.push(`/admin/blog/${meta.current.id}/history`);
  };

  const publish = async () => {
    setTried(true);
    setNotice(null);
    syncBody();
    const errs = publishErrors(latest.current);
    const first = FIELD_IDS.find(([key]) => errs[key]);
    if (first) {
      setMode("write");
      setNotice({
        tone: "bad",
        text: "A few things are missing before this can go live. They're marked below.",
      });
      focusField(first[1]);
      return;
    }
    cancelTimer();
    setBusy("publish");
    const wasLive = !!liveSlug;
    const result = await enqueue(async () => {
      const snapshot = latest.current;
      const r = await call(() => publishPost(meta.current.id, snapshot, meta.current.rev));
      return { r, saved: apply(r, snapshot), slug: snapshot.slug };
    });
    if (result.saved) await refreshWebsite();
    setBusy(null);
    if (result.saved) {
      setTried(false);
      setAutoSlug(false);
      setNotice({
        tone: "ok",
        text: wasLive ? "Your changes are live on the website." : "Published. The post is on the website.",
        link: `/blog/${result.slug}`,
      });
    } else if (!result.r.ok && result.r.reason === "invalid") {
      setServerErrors(result.r.errors ?? {});
      setNotice({ tone: "bad", text: result.r.message });
      const field = FIELD_IDS.find(([key]) => result.r.ok === false && result.r.errors?.[key]);
      if (field) focusField(field[1]);
    } else if (!result.r.ok && result.r.reason === "error") {
      setNotice({ tone: "bad", text: result.r.message });
    }
  };

  const runConfirmed = async (what: Confirm) => {
    const id = meta.current.id;
    cancelTimer();
    setBusy(what);

    if (what === "delete") {
      // Inside the queue: a first autosave still on its way may be what gives the post an id.
      const r = await enqueue(async (): Promise<{ ok: boolean; message?: string }> => {
        const current = meta.current.id;
        if (!current) return { ok: true };
        return deletePost(current).catch(() => ({ ok: false, message: OFFLINE_MESSAGE }));
      });
      if (r.ok) {
        leaving.current = true;
        router.push("/admin/blog");
        return;
      }
      setBusy(null);
      setConfirm(null);
      setNotice({ tone: "bad", text: r.message ?? OFFLINE_MESSAGE });
      return;
    }

    // Unpublishing keeps the latest writing as the draft, so save it first.
    if (what === "unpublish" && !(await saveNow())) {
      setBusy(null);
      setConfirm(null);
      return;
    }
    const result = await enqueue(async () => {
      const snapshot = latest.current;
      const action = what === "unpublish" ? unpublishPost : discardChanges;
      const r = await call(() => action(id!, meta.current.rev!));
      return { r, saved: apply(r, snapshot) };
    });
    if (result.saved && what === "unpublish") await refreshWebsite();
    setBusy(null);
    setConfirm(null);
    if (!result.saved) {
      if (!result.r.ok && result.r.reason === "error") setNotice({ tone: "bad", text: result.r.message });
      return;
    }
    if (what === "discard" && result.r.ok && result.r.form) {
      const live = result.r.form;
      setForm(live);
      latest.current = live;
      setBodyKey((k) => k + 1);
      setAutoSlug(false);
      setNotice({ tone: "ok", text: "Changes discarded. This is the version on the website." });
    } else {
      setNotice({ tone: "ok", text: "Taken off the website. It's kept here as a draft." });
    }
  };

  /* ---------- What the bar says ---------- */

  const statusLabel = STATUS_LABEL[status ?? "draft"];
  const saveLine =
    save.kind === "conflict" || save.kind === "error"
      ? "Not saved"
      : save.kind === "saving" || dirty
        ? postId || !sameForm(form, emptyPost(today))
          ? "Saving…"
          : "Not saved yet"
        : save.kind === "saved"
          ? `Saved ${now ? savedAgo(save.at, now) : ""}`.trim()
          : "Saves as you write";
  const isCleanLive = status === "published" && !dirty;
  const publishLabel = busy === "publish" ? "Publishing…" : liveSlug ? "Publish changes" : "Publish";

  return (
    <div className="-mx-5 -mt-8 md:-mx-8 md:-mt-10">
      {/* Action bar */}
      <div className="sticky top-16 z-30 flex h-15 items-center gap-2 border-b border-line bg-paper/95 px-3 backdrop-blur-md sm:gap-3 md:px-6 lg:top-0">
        <Link
          href="/admin/blog"
          onClick={(e) => {
            e.preventDefault();
            void backToList();
          }}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[2px] px-2 text-[0.9375rem] text-muted hover:bg-surface hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4.5" />
          <span className="hidden sm:inline">All posts</span>
          <span className="sr-only sm:hidden">All posts</span>
        </Link>
        <span aria-hidden="true" className="hidden h-6 w-px bg-line sm:block" />
        <div className="min-w-0 leading-tight">
          <StatusPill status={statusLabel} />
          <p
            role="status"
            className={`truncate text-[0.75rem] ${save.kind === "error" || save.kind === "conflict" ? "text-bad" : "text-muted"}`}
          >
            {saveLine}
          </p>
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            role="group"
            aria-label="View"
            className="hidden h-10 items-center rounded-[2px] bg-surface p-1 text-[0.875rem] md:flex"
          >
            {(["write", "preview"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
                className="h-8 rounded-[2px] px-3 text-muted aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
              >
                {m === "write" ? "Write" : "Preview"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setMode(mode === "write" ? "preview" : "write")}
            aria-label={mode === "write" ? "Preview the post" : "Back to writing"}
            className="grid size-10 place-items-center rounded-[2px] text-ink/80 hover:bg-surface md:hidden"
          >
            {mode === "write" ? (
              <Eye aria-hidden="true" strokeWidth={1.5} className="size-5" />
            ) : (
              <PenLine aria-hidden="true" strokeWidth={1.5} className="size-5" />
            )}
          </button>
          <MoreMenu
            liveSlug={liveSlug}
            canDiscard={status === "changes"}
            canUnpublish={!!liveSlug}
            canDelete={!!postId || !sameForm(form, emptyPost(today))}
            onHistory={postId ? () => void openHistory() : null}
            onPick={setConfirm}
          />
          {isCleanLive ? (
            <span className="hidden h-10 items-center gap-1.5 px-2 text-[0.9375rem] text-ok sm:inline-flex">
              <Check aria-hidden="true" strokeWidth={2} className="size-4" />
              Live
            </span>
          ) : (
            <Button
              size="sm"
              onClick={() => void publish()}
              disabled={busy !== null || save.kind === "conflict"}
              className="max-sm:[&>span]:px-3"
            >
              <span className="sm:hidden">{busy === "publish" ? "Publishing…" : "Publish"}</span>
              <span className="hidden sm:inline">{publishLabel}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      {save.kind === "conflict" && (
        <Banner tone="bad">
          Someone else saved this post after you opened it, so your latest changes weren&apos;t saved over
          theirs.{" "}
          <button
            type="button"
            onClick={() => {
              leaving.current = true;
              window.location.reload();
            }}
            className="font-medium underline decoration-1 underline-offset-4"
          >
            Load their version
          </button>
        </Banner>
      )}
      {save.kind === "error" && (
        <Banner tone="bad">
          {save.message}{" "}
          {save.signedOut && (
            <a
              href="/admin/login"
              target="_blank"
              className="mr-3 font-medium underline decoration-1 underline-offset-4"
            >
              Sign in
            </a>
          )}
          <button
            type="button"
            onClick={retry}
            className="font-medium underline decoration-1 underline-offset-4"
          >
            Try again
          </button>
        </Banner>
      )}
      {notice && (
        <Banner tone={notice.tone} onClose={() => setNotice(null)}>
          {notice.text}{" "}
          {notice.link && (
            <a
              href={notice.link}
              target="_blank"
              className="inline-flex items-center gap-1 font-medium underline decoration-1 underline-offset-4"
            >
              View the post
              <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
            </a>
          )}
        </Banner>
      )}

      <div className="px-5 pt-8 pb-28 md:px-8 md:pt-10">
        {/* Writing stays mounted while previewing, so undo history and the cursor survive. */}
        <div
          hidden={mode !== "write"}
          className="lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-10 xl:gap-14"
        >
          <div className="min-w-0 space-y-9">
            <TitleField value={form.title} error={errors.title} onChange={(title) => update({ title })} />
            <ExcerptField
              value={form.excerpt}
              error={errors.excerpt}
              onChange={(excerpt) => update({ excerpt })}
            />
            <section>
              <SectionLabel>Cover photo</SectionLabel>
              <CoverField
                value={form.cover}
                onChange={(cover) => update({ cover })}
                error={errors.cover}
                altError={errors.coverAlt}
              />
            </section>
            <section>
              <SectionLabel>Post</SectionLabel>
              <div id="post-body" tabIndex={-1} className="outline-none">
                <RichText
                  key={bodyKey}
                  initialValue={form.body}
                  onChange={(body) => update({ body })}
                  invalid={!!errors.body}
                  editorRef={editorRef}
                />
              </div>
              {errors.body && <p className="mt-2 text-[0.8125rem] text-bad">{errors.body}</p>}
            </section>
          </div>

          <aside className="mt-12 lg:mt-0">
            <div className="space-y-8 lg:sticky lg:top-[calc(3.75rem+2.5rem)]">
              <Checklist form={form} missing={missing} live={isCleanLive} />
              <DetailsPanel
                form={form}
                errors={errors}
                update={update}
                categories={categories}
                setAutoSlug={setAutoSlug}
                liveSlug={liveSlug}
              />
            </div>
          </aside>
        </div>

        {mode === "preview" && (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-[52ch] text-[0.9375rem] leading-[1.55] text-muted">
                How the post will look on the website. Nothing here is live until you publish.
              </p>
              <DeviceToggle device={device} onChange={setDevice} />
            </div>
            <PostPreview form={form} device={device} />
          </div>
        )}
      </div>

      {confirm && (
        <ConfirmDialog
          what={confirm}
          live={!!liveSlug}
          busy={busy === confirm}
          onCancel={() => busy === null && setConfirm(null)}
          onConfirm={() => void runConfirmed(confirm)}
        />
      )}
    </div>
  );
}

/* ---------- Pieces ---------- */

function SectionLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  const className = "mb-3 block text-[0.875rem] font-medium";
  return htmlFor ? (
    <label htmlFor={htmlFor} className={className}>
      {children}
    </label>
  ) : (
    <h2 className={className}>{children}</h2>
  );
}

function TitleField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const ref = useAutoGrow(value);
  return (
    <div>
      <label htmlFor="post-title" className="sr-only">
        Title
      </label>
      <textarea
        ref={ref}
        id="post-title"
        rows={1}
        value={value}
        placeholder="Title"
        onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            document.getElementById("post-excerpt")?.focus();
          }
        }}
        aria-invalid={!!error}
        className="block w-full resize-none overflow-hidden border-b border-line bg-transparent pb-4 text-[1.875rem] leading-[1.15] tracking-[-0.02em] outline-none placeholder:text-muted/50 focus:border-ink aria-[invalid=true]:border-bad md:text-[2.5rem]"
      />
      {error ? (
        <p className="mt-2 text-[0.8125rem] text-bad">{error}</p>
      ) : (
        value.length > TITLE_SOFT_MAX && (
          <p className="mt-2 text-[0.8125rem] text-warn">
            Long titles get cut off when the post is shared. Try to keep it under {TITLE_SOFT_MAX} characters.
          </p>
        )
      )}
    </div>
  );
}

function ExcerptField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const ref = useAutoGrow(value);
  const over = value.length > EXCERPT_MAX;
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <label htmlFor="post-excerpt" className="text-[0.875rem] font-medium">
          Summary
        </label>
        <span className={`text-[0.8125rem] tabular-nums ${over ? "text-bad" : "text-muted"}`}>
          {value.length}/{EXCERPT_MAX}
        </span>
      </div>
      <textarea
        ref={ref}
        id="post-excerpt"
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
        placeholder="One or two sentences that make people want to read on."
        aria-invalid={!!error || over}
        className={`${inputClass} resize-none overflow-hidden leading-[1.55]`}
      />
      <p className={`mt-2 text-[0.8125rem] leading-[1.5] ${error ? "text-bad" : "text-muted"}`}>
        {error ?? "Shows on the blog page and when the post is shared on WhatsApp or social media."}
      </p>
    </div>
  );
}

function Checklist({ form, missing, live }: { form: PostForm; missing: PostErrors; live: boolean }) {
  const items: { label: string; done: boolean; target: string }[] = [
    { label: "Title", done: !missing.title, target: "post-title" },
    { label: "Summary", done: !missing.excerpt, target: "post-excerpt" },
    { label: "Cover photo", done: !missing.cover, target: "post-cover" },
    {
      label: "Cover photo description",
      done: !!form.cover && !missing.coverAlt,
      target: form.cover ? "post-cover-alt" : "post-cover",
    },
    { label: "The post itself", done: !missing.body, target: "post-body" },
    { label: "Category", done: !missing.category, target: "post-category" },
  ];
  // Rare ones only show up when something is wrong with them.
  if (missing.publishedAt) items.push({ label: "Date", done: false, target: "post-date" });
  if (missing.author) items.push({ label: "Written by", done: false, target: "post-author" });
  // An empty web address fills itself from the title, so it only counts once there is one.
  if (missing.slug && form.title.trim())
    items.push({ label: "Web address", done: false, target: "post-slug" });
  const left = items.filter((i) => !i.done).length;

  return (
    <section className="bg-paper p-5 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <h2 className="text-[0.9375rem] font-medium">
        {live ? "Live on the website" : left ? "Before you publish" : "Ready to publish"}
      </h2>
      <p className="mt-1 text-[0.8125rem] text-muted">
        {live
          ? "Edits save as a draft. Press Publish changes to update the website."
          : left
            ? `${left} ${left === 1 ? "thing" : "things"} left.`
            : "Everything the post needs is here."}
      </p>
      <ul className="mt-4 space-y-1">
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              onClick={() => focusField(item.target)}
              className="flex w-full items-center gap-2.5 rounded-[2px] py-1 text-left text-[0.875rem] hover:text-ink"
            >
              {item.done ? (
                <CircleCheck aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0 text-ok" />
              ) : (
                <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-ink/25" />
              )}
              <span className={item.done ? "text-muted line-through decoration-ink/20" : ""}>
                {item.label}
              </span>
              <span className="sr-only">{item.done ? "(done)" : "(still needed)"}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DetailsPanel({
  form,
  errors,
  update,
  categories,
  setAutoSlug,
  liveSlug,
}: {
  form: PostForm;
  errors: PostErrors;
  update: (patch: Partial<PostForm>) => void;
  categories: string[];
  setAutoSlug: (v: boolean) => void;
  liveSlug: string | null;
}) {
  const host = site.url.replace(/^https?:\/\//, "");
  const fromTitle = slugify(form.title);
  // A live post's address only changes when someone asks: it stops following the title.
  const generate = () => {
    if (!liveSlug) setAutoSlug(true);
    update({ slug: fromTitle });
  };
  return (
    <section className="space-y-7">
      <CategoryField
        value={form.category}
        known={categories}
        error={errors.category}
        onChange={(category) => update({ category })}
      />

      <div>
        <label htmlFor="post-date" className="mb-3 block text-[0.875rem] font-medium">
          Date
        </label>
        <input
          id="post-date"
          type="date"
          value={form.publishedAt}
          onChange={(e) => update({ publishedAt: e.target.value })}
          aria-invalid={!!errors.publishedAt}
          className={inputClass}
        />
        <p className={`mt-2 text-[0.8125rem] ${errors.publishedAt ? "text-bad" : "text-muted"}`}>
          {errors.publishedAt ?? "Shown on the post. Posts are listed newest first."}
        </p>
      </div>

      <div>
        <label htmlFor="post-author" className="mb-3 block text-[0.875rem] font-medium">
          Written by
        </label>
        <input
          id="post-author"
          value={form.author}
          onChange={(e) => update({ author: e.target.value })}
          aria-invalid={!!errors.author}
          className={inputClass}
        />
        {errors.author && <p className="mt-2 text-[0.8125rem] text-bad">{errors.author}</p>}
      </div>

      <div>
        <label htmlFor="post-slug" className="mb-3 block text-[0.875rem] font-medium">
          Web address
        </label>
        <div
          className={`flex items-stretch rounded-[2px] bg-paper text-[0.9375rem] ${
            errors.slug
              ? "shadow-[inset_0_0_0_1px_var(--color-bad)]"
              : "shadow-[inset_0_0_0_1px_var(--color-line)] focus-within:shadow-[inset_0_0_0_1px_var(--color-ink)]"
          }`}
        >
          <span className="flex items-center pl-3.5 text-muted select-none">/blog/</span>
          <input
            id="post-slug"
            value={form.slug}
            onChange={(e) => {
              setAutoSlug(false);
              update({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") });
            }}
            onBlur={() => form.slug && update({ slug: slugify(form.slug) })}
            aria-invalid={!!errors.slug}
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent py-3 pr-2 outline-none"
          />
          <button
            type="button"
            onClick={generate}
            disabled={!fromTitle || form.slug === fromTitle}
            title={
              !fromTitle
                ? "Write a title first"
                : form.slug === fromTitle
                  ? "Already made from the title"
                  : "Make the web address from the title"
            }
            className="m-1 flex shrink-0 items-center gap-1.5 rounded-[2px] px-2.5 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-ink/[0.06] disabled:text-muted disabled:hover:bg-transparent"
          >
            <RefreshCw aria-hidden size={14} strokeWidth={1.75} />
            Generate
          </button>
        </div>
        {errors.slug ? (
          <p className="mt-2 text-[0.8125rem] text-bad">{errors.slug}</p>
        ) : liveSlug && form.slug !== liveSlug ? (
          <p className="mt-2 text-[0.8125rem] leading-[1.5] text-warn">
            Changing this after publishing breaks links people have already shared.{" "}
            <button
              type="button"
              onClick={() => update({ slug: liveSlug })}
              className="underline decoration-1 underline-offset-4"
            >
              Keep /blog/{liveSlug}
            </button>
          </p>
        ) : (
          <p className="mt-2 text-[0.8125rem] leading-[1.5] break-all text-muted">
            {form.slug
              ? `${host}/blog/${form.slug}`
              : "Made from the title as you type it, or press Generate."}
          </p>
        )}
      </div>
    </section>
  );
}

/** Pick a category the posts already use, or add one. "food" typed joins "Food". */
function CategoryField({
  value,
  known,
  error,
  onChange,
}: {
  value: string;
  known: string[];
  error?: string;
  onChange: (category: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [typed, setTyped] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const isValue = (c: string) => !!value && matchCategory(value, [c]) === c;
  // The post's own category stays on the list, even when no other post uses it yet.
  const options = value && !known.some(isValue) ? [...known, value] : known;

  useEffect(() => {
    if (adding) input.current?.focus();
  }, [adding]);

  const close = () => {
    setAdding(false);
    setTyped("");
    setProblem(null);
    requestAnimationFrame(() => addButton.current?.focus());
  };
  const add = () => {
    if (!typed.trim()) return close();
    const name = matchCategory(typed, options);
    const wrong = categoryError(name);
    if (wrong) return setProblem(wrong);
    onChange(name);
    close();
  };

  const shown = problem ?? error;
  return (
    <div>
      <p id="post-category-label" className="mb-3 text-[0.875rem] font-medium">
        Category
      </p>
      <div className="flex flex-wrap gap-2">
        <div
          id="post-category"
          role="radiogroup"
          aria-labelledby="post-category-label"
          tabIndex={-1}
          className="contents"
        >
          {options.map((c) => {
            const on = isValue(c);
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange(c)}
                className={`h-9 rounded-full px-4 text-[0.875rem] transition-colors ${
                  on
                    ? "bg-ink text-paper"
                    : `bg-paper text-ink/80 hover:text-ink ${error ? "shadow-[inset_0_0_0_1px_var(--color-bad)]" : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-ink)]"}`
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
        {!adding && (
          <button
            ref={addButton}
            type="button"
            onClick={() => setAdding(true)}
            className="flex h-9 items-center gap-1.5 rounded-full border border-dashed border-line px-4 text-[0.875rem] text-ink/80 transition-colors hover:border-ink hover:text-ink"
          >
            <Plus aria-hidden size={14} strokeWidth={1.75} />
            New category
          </button>
        )}
      </div>

      {adding && (
        <div className="mt-3 flex gap-2">
          <input
            ref={input}
            value={typed}
            onChange={(e) => {
              setTyped(e.target.value);
              setProblem(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              } else if (e.key === "Escape") {
                e.preventDefault();
                close();
              }
            }}
            maxLength={CATEGORY_MAX}
            placeholder="For example, Nightlife"
            aria-label="New category"
            aria-invalid={!!problem}
            className={`${inputClass} h-12 min-w-0 flex-1`}
          />
          <Button type="button" onClick={add}>
            Add
          </Button>
          <button
            type="button"
            onClick={close}
            aria-label="Cancel"
            className="grid size-12 shrink-0 place-items-center text-muted hover:text-ink"
          >
            <X aria-hidden size={18} strokeWidth={1.75} />
          </button>
        </div>
      )}

      <p className={`mt-2 text-[0.8125rem] leading-[1.5] ${shown ? "text-bad" : "text-muted"}`}>
        {shown ??
          "Shown on the post and its card. Reuse one when it fits, so related posts are shown together."}
      </p>
    </div>
  );
}

function Banner({
  tone,
  onClose,
  children,
}: {
  tone: "ok" | "bad";
  onClose?: () => void;
  children: ReactNode;
}) {
  const Icon = tone === "ok" ? CircleCheck : CircleAlert;
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={`flex items-start gap-3 border-b border-line px-5 py-3 text-[0.9375rem] leading-[1.5] md:px-8 ${
        tone === "bad" ? "bg-bad/8 text-bad" : "bg-ok/8 text-ink"
      }`}
    >
      <Icon
        aria-hidden="true"
        strokeWidth={1.5}
        className={`mt-0.5 size-[1.125rem] shrink-0 ${tone === "ok" ? "text-ok" : ""}`}
      />
      <p className="min-w-0 flex-1">{children}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss"
          className="-my-1 grid size-8 shrink-0 place-items-center rounded-[2px] text-muted hover:text-ink"
        >
          <X aria-hidden="true" strokeWidth={1.5} className="size-4" />
        </button>
      )}
    </div>
  );
}

function MoreMenu({
  liveSlug,
  canDiscard,
  canUnpublish,
  canDelete,
  onHistory,
  onPick,
}: {
  liveSlug: string | null;
  canDiscard: boolean;
  canUnpublish: boolean;
  canDelete: boolean;
  /** Opens Earlier versions, once the post has been saved. */
  onHistory: (() => void) | null;
  onPick: (what: Confirm) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!liveSlug && !onHistory && !canDiscard && !canUnpublish && !canDelete) return null;
  const item =
    "flex w-full items-center gap-2 px-4 py-2.5 text-left text-[0.9375rem] hover:bg-surface focus-visible:bg-surface focus-visible:outline-none";
  const pick = (what: Confirm) => {
    setOpen(false);
    onPick(what);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="More"
        className="grid size-10 place-items-center rounded-[2px] text-ink/80 hover:bg-surface aria-expanded:bg-surface"
      >
        <Ellipsis aria-hidden="true" strokeWidth={1.5} className="size-5" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-full right-0 z-40 mt-1 w-60 bg-paper py-1.5 shadow-[0_0_0_1px_var(--color-line),0_16px_40px_-12px_rgb(0_0_0/0.2)]"
        >
          {liveSlug && (
            <a
              role="menuitem"
              href={`/blog/${liveSlug}`}
              target="_blank"
              className={item}
              onClick={() => setOpen(false)}
            >
              View on the website
              <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="ml-auto size-4 text-muted" />
            </a>
          )}
          {onHistory && (
            <button
              role="menuitem"
              type="button"
              className={item}
              onClick={() => {
                setOpen(false);
                onHistory();
              }}
            >
              Earlier versions
              <History aria-hidden="true" strokeWidth={1.5} className="ml-auto size-4 text-muted" />
            </button>
          )}
          {canDiscard && (
            <button role="menuitem" type="button" className={item} onClick={() => pick("discard")}>
              Discard changes
            </button>
          )}
          {canUnpublish && (
            <button role="menuitem" type="button" className={item} onClick={() => pick("unpublish")}>
              Take off the website
            </button>
          )}
          {canDelete && (
            <>
              <div aria-hidden="true" className="my-1.5 border-t border-line" />
              <button
                role="menuitem"
                type="button"
                className={`${item} text-bad`}
                onClick={() => pick("delete")}
              >
                Delete post
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const CONFIRM_TEXT: Record<
  Confirm,
  { title: string; body: (live: boolean) => string; action: string; busy: string }
> = {
  delete: {
    title: "Delete this post?",
    body: (live) =>
      live
        ? "It comes off the website straight away and is deleted for good. This can't be undone."
        : "The draft is deleted for good. This can't be undone.",
    action: "Delete post",
    busy: "Deleting…",
  },
  unpublish: {
    title: "Take this post off the website?",
    body: () =>
      "It stays here as a draft, so you can publish it again later. Links people have shared stop working until then.",
    action: "Take it off",
    busy: "Taking it off…",
  },
  discard: {
    title: "Discard your changes?",
    body: () =>
      "The post goes back to the version on the website. Your changes stay under Earlier versions, in case you want them back.",
    action: "Discard changes",
    busy: "Discarding…",
  },
};

function ConfirmDialog({
  what,
  live,
  busy,
  onCancel,
  onConfirm,
}: {
  what: Confirm;
  live: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const text = CONFIRM_TEXT[what];
  const danger = what !== "unpublish";
  return (
    <Modal title={text.title} onClose={onCancel}>
      <p className="text-[0.9375rem] leading-[1.6] text-muted">{text.body(live)}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="h-10 px-4 text-[0.9375rem] text-muted hover:text-ink"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          autoFocus
          className={`h-10 rounded-[2px] px-4 text-[0.9375rem] font-medium text-paper disabled:opacity-60 ${danger ? "bg-bad" : "bg-ink"}`}
        >
          {busy ? text.busy : text.action}
        </button>
      </div>
    </Modal>
  );
}
