import { defineCliConfig } from "sanity/cli";

// For `npx sanity ...` in this folder: schema deploys, CORS, and TypeGen (`npm run typegen`).
export default defineCliConfig({
  api: { projectId: "0inrb4qr", dataset: "production" },
  schemaExtraction: { path: "sanity/schema.json", enforceRequiredFields: true },
  typegen: {
    path: "./lib/sanity/**/*.ts",
    schema: "sanity/schema.json",
    generates: "./sanity.types.ts",
    overloadClientMethods: true,
  },
});
