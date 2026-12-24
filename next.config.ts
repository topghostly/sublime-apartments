import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    serverActions: {
      // Blog photos are uploaded through a server action. The browser shrinks them first
      // (lib/photo-client.ts), so 4 MB is ample and stays under Vercel's 4.5 MB request cap.
      bodySizeLimit: "4mb",
    },
  },
  cacheComponents: true,
  images: {
    // Blog photos from Sanity's image CDN (lib/sanity/image.ts). Only this project's images;
    // any query string, because the CDN URL carries the editor's crop as `rect=`.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/0inrb4qr/**" }],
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
