import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side handling for embedded (data-URI) images pasted into CMS fields.
 *
 * Pasting a copied screenshot produces a data:image/... URI that is far longer
 * than any sane URL field limit. Instead of rejecting it, the action stores the
 * decoded bytes in the public portfolio-media bucket and replaces the value
 * with the resulting public URL — the same outcome as the Upload button.
 */

const DATA_IMAGE_PATTERN = /^data:image\/(png|jpe?g|webp|avif);base64,([A-Za-z0-9+/=\s]+)$/;
export const EMBEDDED_IMAGE_MAX_CHARS = 1_600_000; // ~1.2 MB decoded (base64 inflates by ~33%)
const MAX_BYTES = 1_200_000;

export class EmbeddedImageError extends Error {}

export function isEmbeddedImage(value: string): boolean {
  return /^data:image\//i.test(value.trim());
}

type StoredImage = { mime: string; extension: string };

function imageMeta(rawType: string): StoredImage {
  switch (rawType) {
    case "jpeg":
      return { mime: "image/jpeg", extension: "jpg" };
    case "png":
      return { mime: "image/png", extension: "png" };
    case "webp":
      return { mime: "image/webp", extension: "webp" };
    case "avif":
      return { mime: "image/avif", extension: "avif" };
    default:
      throw new EmbeddedImageError("That image type is not supported. Use a JPG, PNG, WebP or AVIF image.");
  }
}

export async function storeEmbeddedImage(supabase: SupabaseClient, uid: string, value: string, folder: string): Promise<string> {
  const match = DATA_IMAGE_PATTERN.exec(value.trim());
  if (!match) {
    throw new EmbeddedImageError("That pasted image could not be read. Use the Upload image button instead.");
  }
  const [, rawType = "", base64 = ""] = match;
  const { mime, extension } = imageMeta(rawType);
  let bytes: Buffer;
  try {
    bytes = Buffer.from(base64, "base64");
  } catch {
    throw new EmbeddedImageError("That pasted image could not be decoded. Use the Upload image button instead.");
  }
  if (!bytes.length) {
    throw new EmbeddedImageError("That pasted image is empty. Use the Upload image button instead.");
  }
  if (bytes.length > MAX_BYTES) {
    throw new EmbeddedImageError(`That pasted image is about ${Math.round(bytes.length / 1024 / 1024 * 10) / 10} MB — over the ~1.2 MB paste limit. Use the Upload image button instead (files up to 5 MB).`);
  }
  const path = `${uid}/${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("portfolio-media").upload(path, bytes, {
    cacheControl: "31536000",
    contentType: mime,
    upsert: false,
  });
  if (error) {
    throw new EmbeddedImageError(`The image could not be stored (${error.message}). Try the Upload image button instead.`);
  }
  return supabase.storage.from("portfolio-media").getPublicUrl(path).data.publicUrl;
}
