// The blog lives in Sanity, project "Sublime Apartment". Posts are written in Sanity Studio,
// mounted in the admin at STUDIO_BASE_PATH (sanity.config.ts, app/admin/(editor)).
// These ids are public: the dataset is readable without a token, like the website itself.

export const sanity = {
  projectId: "0inrb4qr",
  dataset: "production",
  apiVersion: "2026-12-01",
} as const;

export const STUDIO_BASE_PATH = "/admin/blog/write";

/** Links that open the editor on the right screen. See Sanity's "edit intent links". */
export const studioLinks = {
  newPost: `${STUDIO_BASE_PATH}/intent/create/type=post;template=post`,
  editPost: (id: string) => `${STUDIO_BASE_PATH}/intent/edit/id=${encodeURIComponent(id)};type=post`,
  allPosts: `${STUDIO_BASE_PATH}/structure/post`,
};
