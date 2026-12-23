import type { StructureResolver } from "sanity/structure";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";

// One list: the blog, newest first. Add new document types here as they come.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      // The id is the address: /admin/blog/write/structure/post, linked from the admin.
      S.listItem()
        .id("post")
        .title("Blog posts")
        .icon(DocumentTextIcon)
        .child(
          S.documentTypeList("post")
            .title("Blog posts")
            .defaultOrdering([{ field: "publishedAt", direction: "desc" }]),
        ),
    ]);
