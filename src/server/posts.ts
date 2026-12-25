import "server-only";
import { decodeCursor, toPage } from "@/lib/pagination";
import type { Feed } from "@/lib/schemas";
import { hashtagsIn, mentionsIn } from "@/lib/text";
import { placeReply } from "@/lib/thread";
import type { CommentView, Page, PostView } from "@/lib/types";
import { Prisma } from "@/generated/prisma/client";
import { db, type Tx } from "./db";
import { newerThan, olderThan } from "./keyset";
import { notify } from "./notifications";
import { personFields } from "./people";
import { removePhotos, savePhotos } from "./photos";

const FEED_PAGE = 8;
const COMMENT_PAGE = 10;
const NESTED_PREVIEW = 2;
const VOICES = 3;

const newestFirst = [{ createdAt: "desc" }, { id: "desc" }] satisfies Prisma.PostOrderByWithRelationInput[];
const oldestFirst = [{ createdAt: "asc" }, { id: "asc" }] satisfies Prisma.PostOrderByWithRelationInput[];

/** Everything a card shows, in one query plan. Asking per card would be the N+1 problem. */
const cardFields = (viewerId: string) =>
  ({
    id: true,
    rootId: true,
    authorId: true,
    body: true,
    createdAt: true,
    author: { select: personFields },
    parent: { select: { author: { select: { handle: true } } } },
    photos: { orderBy: { position: "asc" }, select: { key: true, alt: true, width: true, height: true } },
    likes: { where: { userId: viewerId }, select: { userId: true } },
    reposts: { where: { userId: viewerId }, select: { userId: true } },
    // Distinct is worked out in memory, so this reads each thread on the page. Fine for short threads.
    thread: { distinct: ["authorId"], orderBy: newestFirst, take: VOICES, select: { author: { select: { avatar: true, image: true } } } },
    _count: { select: { likes: true, reposts: true, thread: true, replies: true } },
  }) satisfies Prisma.PostSelect;

type CardRow = Prisma.PostGetPayload<{ select: ReturnType<typeof cardFields> }>;

/** The one place that knows both the database shape and the UI shape. */
function toView(row: CardRow, viewerId: string): PostView {
  return {
    id: row.id,
    threadId: row.rootId ?? row.id,
    author: row.author,
    body: row.body,
    createdAt: row.createdAt,
    photos: row.photos.map(({ key, ...photo }) => ({ ...photo, src: `/media/${key}` })),
    replyingTo: row.parent?.author.handle ?? null,
    voices: row.thread.map((reply) => reply.author),
    likeCount: row._count.likes,
    replyCount: row.rootId ? row._count.replies : row._count.thread,
    repostCount: row._count.reposts,
    liked: row.likes.length > 0,
    reposted: row.reposts.length > 0,
    mine: row.authorId === viewerId,
  };
}

function matching(feed: Exclude<Feed, { kind: "following" }>): Prisma.PostWhereInput {
  switch (feed.kind) {
    case "foryou":
      return { parentId: null };
    case "posts":
      return { parentId: null, author: { handle: feed.handle } };
    case "replies":
      return { parentId: { not: null }, author: { handle: feed.handle } };
    case "media":
      return { photos: { some: {} }, author: { handle: feed.handle } };
    case "search":
      return feed.q.startsWith("#")
        ? { hashtags: { some: { hashtagName: feed.q.slice(1).toLowerCase() } } }
        : // Simple on purpose: scans every post. Add a pg_trgm index when there are many.
          { body: { contains: feed.q, mode: "insensitive" } };
  }
}

/**
 * What the people you follow wrote or passed on, sorted by when it reached you. A post comes in once,
 * the first time: a second repost, or a repost of someone you already follow, does not lift it again.
 * SQL by hand, because Prisma cannot sort one list by a time from two tables.
 */
async function listFollowing(viewerId: string, cursor: string | null): Promise<Page<PostView>> {
  const last = cursor && decodeCursor(cursor);
  const after = last
    ? Prisma.sql`WHERE ("reachedAt", id) < (${last.createdAt.toISOString()}::timestamp, ${last.id}::uuid)`
    : Prisma.empty;
  const reached = await db.$queryRaw<{ id: string; reachedAt: Date; passedOnBy: string | null }[]>`
    WITH circle AS (
      SELECT "followingId" AS id FROM "Follow" WHERE "followerId" = ${viewerId} UNION SELECT ${viewerId}
    ), arrivals AS (
      SELECT id, "createdAt" AS "reachedAt", NULL AS "passedOnBy"
      FROM "Post" WHERE "parentId" IS NULL AND "authorId" IN (SELECT id FROM circle)
      UNION ALL
      SELECT p.id, r."createdAt", u.name
      FROM "Repost" r JOIN "Post" p ON p.id = r."postId" JOIN "User" u ON u.id = r."userId"
      WHERE r."userId" IN (SELECT id FROM circle) AND r."userId" <> ${viewerId}
        AND p."authorId" NOT IN (SELECT id FROM circle)
    ), first_arrivals AS (
      SELECT DISTINCT ON (id) * FROM arrivals ORDER BY id, "reachedAt", "passedOnBy"
    )
    SELECT * FROM first_arrivals ${after} ORDER BY "reachedAt" DESC, id DESC LIMIT ${FEED_PAGE + 1}`;
  const rows = await db.post.findMany({
    where: { id: { in: reached.map(({ id }) => id) } },
    select: cardFields(viewerId),
  });
  const views = new Map(rows.map((row) => [row.id, toView(row, viewerId)]));
  return toPage(
    reached.flatMap(({ id, reachedAt, passedOnBy }) => {
      const view = views.get(id); // missing only when it was deleted between the two queries
      return view ? [{ ...view, reachedAt, passedOnBy: passedOnBy ?? undefined }] : [];
    }),
    FEED_PAGE,
  );
}

