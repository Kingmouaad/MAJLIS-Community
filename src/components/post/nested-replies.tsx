"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { loadNestedReplies } from "@/actions/posts";
import { encodeCursor } from "@/lib/pagination";
import type { PostView } from "@/lib/types";
import { Comment } from "./comment";

const withoutRepeats = (replies: PostView[]) => [...new Map(replies.map((reply) => [reply.id, reply])).values()];

/** The conversation under one comment: the first replies from the server, the rest on demand. */
export function NestedReplies({
  commentId,
  preview,
  own,
  freshId,
  total,
  onReply,
  onDeleted,
}: {
  commentId: string;
  preview: PostView[];
  /** Replies the reader just wrote: shown at the end even while others are still folded. */
  own: PostView[];
  freshId: string | null;
  total: number;
  onReply: (reply: PostView) => void;
  onDeleted: (id: string) => void;
}) {
  const [extra, setExtra] = useState<PostView[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, startTransition] = useTransition();

  const loaded = withoutRepeats([...preview, ...extra]);
  const shown = withoutRepeats([...loaded, ...own]);
  const hidden = total - shown.length;
  const last = loaded.at(-1);

  function showMore() {
    setFailed(false);
    startTransition(async () => {
      try {
        const page = await loadNestedReplies(commentId, last ? encodeCursor(last) : null);
        startTransition(() => setExtra((current) => [...current, ...page.items]));
      } catch (error) {
        unstable_rethrow(error);
        setFailed(true);
      }
    });
  }

  if (total === 0) return null;
  return (
    <div className="ml-9 border-l-2 border-line">
      {shown.map((reply) => (
        <Comment
          key={reply.id}
          comment={reply}
          fresh={reply.id === freshId}
          onReply={() => onReply(reply)}
          onDeleted={() => {
            setExtra((current) => current.filter((item) => item.id !== reply.id));
            onDeleted(reply.id);
          }}
        />
      ))}
      {hidden > 0 && (
        <button type="button" onClick={showMore} disabled={loading} className="flex min-h-11 items-center gap-2 px-5 text-[13px] font-black text-accent hover:underline">
          <span aria-hidden className="h-0.5 w-6 bg-line" />
          {loading ? "Loading…" : failed ? "That did not load. Try again" : `Show ${hidden} more ${hidden === 1 ? "reply" : "replies"}`}
        </button>
      )}
    </div>
  );
}
