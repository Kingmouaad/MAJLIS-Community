// The plain shapes that cross from the server to the UI. No component imports a Prisma type.

export type Person = { handle: string; name: string; avatar: number };

export type Photo = { src: string; alt: string; width: number; height: number };

export type PostView = {
  id: string;
  /** The post that owns the thread. Equals `id` for a top-level post. */
  threadId: string;
  author: Person;
  body: string;
  createdAt: Date;
  photos: Photo[];
  replyingTo: string | null;
  /** Avatars of the last few people who replied. Empty on a reply. */
  voices: number[];
  /** Only in the Following feed, for a post that a person you follow passed on. */
  passedOnBy?: string;
  reachedAt?: Date;
  likeCount: number;
  replyCount: number;
  repostCount: number;
  liked: boolean;
  reposted: boolean;
  mine: boolean;
};

export type CommentView = PostView & { nested: Page<PostView> };

export type NotificationKind = "LIKE" | "REPLY" | "FOLLOW" | "REPOST" | "MENTION";

export type NotificationView = {
  id: string;
  kind: NotificationKind;
  actor: Person;
  createdAt: Date;
  unread: boolean;
  post: { id: string; threadId: string; body: string; isReply: boolean; answersReply: boolean } | null;
};

export type ProfileView = Person & {
  bio: string;
  joinedAt: Date;
  postCount: number;
  followerCount: number;
  followingCount: number;
  followed: boolean;
  isMe: boolean;
};

/** Someone who spoke lately, and when. */
export type Voice = Person & { spokeAt: Date };

export type Trend = { tag: string; category: string; count: number };

/** One page of a list, plus where the next one starts (null at the end). */
export type Page<T> = { items: T[]; nextCursor: string | null };

export type Result<T = null> = { ok: true; data: T } | { ok: false; error: string };
