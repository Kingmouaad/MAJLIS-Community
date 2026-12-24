import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { isAllowedPhoto } from "@/lib/image-type";
import { MAX_PHOTO_BYTES } from "@/lib/limits";
import { photoStorage, type PhotoStorage } from "./storage";

export type StoredPhoto = { key: string; alt: string; width: number; height: number };

const KEY = /^[0-9a-f-]{36}\.webp$/;

/** A problem with the file itself, with a message that is safe to show. */
export class PhotoError extends Error {}

async function preparePhoto(file: File) {
  if (file.size > MAX_PHOTO_BYTES) {
    throw new PhotoError(`Each photo can be up to ${MAX_PHOTO_BYTES / 1024 / 1024} MB`);
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isAllowedPhoto(bytes)) throw new PhotoError("Photos must be JPEG, PNG or WebP");
  try {
    // Re-encoding proves the file is a real picture and drops its metadata,
    // which on a phone photo often includes where it was taken.
    return await sharp(bytes, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new PhotoError("That photo could not be read");
  }
}

/** Checks every photo before saving any, so one bad file leaves nothing behind. */
export async function savePhotos(
  photos: { file: File; alt: string }[],
  storage: PhotoStorage = photoStorage,
): Promise<StoredPhoto[]> {
  const prepared = await Promise.all(photos.map((photo) => preparePhoto(photo.file)));
  return Promise.all(
    prepared.map(async ({ data, info }, i) => {
      const key = `${randomUUID()}.webp`;
      await storage.save(key, data);
      return { key, alt: photos[i].alt, width: info.width, height: info.height };
    }),
  );
}

/** Best effort: a file that stays behind is untidy, but must not fail the user's action. */
export async function removePhotos(keys: string[], storage: PhotoStorage = photoStorage) {
  const results = await Promise.allSettled(keys.map((key) => storage.remove(key)));
  for (const result of results) {
    if (result.status === "rejected") console.error("Could not remove a photo", result.reason);
  }
}

/** The key comes from a URL. Only names we could have made are allowed near the disk. */
export async function readPhoto(key: string, storage: PhotoStorage = photoStorage) {
  return KEY.test(key) ? storage.read(key) : null;
}
