import "server-only";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { photoBucket } from "./storage-url";

// Neon Object Storage (S3-compatible). Credentials are passed explicitly, never taken from
// the AWS env chain: Vercel reserves the AWS_* names for its own runtime, so production sets
// STORAGE_* and local dev falls back to the AWS_* names `neon env pull` writes.

function config() {
  const env = process.env;
  const endpoint = env.STORAGE_ENDPOINT ?? env.AWS_ENDPOINT_URL_S3;
  const accessKeyId = env.STORAGE_ACCESS_KEY_ID ?? env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = env.STORAGE_SECRET_ACCESS_KEY ?? env.AWS_SECRET_ACCESS_KEY;
  const region = env.STORAGE_REGION ?? env.AWS_REGION ?? "eu-central-1";
  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("Object storage is not configured. Set STORAGE_ENDPOINT and its keys.");
  }
  return { endpoint, region, credentials: { accessKeyId, secretAccessKey } };
}

let client: S3Client | undefined;

function s3() {
  // Neon only supports path-style addressing.
  return (client ??= new S3Client({ ...config(), forcePathStyle: true }));
}

/** Content types the admin may upload; the browser converts photos to WebP first. */
export const PHOTO_TYPES = { "image/webp": "webp", "image/jpeg": "jpg" } as const;
export type PhotoType = keyof typeof PHOTO_TYPES;

/** A short-lived URL the browser PUTs one photo to. Keys are never reused, so caches never go stale. */
export async function photoUploadUrl(apartmentKey: string, type: PhotoType) {
  const key = `apartments/${apartmentKey}/${crypto.randomUUID()}.${PHOTO_TYPES[type]}`;
  const url = await getSignedUrl(
    s3(),
    // Only the content type is signed, so the browser's PUT sends just that header.
    new PutObjectCommand({ Bucket: photoBucket, Key: key, ContentType: type }),
    { expiresIn: 600 },
  );
  return { key, url };
}

export async function putPhoto(key: string, body: Uint8Array, type: string) {
  await s3().send(
    new PutObjectCommand({
      Bucket: photoBucket,
      Key: key,
      Body: body,
      ContentType: type,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

export async function photoExists(key: string): Promise<boolean> {
  try {
    await s3().send(new HeadObjectCommand({ Bucket: photoBucket, Key: key }));
    return true;
  } catch {
    return false;
  }
}

export async function deletePhotos(keys: string[]) {
  if (!keys.length) return;
  await s3().send(
    new DeleteObjectsCommand({
      Bucket: photoBucket,
      Delete: { Objects: keys.map((Key) => ({ Key })), Quiet: true },
    }),
  );
}

/* ---------- Reading photos for /photos/[...key] ---------- */

export type StoredPhoto = { body: Uint8Array; type: string };

const TYPE_BY_EXT: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg" };

// Keys are never reused (uploads get a UUID, seed photos a content hash), so a copy kept on
// disk never goes stale. It means each original crosses the network once per server, not
// once for every size next/image makes of it.
const diskDir = join(tmpdir(), "sublime-photos");
const diskPath = (key: string) => join(diskDir, createHash("sha256").update(key).digest("hex"));

const inFlight = new Map<string, Promise<StoredPhoto | null>>();

/** One photo's bytes, or null when the bucket has no such key. Parallel requests share one fetch. */
export function readPhoto(key: string): Promise<StoredPhoto | null> {
  let pending = inFlight.get(key);
  if (!pending) {
    pending = loadPhoto(key).finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
  }
  return pending;
}

async function loadPhoto(key: string): Promise<StoredPhoto | null> {
  const type = TYPE_BY_EXT[key.split(".").pop()?.toLowerCase() ?? ""] ?? "application/octet-stream";
  const onDisk = await readFile(diskPath(key)).catch(() => null);
  if (onDisk) return { body: new Uint8Array(onDisk), type };

  try {
    const res = await s3().send(new GetObjectCommand({ Bucket: photoBucket, Key: key }));
    const body = await res.Body!.transformToByteArray();
    await mkdir(diskDir, { recursive: true })
      .then(() => writeFile(diskPath(key), body))
      .catch(() => {}); // A cache miss next time is fine.
    return { body, type: res.ContentType ?? type };
  } catch (err) {
    const status = (err as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404 || (err as Error).name === "NoSuchKey") return null;
    throw err;
  }
}
