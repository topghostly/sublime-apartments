// Sanity Studio configuration, for the CLI only: `npm run typegen` reads the schema from here,
// and `npx sanity dev` opens a local Studio for a developer who needs to look at raw documents.
// The team writes posts in the admin's own editor (/admin/blog), which saves the same shape.

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { sanity } from "./lib/sanity/config";
import { SublimeMark } from "./sanity/logo";
import { schemaTypes } from "./sanity/schema";
import { structure } from "./sanity/structure";

export default defineConfig({
  name: "default",
  title: "Sublime Apartments",
  icon: SublimeMark,
  projectId: sanity.projectId,
  dataset: sanity.dataset,
  plugins: [structureTool({ structure })],
  schema: { types: schemaTypes },
});
