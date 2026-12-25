"use client";

import { Icon } from "@/components/ui/icon";
import { MAX_ALT, MAX_PHOTOS } from "@/lib/limits";

/** `url` is a local preview made with URL.createObjectURL. */
export type DraftPhoto = { url: string; file: File; alt: string };

export function PhotoPicker({
  photos,
  onAdd,
  onRemove,
  onDescribe,
}: {
  photos: DraftPhoto[];
  onAdd: (files: File[]) => void;
  onRemove: (url: string) => void;
  onDescribe: (url: string, alt: string) => void;
}) {
  return (
    <>
      {photos.length > 0 && (
        <ul className="mt-2 grid grid-cols-2 gap-1.5">
          {photos.map(({ url, alt }, i) => (
            <li key={url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- a blob: preview, nothing to optimise */}
              <img src={url} alt="" className="aspect-16/11 w-full border border-line object-cover" />
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => onRemove(url)}
                className="absolute right-1.5 top-1.5 flex size-11 items-center justify-center bg-black/65 md:size-8 text-white"
              >
                <Icon name="close" size={14} />
              </button>
              <input
                value={alt}
                maxLength={MAX_ALT}
                onChange={(event) => onDescribe(url, event.target.value)}
                aria-label={`Describe photo ${i + 1}`}
                placeholder="Describe this photo"
                className="input"
              />
            </li>
          ))}
        </ul>
      )}
      {photos.length < MAX_PHOTOS && (
        <label
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            onAdd([...event.dataTransfer.files]);
          }}
          className="mt-3 flex items-center justify-center gap-2 border-2 border-dashed border-edge p-4 text-[13px] text-muted hover:border-accent hover:text-accent has-focus-visible:border-accent"
        >
          <Icon name="photo" />
          <span className="md:hidden">Add photos</span>
          <span className="max-md:hidden">Drag photos here, or click to add</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(event) => {
              onAdd([...(event.target.files ?? [])]);
              event.target.value = ""; // choosing the same file again should work
            }}
          />
        </label>
      )}
    </>
  );
}
