import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PostDetail } from "@/components/post/post-detail";
import { Thread } from "@/components/post/thread";
import { BackButton } from "@/components/ui/back-button";
import { idSchema } from "@/lib/schemas";
import { getPost, listComments } from "@/server/posts";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Post" };

const REPLY_INPUT = "reply";

export default async function PostPage({ params }: PageProps<"/post/[id]">) {
  const user = await requireUser();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [post, comments] = await Promise.all([
    getPost(user.id, id.data),
    listComments(user.id, id.data, null),
  ]);
  if (!post) notFound();
  if (post.threadId !== post.id) redirect(`/post/${post.threadId}`);

  return (
    <>
      <div className="page-header flex items-center gap-4 px-4 py-3">
        <BackButton />
        <h1 className="text-xl">Post</h1>
      </div>
      <PostDetail post={post} replyInputId={REPLY_INPUT} />
      <Thread postId={post.id} first={comments} me={{ avatar: user.avatar ?? 0, image: user.image ?? null }} replyInputId={REPLY_INPUT} />
    </>
  );
}
