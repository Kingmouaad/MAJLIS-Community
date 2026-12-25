"use client";

import { useRef, useState } from "react";
import { loadComments } from "@/actions/posts";
import { Empty } from "@/components/ui/empty";
import { LoadMore } from "@/components/ui/load-more";
import { useEntrance } from "@/hooks/motion";
import { usePagedList } from "@/hooks/use-paged-list";
import type { CommentView, Page, PostView } from "@/lib/types";
import { Comment } from "./comment";
import { NestedReplies } from "./nested-replies";
import { ReplyBar } from "./reply-bar";

type Target = { id: string; commentId: string; handle: string };

/** Owns the one thing the comments and the reply bar share: who is being answered. */
export function Thread({
  postId,
  first,
  avatar,
  replyInputId,
}: {
  postId: string;
  first: Page<CommentView>;
  avatar: number;
  replyInputId: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [own, setOwn] = useState<{ commentId: string; reply: PostView }[]>([]);
  const list = usePagedList(first, (cursor) => loadComments(postId, cursor));
  useEntrance(ref, list.items.length);

  function answer({ id, author }: PostView, commentId: string) {
    setTarget({ id, commentId, handle: author.handle });
    input.current?.focus();
  }

  function onSent(reply: PostView) {
    // A new comment comes back at the top of the refreshed list. A nested one might be folded away.
    if (target) setOwn((current) => [...current, { commentId: target.commentId, reply }]);
    setTarget(null);
    setFreshId(reply.id);
  }

  return (
    <>
      <section ref={ref} aria-labelledby="replies" className="border-t-2 border-line pb-6">
        <h2 id="replies" className="px-5 pb-2 pt-3.5 text-[15px]">Replies</h2>
        {list.items.length === 0 && <Empty>No one has answered yet. Yours can be the first voice.</Empty>}
        {list.items.map((comment) => (
          <div key={comment.id}>
            <Comment comment={comment} fresh={comment.id === freshId} onReply={() => answer(comment, comment.id)} onDeleted={() => list.remove(comment.id)} />
            <NestedReplies
              commentId={comment.id}
              preview={comment.nested.items}
              own={own.filter((item) => item.commentId === comment.id).map((item) => item.reply)}
              freshId={freshId}
              total={comment.replyCount}
              onReply={(reply) => answer(reply, comment.id)}
              onDeleted={(id) => setOwn((current) => current.filter((item) => item.reply.id !== id))}
            />
          </div>
        ))}
        {list.hasMore && <LoadMore loading={list.loading} failed={list.failed} onLoad={list.loadMore} />}
      </section>
      <ReplyBar
        inputId={replyInputId}
        inputRef={input}
        avatar={avatar}
        targetId={target?.id ?? postId}
        answering={target?.handle ?? null}
        onCancelTarget={() => setTarget(null)}
        onSent={onSent}
      />
    </>
  );
}
