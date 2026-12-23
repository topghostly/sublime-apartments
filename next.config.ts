import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  images: {
    // Blog photos from Sanity's image CDN (lib/sanity/image.ts). Only this project's images;
    // any query string, because the CDN URL carries the editor's crop as `rect=`.
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/0inrb4qr/production/**" },
    ],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
