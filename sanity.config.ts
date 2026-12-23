"use client";

// The blog editor (Sanity Studio), mounted in the admin at /admin/blog/write.
// Schema and sidebar live in sanity/. Posts are read by the website through lib/sanity/.

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { sanity, STUDIO_BASE_PATH } from "./lib/sanity/config";
import { SublimeMark } from "./sanity/logo";
import { schemaTypes } from "./sanity/schema";
import { structure } from "./sanity/structure";

export default defineConfig({
  name: "default",
  title: "Sublime Apartments",
  icon: SublimeMark,
  basePath: STUDIO_BASE_PATH,

  projectId: sanity.projectId,
  dataset: sanity.dataset,

  // The team signs in with Google; hide GitHub and email so the choice is obvious.
  auth: {
    providers: (all) => {
      const google = all.filter((p) => p.name === "google");
      return google.length ? google : all;
    },
  },

  plugins: [structureTool({ structure })],

  schema: { types: schemaTypes },

  document: {
    // "Open preview" in a post's menu opens the post on this site.
    productionUrl: async (prev, { document }) => {
      const slug = (document as { slug?: { current?: string } }).slug?.current;
      return document._type === "post" && slug ? `${window.location.origin}/blog/${slug}` : prev;
    },
  },
});
