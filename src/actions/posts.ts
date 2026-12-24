"use server";

import { refresh } from "next/cache";
import { cursorSchema, feedSchema, firstError, idSchema, newPostSchema, replySchema } from "@/lib/schemas";
import type { Feed } from "@/lib/schemas";
import type { CommentView, Page, PostView, Result } from "@/lib/types";
import { PhotoError } from "@/server/photos";
import * as posts from "@/server/posts";
import { requireUser } from "@/server/session";
import { fail, ok } from "./result";

const GONE = "That post is no longer here";

export async function createPost(form: FormData): Promise<Result> {
  const user = await requireUser();
  const alts = form.getAll("alt");
  const input = newPostSchema.safeParse({
    body: form.get("body"),
    photos: form.getAll("photo").map((file, i) => ({ file, alt: alts[i] })),
  });
  if (!input.success) return fail(firstError(input.error));
  try {
    await posts.createPost(user.id, input.data);
  } catch (error) {
    if (error instanceof PhotoError) return fail(error.message);
    throw error;
  }
  refresh();
  return ok;
}

export async function createReply(input: { targetId: string; body: string }): Promise<Result<PostView>> {
  const user = await requireUser();
  const reply = replySchema.safeParse(input);
  if (!reply.success) return fail(firstError(reply.error));
  const created = await posts.createReply(user.id, reply.data);
  if (!created) return fail(GONE);
  refresh();
  return { ok: true, data: created };
}

export async function deletePost(id: string): Promise<Result> {
  const user = await requireUser();
  const postId = idSchema.safeParse(id);
  if (!postId.success || !(await posts.deletePost(user.id, postId.data))) return fail(GONE);
  refresh();
  return ok;
}

// ── "Load more". Input that fails to parse can only come from a hand-made request, so it throws. ──

export async function loadPosts(feed: Feed, cursor: string | null): Promise<Page<PostView>> {
  const user = await requireUser();
  return posts.listPosts(user.id, feedSchema.parse(feed), cursorSchema.parse(cursor));
}

export async function loadComments(postId: string, cursor: string | null): Promise<Page<CommentView>> {
  const user = await requireUser();
  return posts.listComments(user.id, idSchema.parse(postId), cursorSchema.parse(cursor));
}

export async function loadNestedReplies(commentId: string, cursor: string | null): Promise<Page<PostView>> {
  const user = await requireUser();
  return posts.listNestedReplies(user.id, idSchema.parse(commentId), cursorSchema.parse(cursor));
}
