import { defineArrayMember, defineField, defineType } from "sanity";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { ImageIcon } from "@sanity/icons/Image";
import { LinkIcon } from "@sanity/icons/Link";

// A blog post on /blog. Field names match the queries in lib/sanity/queries.ts:
// rename both together, then run `npm run typegen`.

const CATEGORIES = ["Lagos", "Food", "Hosting"] as const;

const today = () => new Date().toISOString().slice(0, 10);

const altText = defineField({
  name: "alt",
  title: "Photo description",
  type: "string",
  description: "One short sentence on what the photo shows, for people using screen readers and for Google.",
  validation: (rule) => rule.required().error("Describe the photo in a few words."),
});

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => [
        rule.required().error("Give the post a title."),
        rule.max(90).warning("Shorter titles read better in Google and WhatsApp previews."),
      ],
    }),
    defineField({
      name: "slug",
      title: "Web address",
      type: "slug",
      description:
        "The end of the post’s link, for example sublimeapartments.ng/blog/december-in-lagos. Press Generate to make it from the title. Avoid changing it after publishing: old links would stop working.",
      options: { source: "title", maxLength: 80 },
      validation: (rule) => rule.required().error("Press Generate to make the web address."),
    }),
    defineField({
      name: "excerpt",
      title: "Summary",
      type: "text",
      rows: 3,
      description:
        "One or two sentences shown under the title, on the blog page, in Google results and in shared links.",
      validation: (rule) => [
        rule.required().error("Write a short summary."),
        rule.max(200).error("Keep the summary under 200 characters."),
      ],
    }),
    defineField({
      name: "cover",
      title: "Cover photo",
      type: "image",
      description:
        "A wide photo works best. After uploading, click the crop icon to choose the part of the photo that must always show.",
      options: { hotspot: true },
      fields: [altText],
      validation: (rule) => rule.required().error("Add a cover photo."),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: { list: [...CATEGORIES], layout: "radio", direction: "horizontal" },
      validation: (rule) => rule.required().error("Pick a category."),
    }),
    defineField({
      name: "body",
      title: "Post",
      type: "array",
      description:
        "The first paragraph is shown slightly larger, as an introduction. Use Heading to break up long posts.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Paragraph", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Small heading", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullet list", value: "bullet" },
            { title: "Numbered list", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                title: "Link",
                type: "object",
                icon: LinkIcon,
                fields: [
                  defineField({
                    name: "href",
                    title: "Link to",
                    type: "url",
                    description:
                      "A full web address (https://…), a page on this site (/apartments), an email (mailto:…) or a phone number (tel:…).",
                    validation: (rule) =>
                      rule
                        .required()
                        .uri({ scheme: ["http", "https", "mailto", "tel"], allowRelative: true }),
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          name: "image",
          title: "Photo",
          type: "image",
          icon: ImageIcon,
          options: { hotspot: true },
          fields: [
            altText,
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
              description: "Optional. Shown under the photo.",
            }),
          ],
        }),
      ],
      validation: (rule) => rule.required().min(1).error("Write the post before publishing."),
    }),
    defineField({
      name: "publishedAt",
      title: "Date",
      type: "date",
      description: "Shown on the post. Posts are listed newest first.",
      options: { dateFormat: "D MMMM YYYY" },
      initialValue: today,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Written by",
      type: "string",
      initialValue: "Sublime Apartments",
      validation: (rule) => rule.required(),
    }),
  ],
  orderings: [
    {
      title: "Newest first",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", category: "category", date: "publishedAt", media: "cover" },
    prepare({ title, category, date, media }) {
      const when = date
        ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })
        : "No date";
      return {
        title: title || "Untitled post",
        subtitle: [category, when].filter(Boolean).join(", "),
        media,
      };
    },
  },
});
