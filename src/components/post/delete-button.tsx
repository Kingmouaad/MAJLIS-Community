"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { deletePost } from "@/actions/posts";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/hooks/toast";

/** Shown only on your own posts. The server checks the owner again. */
export function DeleteButton({ postId, noun, onDeleted }: { postId: string; noun: "post" | "reply"; onDeleted: () => void }) {
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  const [busy, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      try {
        const result = await deletePost(postId);
        if (!result.ok) return toast(result.error);
        setAsking(false);
        onDeleted();
        toast(noun === "post" ? "Post deleted" : "Reply deleted");
      } catch (error) {
        unstable_rethrow(error);
        toast("That was not deleted. Try again.");
      }
    });
  }

  return (
    <>
      <button type="button" aria-label={`Delete ${noun}`} title="Delete" onClick={() => setAsking(true)} className={`tap ${noun === "post" ? "-my-2 -mr-2" : ""}`}>
        <Icon name="trash" size={15} />
      </button>
      {asking && (
        <ConfirmDialog
          title={`Delete this ${noun}?`}
          detail="It goes away for everyone, together with the replies under it."
          action="Delete"
          busy={busy}
          onConfirm={remove}
          onClose={() => setAsking(false)}
        />
      )}
    </>
  );
}
