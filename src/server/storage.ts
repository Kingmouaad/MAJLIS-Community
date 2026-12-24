import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

/** What the app needs from a place that keeps photos. Nothing here mentions a disk. */
export interface PhotoStorage {
  save(key: string, bytes: Uint8Array): Promise<void>;
  /** null when there is no such photo */
  read(key: string): Promise<Uint8Array<ArrayBuffer> | null>;
  remove(key: string): Promise<void>;
}

function diskStorage(folder: string): PhotoStorage {
  const pathOf = (key: string) => path.join(/* turbopackIgnore: true */ folder, key);
  return {
    async save(key, bytes) {
      await mkdir(folder, { recursive: true });
      await writeFile(pathOf(key), bytes);
    },
    async read(key) {
      try {
        return new Uint8Array(await readFile(pathOf(key)));
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
        throw error;
      }
    },
    async remove(key) {
      await rm(pathOf(key), { force: true });
    },
  };
}

// The only line to change when photos move to S3, R2 or similar.
export const photoStorage: PhotoStorage = diskStorage(process.env.UPLOAD_DIR ?? "./uploads");
