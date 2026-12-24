import "dotenv/config";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import type { Prisma } from "@/generated/prisma/client";
import { hashtagsIn, mentionsIn } from "@/lib/text";
import { auth } from "@/server/auth";
import { db } from "@/server/db";
import { removePhotos } from "@/server/photos";
import { photoStorage } from "@/server/storage";
import { FOLLOWS, HASHTAGS, MEMBER_FIRST_NAMES, MEMBER_LAST_NAMES, PEOPLE, POSTS, type SeedPost } from "./seed-data";

const DEMO_PASSWORD = "majlis-demo";
/** Notifications newer than this start unread. */
const UNREAD_MINUTES = 4 * 60;

const now = Date.now();
const ago = (minutes: number) => new Date(now - minutes * 60_000);

/** Diagonal stripes, like the placeholders in the design. No real photos of real people. */
async function placeholder(width: number, height: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><pattern id="s" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="44" height="44" fill="#eae7e7"/><rect width="22" height="44" fill="#d7d3d3"/>
    </pattern></defs><rect width="100%" height="100%" fill="url(#s)"/></svg>`;
  return sharp(Buffer.from(svg)).webp().toBuffer();
}

async function wipe() {
  const photos = await db.photo.findMany({ select: { key: true } });
  await db.user.deleteMany(); // posts, likes, sessions and the rest go with their user
  await db.hashtag.deleteMany();
  await removePhotos(photos.map((photo) => photo.key));
}

/** The people from the design can sign in, so they go through the real sign-up. */
async function createPeople() {
  const ids = new Map<string, string>();
  for (const { handle, name, avatar, bio, joined } of PEOPLE) {
    const email = `${handle}@majlis.example`;
    const { user } = await auth.api.signUpEmail({ body: { email, password: DEMO_PASSWORD, name, handle } });
    await db.user.update({ where: { id: user.id }, data: { avatar, bio, createdAt: new Date(joined) } });
    ids.set(handle, user.id);
  }
  await db.session.deleteMany(); // signing up also signed them in
  return ids;
}

/** Members who only like and follow. They have no password, so nobody can sign in as them. */
async function createMembers() {
  const members = MEMBER_LAST_NAMES.flatMap((last, i) =>
    MEMBER_FIRST_NAMES.map((first, j) => {
      const handle = `${first}.${last}`.toLowerCase();
      return {
        id: randomUUID(),
        handle,
        name: `${first} ${last}`,
        email: `${handle}@members.majlis.example`,
        avatar: (i + j) % 8,
        createdAt: ago((200 + i * 10 + j) * 24 * 60),
      };
    }),
  );
  await db.user.createMany({ data: members });
  return members.map((member) => member.id);
}

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("The seed deletes all data. Not in production.");
  await wipe();
  const people = await createPeople();
  const crowd = await createMembers();
  await db.hashtag.createMany({ data: HASHTAGS });

  const idOf = (handle: string) => {
    const id = people.get(handle);
    if (!id) throw new Error(`Unknown handle in seed data: ${handle}`);
    return id;
  };
  let turn = 0;
  /** A different slice of the crowd each time, the same on every run. */
  const someOf = (count = 0) => {
    turn += 7;
    return Array.from({ length: count }, (_, i) => crowd[(turn + i) % crowd.length]);
  };

  const likes: Prisma.LikeCreateManyInput[] = [];
  const reposts: Prisma.RepostCreateManyInput[] = [];
  const follows: Prisma.FollowCreateManyInput[] = [];
  const notifications: Prisma.NotificationCreateManyInput[] = [];

  function notify(event: Omit<Prisma.NotificationCreateManyInput, "readAt" | "createdAt">, minutesAgo: number) {
    if (event.actorId === event.recipientId) return;
    const createdAt = ago(minutesAgo);
    notifications.push({ ...event, createdAt, readAt: minutesAgo < UNREAD_MINUTES ? null : createdAt });
  }

  async function createPost(post: SeedPost, parent?: { id: string; rootId: string; authorId: string }) {
    const authorId = idOf(post.author);
    const photos = await Promise.all(
      (post.photos ?? []).map(async (photo, position) => {
        const key = `${randomUUID()}.webp`;
        await photoStorage.save(key, await placeholder(photo.width, photo.height));
        return { key, position, ...photo };
      }),
    );
    const { id } = await db.post.create({
      data: {
        authorId,
        body: post.body,
        createdAt: ago(post.minutesAgo),
        parentId: parent?.id,
        rootId: parent?.rootId,
        photos: { create: photos },
        hashtags: { create: hashtagsIn(post.body).map(({ name }) => ({ hashtagName: name })) },
      },
    });

    if (parent) notify({ recipientId: parent.authorId, actorId: authorId, kind: "REPLY", postId: id }, post.minutesAgo);
    for (const handle of mentionsIn(post.body)) {
      notify({ recipientId: idOf(handle), actorId: authorId, kind: "MENTION", postId: id }, post.minutesAgo);
    }

    // Reactions arrive evenly between the post and now, the people from the design last.
    const react = (userIds: string[], kind: "LIKE" | "REPOST", rows: Prisma.LikeCreateManyInput[]) =>
      userIds.forEach((userId, i) => {
        const minutesAgo = Math.round(post.minutesAgo * (1 - (i + 1) / (userIds.length + 1)));
        rows.push({ userId, postId: id, createdAt: ago(minutesAgo) });
        notify({ recipientId: authorId, actorId: userId, kind, postId: id }, minutesAgo);
      });
    react([...someOf(post.likes), ...(post.likedBy ?? []).map(idOf)], "LIKE", likes);
    react([...someOf(post.reposts), ...(post.repostedBy ?? []).map(idOf)], "REPOST", reposts);

    for (const reply of post.replies ?? []) {
      await createPost(reply, { id, rootId: parent?.rootId ?? id, authorId });
    }
  }
  for (const post of POSTS) await createPost(post);

  const followed = [
    ...PEOPLE.flatMap(({ handle, followers }) => someOf(followers).map((id) => [id, idOf(handle)])),
    ...FOLLOWS.map(([follower, following]) => [idOf(follower), idOf(following)]),
  ];
  followed.forEach(([followerId, followingId], i) => {
    // The last one listed is the most recent; Maryam following Ibrahim lands about three hours ago.
    const minutesAgo = (followed.length - i) * 35;
    follows.push({ followerId, followingId, createdAt: ago(minutesAgo) });
    notify({ recipientId: followingId, actorId: followerId, kind: "FOLLOW" }, minutesAgo);
  });

  await db.like.createMany({ data: likes });
  await db.repost.createMany({ data: reposts });
  await db.follow.createMany({ data: follows });
  await db.notification.createMany({ data: notifications });

  console.log(`Seeded ${people.size + crowd.length} people, ${await db.post.count()} posts, ${likes.length} likes.`);
  console.log(`Sign in with ibrahim.k@majlis.example / ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
