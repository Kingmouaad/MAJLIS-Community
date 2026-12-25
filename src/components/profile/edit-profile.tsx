"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { updateProfile } from "@/actions/profile";
import { Avatar } from "@/components/ui/avatar";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/hooks/toast";
import { AVATARS } from "@/lib/avatars";
import { MAX_BIO, MAX_NAME } from "@/lib/limits";

type Editable = { name: string; bio: string; avatar: number };

export function EditProfile({ name, bio, avatar }: Editable) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>Edit profile</button>
      {open && <EditDialog initial={{ name, bio, avatar }} onClose={() => setOpen(false)} />}
    </>
  );
}

function EditDialog({ initial, onClose }: { initial: Editable; onClose: () => void }) {
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [saving, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateProfile({
          name: String(form.get("name")),
          bio: String(form.get("bio")),
          avatar: Number(form.get("avatar")),
        });
        if (!result.ok) return setError(result.error);
        toast("Profile saved");
        onClose();
      } catch (error) {
        unstable_rethrow(error);
        setError("That did not save. Try again.");
      }
    });
  }

  return (
    <Dialog label="Edit profile" onClose={onClose}>
      <form onSubmit={onSubmit}>
        <div className="flex items-center justify-between border-b-2 border-line px-4 py-3">
          <button type="button" className="btn btn-ghost text-ink" onClick={onClose}>Cancel</button>
          <h2 className="text-[15px]">Edit profile</h2>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
        </div>
        <div className="flex flex-col gap-4 p-4">
          <fieldset>
            <legend className="mb-1.5 text-xs text-muted">Picture</legend>
            <div className="flex flex-wrap gap-2">
              {AVATARS.map((_, i) => (
                <label key={i} className="border-2 border-transparent p-0.5 has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-accent">
                  <input type="radio" name="avatar" value={i} defaultChecked={i === initial.avatar} className="sr-only" />
                  <Avatar person={{ avatar: i, image: null }} size={44} />
                  <span className="sr-only">Pattern {i + 1}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="edit-name" className="mb-1.5 block text-xs text-muted">Name</label>
            <input id="edit-name" data-autofocus name="name" required maxLength={MAX_NAME} defaultValue={initial.name} autoComplete="name" className="input" />
          </div>
          <div>
            <label htmlFor="edit-bio" className="mb-1.5 block text-xs text-muted">Bio (up to {MAX_BIO} characters)</label>
            <textarea id="edit-bio" name="bio" maxLength={MAX_BIO} defaultValue={initial.bio} className="input min-h-24 resize-y" />
          </div>
          {error && <p role="alert" className="text-sm text-accent">{error}</p>}
        </div>
      </form>
    </Dialog>
  );
}
