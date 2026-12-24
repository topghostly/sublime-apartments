"use client";

import { useRef, useState, type ReactNode, type Ref } from "react";
import Image from "next/image";
import {
  defineAnnotation,
  defineBlockObject,
  defineDecorator,
  defineSchema,
  defineTextBlock,
  EditorProvider,
  PortableTextEditable,
  useEditor,
  useEditorSelector,
  type BlockObjectRenderProps,
  type BlockPath,
  type Editor,
  type EditorSelection,
  type PortableTextBlock,
  type TextBlockRenderProps,
} from "@portabletext/editor";
import { EditorRefPlugin, EventListenerPlugin, NodePlugin } from "@portabletext/editor/plugins";
import {
  getActiveAnnotations,
  getActiveStyle,
  getFocusTextBlock,
  isActiveDecorator,
  isActiveListItem,
  isSelectionCollapsed,
} from "@portabletext/editor/selectors";
import { ListIndexProvider, useListIndex } from "@portabletext/plugin-list-index";
import { MarkdownShortcutsPlugin } from "@portabletext/plugin-markdown-shortcuts";
import { PasteLinkPlugin } from "@portabletext/plugin-paste-link";
import {
  Bold,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  LoaderCircle,
  Pencil,
  Redo2,
  Trash2,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import { inputClass } from "@/components/admin/form-kit";
import { normaliseHref, type BodyBlock } from "@/lib/blog-editor";
import { photoSrc } from "@/lib/sanity/image";
import { Modal } from "./modal";
import { uploadBlogPhoto } from "./upload";

// The post body: Sanity's Portable Text editor with our own toolbar, set close to how the
// post looks on the website. Saves the same portable text the website renders.

const schemaDefinition = defineSchema({
  decorators: [{ name: "strong" }, { name: "em" }],
  styles: [{ name: "normal" }, { name: "h2" }, { name: "h3" }, { name: "blockquote" }],
  lists: [{ name: "bullet" }, { name: "number" }],
  annotations: [{ name: "link", fields: [{ name: "href", type: "string" }] }],
  blockObjects: [
    {
      name: "image",
      fields: [
        { name: "asset", type: "object" },
        { name: "alt", type: "string" },
        { name: "caption", type: "string" },
        { name: "hotspot", type: "object" },
        { name: "crop", type: "object" },
      ],
    },
  ],
});

const STYLES = [
  { value: "normal", label: "Paragraph" },
  { value: "h2", label: "Heading" },
  { value: "h3", label: "Small heading" },
  { value: "blockquote", label: "Quote" },
];

/* ---------- How each piece looks while writing ---------- */

const bodyText = "text-[1.0625rem] leading-[1.7]";

function TextBlock({ attributes, children, node, path }: TextBlockRenderProps) {
  const index = useListIndex(path);
  if (node.listItem) {
    const marker =
      node.listItem === "number" ? (
        <span className="text-muted tabular-nums">{index ?? 1}.</span>
      ) : (
        <span className="mt-[0.75em] block size-1.5 rounded-full bg-ink/40" />
      );
    return (
      <div
        {...attributes}
        className={`my-1.5 grid grid-cols-[1.75rem_1fr] ${bodyText}`}
        style={{ paddingLeft: `${((node.level ?? 1) - 1) * 1.5}rem` }}
      >
        <span contentEditable={false} aria-hidden="true" className="block select-none">
          {marker}
        </span>
        <div>{children}</div>
      </div>
    );
  }
  switch (node.style) {
    case "h2":
      return (
        <h2 {...attributes} className="mt-9 mb-3 text-h3">
          {children}
        </h2>
      );
    case "h3":
      return (
        <h3 {...attributes} className="mt-7 mb-2 text-[1.125rem] leading-[1.4] font-medium">
          {children}
        </h3>
      );
    case "blockquote":
      return (
        <blockquote
          {...attributes}
          className="my-6 border-l border-ink pl-5 text-[1.25rem] leading-[1.4] font-light"
        >
          {children}
        </blockquote>
      );
    default:
      return (
        <p {...attributes} className={`my-3 ${bodyText}`}>
          {children}
        </p>
      );
  }
}

const nodes = [
  defineTextBlock({ type: "block", render: (props) => <TextBlock {...props} /> }),
  defineDecorator({
    type: "strong",
    render: ({ children }) => <strong className="font-semibold">{children}</strong>,
  }),
  defineDecorator({ type: "em", render: ({ children }) => <em>{children}</em> }),
  defineAnnotation({
    type: "link",
    render: ({ children }) => <span className="underline decoration-1 underline-offset-4">{children}</span>,
  }),
  defineBlockObject({ type: "image", render: (props) => <PhotoBlock {...props} /> }),
];

/* ---------- Photos in the post ---------- */

type Photo = { asset?: { _ref?: string }; alt?: string; caption?: string };

function PhotoBlock({ attributes, children, node, path, selected }: BlockObjectRenderProps) {
  const editor = useEditor();
  const photo = node as Photo;
  const [editing, setEditing] = useState(false);
  const missingAlt = !photo.alt?.trim();
  const at = path as BlockPath;

  return (
    <div {...attributes} className="my-6">
      <div
        contentEditable={false}
        className={`bg-surface p-2 ${selected ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}
      >
        {photo.asset?._ref && (
          <div className="relative aspect-[3/2] overflow-hidden bg-surface-2">
            <Image
              src={photoSrc(photo, 1200)}
              alt={photo.alt ?? ""}
              fill
              sizes="640px"
              className="object-cover"
            />
          </div>
        )}
        <div className="flex flex-wrap items-start justify-between gap-3 px-1 pt-3 pb-1">
          <div className="min-w-0 text-[0.875rem] leading-[1.5]">
            {missingAlt ? (
              <p className="flex items-center gap-1.5 text-warn">
                <TriangleAlert aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
                Add a description of this photo
              </p>
            ) : (
              <p className="truncate">{photo.alt}</p>
            )}
            {photo.caption && <p className="truncate text-muted">Caption: {photo.caption}</p>}
          </div>
          <div className="flex shrink-0 gap-1">
            <SmallButton
              onClick={() => setEditing(true)}
              icon={<Pencil className="size-3.5" strokeWidth={1.5} />}
            >
              Details
            </SmallButton>
            <SmallButton
              onClick={() => editor.send({ type: "delete.block", at })}
              icon={<Trash2 className="size-3.5" strokeWidth={1.5} />}
            >
              Remove
            </SmallButton>
          </div>
        </div>
      </div>
      {children}
      {editing && (
        <PhotoDetailsDialog
          photo={photo}
          onClose={() => setEditing(false)}
          onSave={(alt, caption) => {
            editor.send({ type: "block.set", at, props: { alt, caption } });
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}

function SmallButton({
  onClick,
  icon,
  children,
}: {
  onClick: () => void;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded-[2px] px-2.5 text-[0.8125rem] text-ink/80 hover:bg-paper hover:text-ink"
    >
      {icon}
      {children}
    </button>
  );
}

function PhotoDetailsDialog({
  photo,
  onClose,
  onSave,
}: {
  photo: Photo;
  onClose: () => void;
  onSave: (alt: string, caption: string) => void;
}) {
  const [alt, setAlt] = useState(photo.alt ?? "");
  const [caption, setCaption] = useState(photo.caption ?? "");
  return (
    <Modal title="Photo details" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(alt.trim(), caption.trim());
        }}
        className="space-y-4"
      >
        <label className="block">
          <span className="mb-2 block text-[0.875rem]">Description</span>
          <input autoFocus value={alt} onChange={(e) => setAlt(e.target.value)} className={inputClass} />
          <span className="mt-2 block text-[0.8125rem] text-muted">
            What the photo shows, for people using screen readers and for Google.
          </span>
        </label>
        <label className="block">
          <span className="mb-2 block text-[0.875rem]">Caption (optional)</span>
          <input value={caption} onChange={(e) => setCaption(e.target.value)} className={inputClass} />
          <span className="mt-2 block text-[0.8125rem] text-muted">Shown under the photo.</span>
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 text-[0.9375rem] text-muted hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 rounded-[2px] bg-ink px-4 text-[0.9375rem] font-medium text-paper"
          >
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Toolbar ---------- */

function ToolButton({
  label,
  active = false,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Keep the text selection: a normal click would move focus out of the editor first.
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`grid size-[2.125rem] shrink-0 place-items-center rounded-[2px] transition-colors disabled:opacity-40 sm:size-9 ${
        active ? "bg-ink text-paper" : "text-ink/75 hover:bg-surface hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

const icon = { className: "size-[1.0625rem]", strokeWidth: 1.75, "aria-hidden": true } as const;

function Toolbar({ onError }: { onError: (message: string | null) => void }) {
  const editor = useEditor();
  const style = useEditorSelector(editor, getActiveStyle) ?? "normal";
  const bold = useEditorSelector(editor, isActiveDecorator("strong"));
  const italic = useEditorSelector(editor, isActiveDecorator("em"));
  const bullet = useEditorSelector(editor, isActiveListItem("bullet"));
  const number = useEditorSelector(editor, isActiveListItem("number"));
  const links = useEditorSelector(editor, getActiveAnnotations).filter((a) => a._type === "link");
  const collapsed = useEditorSelector(editor, isSelectionCollapsed);
  const focusBlock = useEditorSelector(editor, getFocusTextBlock);
  const [linkOpen, setLinkOpen] = useState(false);
  // The dialog takes focus from the editor, so remember what was selected when it opened.
  const linkTarget = useRef<{ selection: EditorSelection; block?: BlockPath; key?: string }>({
    selection: null,
  });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const run = (event: Parameters<typeof editor.send>[0]) => {
    editor.send(event);
    editor.send({ type: "focus" });
  };

  const restoreSelection = () => {
    editor.send({ type: "focus" });
    const { selection } = linkTarget.current;
    if (selection) editor.send({ type: "select", at: selection });
  };

  const addPhoto = async (file: File) => {
    setUploading(true);
    onError(null);
    const result = await uploadBlogPhoto(file);
    setUploading(false);
    if (!result.ok) return onError(result.message);
    run({
      type: "insert.block object",
      blockObject: {
        name: "image",
        value: { asset: { _type: "reference", _ref: result.assetId }, alt: "", caption: "" },
      },
      placement: "auto",
    });
  };

  const linkActive = links.length > 0;

  return (
    <div className="sticky top-[calc(4rem+3.75rem)] z-20 border-b border-line bg-paper/95 backdrop-blur-sm lg:top-[3.75rem]">
      <div className="flex items-center gap-0.5 overflow-x-auto px-1.5 py-1.5 sm:gap-1 sm:px-2">
        <label className="sr-only" htmlFor="pt-style">
          Text style
        </label>
        <select
          id="pt-style"
          value={STYLES.some((s) => s.value === style) ? style : "normal"}
          onChange={(e) => run({ type: "style.add", style: e.target.value })}
          className="h-9 shrink-0 rounded-[2px] bg-transparent px-1 text-[0.9375rem] hover:bg-surface focus:outline-none sm:px-2"
        >
          {STYLES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="mx-1 hidden h-5 w-px shrink-0 bg-line sm:block" />
        <ToolButton
          label="Bold"
          active={bold}
          onClick={() => run({ type: "decorator.toggle", decorator: "strong" })}
        >
          <Bold {...icon} />
        </ToolButton>
        <ToolButton
          label="Italic"
          active={italic}
          onClick={() => run({ type: "decorator.toggle", decorator: "em" })}
        >
          <Italic {...icon} />
        </ToolButton>
        <ToolButton
          label={linkActive ? "Edit link" : "Add a link"}
          active={linkActive}
          disabled={collapsed && !linkActive}
          onClick={() => {
            linkTarget.current = {
              selection: editor.getSnapshot().context.selection,
              block: focusBlock?.path,
              key: links[0]?._key,
            };
            setLinkOpen(true);
          }}
        >
          <Link2 {...icon} />
        </ToolButton>
        <span aria-hidden="true" className="mx-1 hidden h-5 w-px shrink-0 bg-line sm:block" />
        <ToolButton
          label="Bullet list"
          active={bullet}
          onClick={() => run({ type: "list item.toggle", listItem: "bullet" })}
        >
          <List {...icon} />
        </ToolButton>
        <ToolButton
          label="Numbered list"
          active={number}
          onClick={() => run({ type: "list item.toggle", listItem: "number" })}
        >
          <ListOrdered {...icon} />
        </ToolButton>
        <span aria-hidden="true" className="mx-1 hidden h-5 w-px shrink-0 bg-line sm:block" />
        <ToolButton label="Add a photo" disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? (
            <LoaderCircle {...icon} className="size-[1.0625rem] animate-spin" />
          ) : (
            <ImagePlus {...icon} />
          )}
        </ToolButton>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void addPhoto(file);
          }}
        />
        <div className="ml-auto hidden gap-1 sm:flex">
          <ToolButton label="Undo" onClick={() => run({ type: "history.undo" })}>
            <Undo2 {...icon} />
          </ToolButton>
          <ToolButton label="Redo" onClick={() => run({ type: "history.redo" })}>
            <Redo2 {...icon} />
          </ToolButton>
        </div>
      </div>
      {linkOpen && (
        <LinkDialog
          current={(links[0]?.href as string | undefined) ?? ""}
          onClose={() => {
            setLinkOpen(false);
            editor.send({ type: "focus" });
          }}
          onRemove={() => {
            setLinkOpen(false);
            restoreSelection();
            run({ type: "annotation.remove", annotation: { name: "link" } });
          }}
          onSave={(href) => {
            setLinkOpen(false);
            const { block, key } = linkTarget.current;
            if (block && key) {
              // Editing a link: change its address in place, whatever is selected.
              run({ type: "annotation.set", at: [...block, "markDefs", { _key: key }], props: { href } });
            } else {
              restoreSelection();
              run({ type: "annotation.add", annotation: { name: "link", value: { href } } });
              // Cursor just after the new link, so typing carries on instead of replacing it.
              const after = editor.getSnapshot().context.selection;
              if (after) {
                const end = after.backward ? after.anchor : after.focus;
                editor.send({ type: "select", at: { anchor: end, focus: end } });
              }
            }
          }}
        />
      )}
    </div>
  );
}

function LinkDialog({
  current,
  onClose,
  onSave,
  onRemove,
}: {
  current: string;
  onClose: () => void;
  onSave: (href: string) => void;
  onRemove: () => void;
}) {
  const [value, setValue] = useState(current);
  const [error, setError] = useState<string | null>(null);
  return (
    <Modal title={current ? "Edit link" : "Add a link"} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const href = normaliseHref(value);
          if (!href) return setError("That doesn't look like a web address, email or phone number.");
          onSave(href);
        }}
        className="space-y-4"
      >
        <label className="block">
          <span className="mb-2 block text-[0.875rem]">Link to</span>
          <input
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder="https://… or /apartments"
            aria-invalid={!!error}
            className={inputClass}
          />
          <span className={`mt-2 block text-[0.8125rem] ${error ? "text-bad" : "text-muted"}`}>
            {error ?? "A web address, a page on this site such as /apartments, an email or a phone number."}
          </span>
        </label>
        <div className="flex items-center justify-between gap-2 pt-2">
          {current ? (
            <button
              type="button"
              onClick={onRemove}
              className="h-10 text-[0.9375rem] text-bad hover:underline"
            >
              Remove link
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 text-[0.9375rem] text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-[2px] bg-ink px-4 text-[0.9375rem] font-medium text-paper"
            >
              {current ? "Update" : "Add link"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- The editor ---------- */

/**
 * Reports the text after every change. The editor's own "mutation" event is batched and can
 * arrive seconds later, which would leave the checklist and autosave behind what's on screen.
 */
function ChangeListener({ onChange }: { onChange: (value: BodyBlock[]) => void }) {
  const editor = useEditor();
  return (
    <EventListenerPlugin
      on={(event) => {
        if (event.type === "patch" || event.type === "mutation") {
          onChange((editor.getSnapshot().context.value ?? []) as BodyBlock[]);
        }
      }}
    />
  );
}

export function RichText({
  initialValue,
  onChange,
  invalid,
  editorRef,
}: {
  initialValue: BodyBlock[];
  onChange: (value: BodyBlock[]) => void;
  invalid?: boolean;
  /** For reading the text right now: change events arrive in batches, a moment later. */
  editorRef?: Ref<Editor | null>;
}) {
  const [error, setError] = useState<string | null>(null);
  return (
    <div
      className={`bg-paper ${invalid ? "shadow-[inset_0_0_0_1px_var(--color-bad)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}
    >
      <EditorProvider
        initialConfig={{
          schemaDefinition,
          initialValue: initialValue.length ? (initialValue as PortableTextBlock[]) : undefined,
        }}
      >
        <ChangeListener onChange={onChange} />
        {editorRef && <EditorRefPlugin ref={editorRef} />}
        <NodePlugin nodes={nodes} />
        <PasteLinkPlugin />
        <MarkdownShortcutsPlugin
          boldDecorator={() => "strong"}
          italicDecorator={() => "em"}
          defaultStyle={() => "normal"}
          headingStyle={({ props }) => (props.level <= 2 ? "h2" : "h3")}
          blockquoteStyle={() => "blockquote"}
          orderedList={() => "number"}
          unorderedList={() => "bullet"}
          linkObject={({ props }) => ({ _type: "link", href: props.href })}
        />
        <Toolbar onError={setError} />
        {error && (
          <p role="alert" className="border-b border-line bg-bad/8 px-4 py-2.5 text-[0.875rem] text-bad">
            {error}
          </p>
        )}
        <ListIndexProvider>
          {/* Padding on the wrapper: the placeholder is placed against the editable's own edge. */}
          <div className="px-4 py-3 md:px-6 md:py-4">
            <PortableTextEditable
              aria-label="Post"
              className="min-h-[24rem] outline-none"
              renderPlaceholder={() => (
                <span className="text-muted/80">
                  Start writing. Use the toolbar for headings, lists, links and photos.
                </span>
              )}
            />
          </div>
        </ListIndexProvider>
      </EditorProvider>
    </div>
  );
}
