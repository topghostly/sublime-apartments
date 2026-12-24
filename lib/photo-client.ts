// Photo handling in the browser, before upload. Shared by the apartment and blog editors.

export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp,image/heic";
export const PHOTO_MAX_MB = 25;
/** Photos are resized in the browser before upload: plenty for a full-screen gallery. */
const MAX_EDGE = 2400;

export const acceptablePhoto = (f: File) =>
  PHOTO_ACCEPT.split(",").includes(f.type) && f.size <= PHOTO_MAX_MB * 1024 * 1024;

/** Shrinks a photo to WebP in the browser, so an 8 MB phone photo uploads as about 400 KB. */
export async function toWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
  if (!blob) throw new Error("Could not convert the photo.");
  return blob;
}
