// Photos are served from the site's own address, /photos/<key> (app/photos/[...key]/route.ts),
// not straight from the bucket. The bucket is in Frankfurt with no CDN in front, so a direct
// download from Lagos runs at about 40 KB/s and next/image gives up on remote images after
// 7 seconds. Through the route each original is fetched once, then browsers and Vercel's CDN
// keep it for a year. Pages still render photos through next/image, which keeps Neon egress
// (5 GB a month on the Free plan) low.

export const photoBucket = "apartment-photos";

export const photoUrl = (key: string) => `/photos/${key}`;
