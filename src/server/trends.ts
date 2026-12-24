import "server-only";
import type { Trend } from "@/lib/types";
import { db } from "./db";

const WINDOW_DAYS = 30;

export async function listTrends(): Promise<Trend[]> {
  const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const top = await db.postHashtag.groupBy({
    by: ["hashtagName"],
    where: { post: { createdAt: { gte: since } } },
    _count: { postId: true },
    orderBy: [{ _count: { postId: "desc" } }, { hashtagName: "asc" }],
    take: 4,
  });
  const hashtags = await db.hashtag.findMany({
    where: { name: { in: top.map((row) => row.hashtagName) } },
  });
  const byName = new Map(hashtags.map((hashtag) => [hashtag.name, hashtag]));
  return top.map((row) => {
    const hashtag = byName.get(row.hashtagName);
    return {
      tag: `#${hashtag?.label ?? row.hashtagName}`,
      category: hashtag?.category ?? "This month",
      count: row._count.postId,
    };
  });
}
