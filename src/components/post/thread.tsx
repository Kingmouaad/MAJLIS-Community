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

type Target = { id: string; handle: string };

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
  const input = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<Target | null>(null);
  const list = usePagedList(first, (cursor) => loadComments(postId, cursor));
  useEntrance(ref, list.items.length);

  function answer({ id, author }: PostView) {
    setTarget({ id, handle: author.handle });
    input.current?.focus();
  }

  return (
    <>
      <section ref={ref} aria-labelledby="replies" className="border-t-2 border-line pb-6">
        <h2 id="replies" className="px-5 pb-2 pt-3.5 text-[15px]">Replies</h2>
        {list.items.length === 0 && <Empty>No replies yet. Start the conversation.</Empty>}
        {list.items.map((comment) => (
          <div key={comment.id}>
            <Comment comment={comment} onReply={() => answer(comment)} onDeleted={() => list.remove(comment.id)} />
            <NestedReplies commentId={comment.id} preview={comment.nested.items} total={comment.replyCount} onReply={answer} />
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
      />
    </>
  );
}
