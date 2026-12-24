import "server-only";
import { db } from "./db";
import { notify, withdraw } from "./notifications";

// Each function sets a state ("liked: true") instead of flipping it. Sending the same
// request twice, from a double click or a retry, therefore ends in the same place.
// They return false when the target is gone or not allowed.

export async function setLike(userId: string, postId: string, on: boolean): Promise<boolean> {
  return db.$transaction(async (tx) => {
    const post = await tx.post.findUnique({ where: { id: postId }, select: { authorId: true } });
    if (!post) return false;
    const event = { actorId: userId, kind: "LIKE", postId } as const;
    if (on) {
      const { count } = await tx.like.createMany({ data: { userId, postId }, skipDuplicates: true });
      if (count > 0) await notify(tx, [post.authorId], event);
    } else {
      await tx.like.deleteMany({ where: { userId, postId } });
      await withdraw(tx, post.authorId, event);
    }
    return true;
  });
}

export async function setRepost(userId: string, postId: string, on: boolean): Promise<boolean> {
  return db.$transaction(async (tx) => {
    const post = await tx.post.findUnique({
      where: { id: postId },
      select: { authorId: true, rootId: true },
    });
    if (!post || post.rootId) return false; // replies cannot be reposted
    const event = { actorId: userId, kind: "REPOST", postId } as const;
    if (on) {
      const { count } = await tx.repost.createMany({ data: { userId, postId }, skipDuplicates: true });
      if (count > 0) await notify(tx, [post.authorId], event);
    } else {
      await tx.repost.deleteMany({ where: { userId, postId } });
      await withdraw(tx, post.authorId, event);
    }
    return true;
  });
}

export async function setFollow(userId: string, handle: string, on: boolean): Promise<boolean> {
  return db.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { handle }, select: { id: true } });
    if (!target || target.id === userId) return false;
    const pair = { followerId: userId, followingId: target.id };
    const event = { actorId: userId, kind: "FOLLOW" } as const;
    if (on) {
      const { count } = await tx.follow.createMany({ data: pair, skipDuplicates: true });
      if (count > 0) await notify(tx, [target.id], event);
    } else {
      await tx.follow.deleteMany({ where: pair });
      await withdraw(tx, target.id, event);
    }
    return true;
  });
}
