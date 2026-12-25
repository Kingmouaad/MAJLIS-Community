"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPost } from "@/actions/posts";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/hooks/toast";
import { MAX_BODY, MAX_PHOTOS, MAX_PICKED_BYTES } from "@/lib/limits";
import { shrinkPhoto } from "@/lib/shrink-photo";
import type { Person } from "@/lib/types";
import { CharacterRing } from "./character-ring";
import { PhotoPicker, type DraftPhoto } from "./photo-picker";

export function Composer({ me, onClose }: { me: Person; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState(false);
  const [posting, startTransition] = useTransition();
  const urls = useRef<string[]>([]);

  // Preview URLs hold the file in memory until they are released.
  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const empty = body.trim() === "" && photos.length === 0;

  function addPhotos(files: File[]) {
    // Quick feedback only. The server checks again, by content.
    const small = files.filter((file) => file.size <= MAX_PICKED_BYTES);
    const fitting = small.slice(0, MAX_PHOTOS - photos.length);
    setError(
      small.length < files.length
        ? `Each photo can be up to ${MAX_PICKED_BYTES / 1024 / 1024} MB`
        : fitting.length < files.length
          ? `Add up to ${MAX_PHOTOS} photos`
          : null,
    );
    const added = fitting.map((file) => ({ file, alt: "", url: URL.createObjectURL(file) }));
    urls.current.push(...added.map((photo) => photo.url));
    setPhotos([...photos, ...added]);
  }

  function close() {
    if (posting) return;
    if (empty) onClose();
    else setDiscarding(true);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (posting) return; // Ctrl + Enter works even while the button is disabled
    setError(null);
    startTransition(async () => {
      const form = new FormData();
      form.set("body", body);
      try {
        for (const { file, alt } of photos) {
          form.append("photo", await shrinkPhoto(file));
          form.append("alt", alt);
        }
      } catch {
        return setError("One of the photos could not be read. Remove it and try again.");
      }
      try {
        const result = await createPost(form);
        if (!result.ok) return setError(result.error);
        onClose();
        router.push("/");
        window.scrollTo({ top: 0 });
        toast("Your reflection is in the room", true);
      } catch (error) {
        unstable_rethrow(error);
        setError("That did not post. Your text is still here, so try again.");
      }
    });
  }

  return (
    // The whole screen on phones: a sheet at the bottom would sit behind the keyboard.
    <Dialog label="New post" onClose={close} className="max-md:h-dvh max-md:max-h-none max-md:border-0">
      <form onSubmit={submit}>
        <div className="flex items-center justify-between border-b-2 border-line px-4 py-3">
          <button type="button" className="btn btn-ghost text-ink" onClick={close}>Cancel</button>
          <h2 className="text-[15px]">New post</h2>
          <button className="btn btn-primary" disabled={empty || body.length > MAX_BODY || posting}>
            {posting ? "Posting…" : "Post"}
          </button>
        </div>
        <div className="flex gap-3 p-4">
          <Avatar person={me} size={44} />
          <div className="min-w-0 flex-1">
            <textarea
              data-autofocus
              value={body}
              onChange={(event) => setBody(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) event.currentTarget.form?.requestSubmit();
              }}
              aria-label="Your post"
              placeholder="Share a reflection…"
              className="field-sizing-content max-h-[45dvh] min-h-[120px] w-full resize-none bg-transparent text-xl leading-normal caret-accent outline-none placeholder:text-muted"
            />
            <PhotoPicker
              photos={photos}
              onAdd={addPhotos}
              onRemove={(url) => setPhotos(photos.filter((photo) => photo.url !== url))}
              onDescribe={(url, alt) => setPhotos(photos.map((photo) => (photo.url === url ? { ...photo, alt } : photo)))}
            />
            {error && <p role="alert" className="mt-3 text-sm text-accent">{error}</p>}
          </div>
        </div>
        <div className="flex items-center justify-between border-t-2 border-line px-4 py-3">
          <span className="text-[13px] text-muted">Posting as @{me.handle}</span>
          <CharacterRing length={body.length} />
        </div>
      </form>
      {discarding && (
        <ConfirmDialog
          title="Discard this post?"
          detail="Your words and photos are not saved anywhere else."
          action="Discard"
          busy={false}
          onConfirm={onClose}
          onClose={() => setDiscarding(false)}
        />
      )}
    </Dialog>
  );
}
