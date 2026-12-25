import "server-only";
import type { Person, ProfileView, Voice } from "@/lib/types";
import { db } from "./db";

export const personFields = { handle: true, name: true, avatar: true, image: true } as const;

export async function getProfile(viewerId: string, handle: string): Promise<ProfileView | null> {
  const user = await db.user.findUnique({
    where: { handle },
    select: {
      ...personFields,
      id: true,
      bio: true,
      createdAt: true,
      followers: { where: { followerId: viewerId }, select: { followerId: true } },
      _count: {
        select: { followers: true, following: true, posts: { where: { parentId: null } } },
      },
    },
  });
  if (!user) return null;
  return {
    handle: user.handle,
    name: user.name,
    avatar: user.avatar,
    image: user.image,
    bio: user.bio,
    joinedAt: user.createdAt,
    postCount: user._count.posts,
    followerCount: user._count.followers,
    followingCount: user._count.following,
    followed: user.followers.length > 0,
    isMe: user.id === viewerId,
  };
}

export async function updateProfile(
  userId: string,
  profile: { name: string; bio: string; avatar: number },
) {
  await db.user.update({ where: { id: userId }, data: profile });
}

/** The last people who spoke, in a post or a reply, most recent first. */
export async function listVoices(take: number): Promise<Voice[]> {
  // Prisma's distinct runs in memory, so look at recent posts only.
  const recent = await db.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    distinct: ["authorId"],
    select: { createdAt: true, author: { select: personFields } },
  });
  return recent.slice(0, take).map(({ createdAt, author }) => ({ ...author, spokeAt: createdAt }));
}

/** The most followed people the viewer does not follow yet. */
export async function suggestPeople(viewerId: string): Promise<Person[]> {
  return db.user.findMany({
    where: { id: { not: viewerId }, followers: { none: { followerId: viewerId } } },
    orderBy: [{ followers: { _count: "desc" } }, { handle: "asc" }],
    take: 3,
    select: personFields,
  });
}

export async function searchPeople(q: string): Promise<Person[]> {
  const contains = { contains: q.replace(/^@/, ""), mode: "insensitive" } as const;
  return db.user.findMany({
    where: { OR: [{ handle: contains }, { name: contains }] },
    orderBy: { handle: "asc" },
    take: 5,
    select: personFields,
  });
}
