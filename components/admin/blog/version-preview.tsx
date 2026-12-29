"use client";

import { useState, useTransition } from "react";
import { RotateCcw } from "lucide-react";
import { restoreVersion } from "@/app/admin/(panel)/blog/actions";
import { Button } from "@/components/ui/button";
import type { PostForm } from "@/lib/blog-editor";
import { DeviceToggle, PostPreview, type Device } from "./post-preview";

/** One earlier version: what it said, and the button that brings it back. */
export function VersionPreview({
  postId,
  versionId,
  form,
  heading,
  byline,
  inEditor,
  onWebsite,
  hasChanges,
}: {
  postId: string;
  versionId: string;
  form: PostForm;
  heading: string;
  byline: string;
  /** It's the post as the editor has it now: nothing to restore. */
  inEditor: boolean;
  /** It's the version on the website. */
  onWebsite: boolean;
  /** The editor has changes that aren't on the website yet. */
  hasChanges: boolean;
}) {
  const [device, setDevice] = useState<Device>("phone");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const restore = () =>
    start(async () => {
      setMessage(null);
      try {
        // On success this opens the editor, so there's nothing to do after it.
        const result = await restoreVersion(postId, versionId);
        if (result) setMessage(result.message);
      } catch {
        setMessage("Couldn't reach the website. Check your connection and try again.");
      }
    });

  const explain = inEditor
    ? "This is the post as it is in the editor now."
    : onWebsite && hasChanges
      ? "This is the version on the website. Restoring it puts the editor back to it; your unpublished changes stay in this list."
      : "Restoring puts this version in the editor as a draft. The website stays as it is until you publish, and the version you have now stays in this list.";

  return (
    <section aria-label="Selected version">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 border-b border-line pb-5">
        <div className="min-w-0">
          <h2 className="text-[1.0625rem] font-medium tracking-[-0.01em]">{heading}</h2>
          <p className="mt-1 text-[0.875rem] text-muted">{byline}</p>
        </div>
        {!inEditor && (
          <Button size="sm" icon={RotateCcw} onClick={restore} disabled={pending}>
            {pending ? "Restoring…" : "Restore this version"}
          </Button>
        )}
      </div>
      {message && (
        <p role="alert" className="mt-4 text-[0.9375rem] text-bad">
          {message}
        </p>
      )}
      <div className="mt-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[56ch] text-[0.9375rem] leading-[1.55] text-muted">{explain}</p>
        <div className="max-md:hidden">
          <DeviceToggle device={device} onChange={setDevice} />
        </div>
      </div>
      <PostPreview form={form} device={device} />
    </section>
  );
}
