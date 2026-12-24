// The blog lives in Sanity, project "Sublime Apartment". Posts are written in the admin's
// own editor (/admin/blog), which saves through lib/sanity/write.ts on the server.
// These ids are public: the dataset is readable without a token, like the website itself.

export const sanity = {
  projectId: "0inrb4qr",
  // "development" holds test posts; set NEXT_PUBLIC_SANITY_DATASET to use it locally.
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: "2026-12-01",
} as const;
