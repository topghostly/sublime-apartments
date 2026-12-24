import { uploadPhoto, type UploadResult } from "@/app/admin/(panel)/blog/actions";
import { acceptablePhoto, PHOTO_MAX_MB, toWebp } from "@/lib/photo-client";

/** Shrinks a photo in the browser, then stores it in Sanity. Messages are ready to show. */
export async function uploadBlogPhoto(file: File): Promise<UploadResult> {
  if (!acceptablePhoto(file)) {
    return { ok: false, message: `Use a JPG, PNG, WebP or HEIC photo under ${PHOTO_MAX_MB} MB.` };
  }
  let blob: Blob;
  try {
    blob = await toWebp(file);
  } catch {
    return { ok: false, message: "This browser couldn't open that photo. Try a JPG or PNG." };
  }
  const data = new FormData();
  data.append("photo", new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" }));
  try {
    return await uploadPhoto(data);
  } catch {
    return { ok: false, message: "The photo didn't upload. Check your connection and try again." };
  }
}