export async function listPosts(
  viewerId: string,
  feed: Feed,
  cursor: string | null,
): Promise<Page<PostView>> {
  if (feed.kind === "following") return listFollowing(viewerId, cursor);
  const rows = await db.post.findMany({
    where: { AND: [matching(feed), olderThan(cursor)] },
    orderBy: newestFirst,
    take: FEED_PAGE + 1,
    select: cardFields(viewerId),
  });
  return toPage(rows.map((row) => toView(row, viewerId)), FEED_PAGE);
}

export async function getPost(viewerId: string, id: string): Promise<PostView | null> {
  const row = await db.post.findUnique({ where: { id }, select: cardFields(viewerId) });
  return row && toView(row, viewerId);
}

/** Comments newest first, each with the start of its own conversation, oldest first. */
export async function listComments(
  viewerId: string,
  postId: string,
  cursor: string | null,
): Promise<Page<CommentView>> {
  const rows = await db.post.findMany({
    where: { parentId: postId, ...olderThan(cursor) },
    orderBy: newestFirst,
    take: COMMENT_PAGE + 1,
    select: {
      ...cardFields(viewerId),
      replies: { orderBy: oldestFirst, take: NESTED_PREVIEW + 1, select: cardFields(viewerId) },
    },
  });
  const comments = rows.map((row) => ({
    ...toView(row, viewerId),
    nested: toPage(row.replies.map((reply) => toView(reply, viewerId)), NESTED_PREVIEW),
  }));
  return toPage(comments, COMMENT_PAGE);
}

export async function listNestedReplies(
  viewerId: string,
  commentId: string,
  cursor: string | null,
): Promise<Page<PostView>> {
  const rows = await db.post.findMany({
    where: { parentId: commentId, ...newerThan(cursor) },
    orderBy: oldestFirst,
    take: COMMENT_PAGE + 1,
    select: cardFields(viewerId),
  });
  return toPage(rows.map((row) => toView(row, viewerId)), COMMENT_PAGE);
}

/** Hashtags and mentions work the same in posts and replies. */
async function saveText(
  tx: Tx,
  data: Pick<Prisma.PostUncheckedCreateInput, "authorId" | "body" | "parentId" | "rootId" | "photos">,
) {
  const hashtags = hashtagsIn(data.body);
  await tx.hashtag.createMany({ data: hashtags, skipDuplicates: true });
  const post = await tx.post.create({
    data: { ...data, hashtags: { create: hashtags.map(({ name }) => ({ hashtagName: name })) } },
    select: { id: true },
  });
  const mentioned = await tx.user.findMany({
    where: { handle: { in: mentionsIn(data.body) } },
    select: { id: true },
  });
  return { id: post.id, mentionedIds: mentioned.map((user) => user.id) };
}

export async function createPost(
  authorId: string,
  { body, photos }: { body: string; photos: { file: File; alt: string }[] },
) {
  // Files cannot join a database transaction, so save them first and clean up if it fails.
  const stored = await savePhotos(photos);
  try {
    await db.$transaction(async (tx) => {
      const { id, mentionedIds } = await saveText(tx, {
        authorId,
        body,
        photos: { create: stored.map((photo, position) => ({ ...photo, position })) },
      });
      await notify(tx, mentionedIds, { actorId: authorId, kind: "MENTION", postId: id });
    });
  } catch (error) {
    await removePhotos(stored.map((photo) => photo.key));
    throw error;
  }
}

/** Returns the new reply, or null when the post being answered no longer exists. */
export async function createReply(
  authorId: string,
  { targetId, body }: { targetId: string; body: string },
): Promise<PostView | null> {
  const newId = await db.$transaction(async (tx) => {
    const target = await tx.post.findUnique({
      where: { id: targetId },
      select: { id: true, parentId: true, rootId: true, authorId: true },
    });
    if (!target) return null;
    const { id, mentionedIds } = await saveText(tx, { authorId, body, ...placeReply(target) });
    await notify(tx, [target.authorId], { actorId: authorId, kind: "REPLY", postId: id });
    // One event, one notification: the person answered is not told a second time.
    const others = mentionedIds.filter((userId) => userId !== target.authorId);
    await notify(tx, others, { actorId: authorId, kind: "MENTION", postId: id });
    return id;
  });
  return newId ? getPost(authorId, newId) : null;
}

/** Returns false when the post does not exist or belongs to someone else. */
export async function deletePost(userId: string, id: string): Promise<boolean> {
  const photos = await db.photo.findMany({ where: { postId: id }, select: { key: true } });
  const { count } = await db.post.deleteMany({ where: { id, authorId: userId } });
  if (count === 0) return false;
  await removePhotos(photos.map((photo) => photo.key));
  return true;
}
