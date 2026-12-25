"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition, type RefObject } from "react";
import { createReply } from "@/actions/posts";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/hooks/toast";
import { MAX_BODY } from "@/lib/limits";
import type { PostView } from "@/lib/types";

export function ReplyBar({
  inputId,
  inputRef,
  avatar,
  targetId,
  answering,
  onCancelTarget,
  onSent,
}: {
  inputId: string;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  avatar: number;
  targetId: string;
  /** Handle of the commenter being answered, or null when answering the post itself. */
  answering: string | null;
  onCancelTarget: () => void;
  onSent: (reply: PostView) => void;
}) {
  const toast = useToast();
  const [body, setBody] = useState("");
  const [sending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return; // Ctrl + Enter works even while the button is disabled
    startTransition(async () => {
      try {
        const result = await createReply({ targetId, body });
        if (!result.ok) return toast(result.error);
        setBody("");
        onSent(result.data);
        toast("Reply posted", true);
      } catch (error) {
        unstable_rethrow(error);
        toast("Your reply was not sent. Try again.");
      }
    });
  }

  return (
    <form onSubmit={submit} className="sticky bottom-[62px] z-20 mt-auto border-t-2 border-line bg-bg px-4 py-3 md:bottom-0">
      {answering && (
        <p className="mb-2 flex items-center gap-2 text-xs text-muted">
          Replying to <span className="text-accent">@{answering}</span>
          <button type="button" aria-label="Reply to the post instead" onClick={onCancelTarget} className="tap -my-2"><Icon name="close" size={14} /></button>
        </p>
      )}
      <div className="flex items-end gap-2.5">
        <Avatar avatar={avatar} size={44} />
        <textarea
          rows={1}
          ref={inputRef}
          id={inputId}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={MAX_BODY}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) event.currentTarget.form?.requestSubmit();
          }}
          aria-label="Your reply"
          placeholder="Add your voice…"
          className="input field-sizing-content max-h-32 flex-1 resize-none leading-relaxed"
        />
        <button className="btn btn-primary min-h-11" disabled={sending || body.trim() === ""}>{sending ? "Sending…" : "Reply"}</button>
      </div>
    </form>
  );
}
