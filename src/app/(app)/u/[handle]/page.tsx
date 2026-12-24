import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MediaGrid } from "@/components/post/media-grid";
import { PostList } from "@/components/post/post-list";
import { ProfileHeader } from "@/components/profile/profile-header";
import { Empty } from "@/components/ui/empty";
import { Tabs } from "@/components/ui/tabs";
import { handleSchema } from "@/lib/schemas";
import { getProfile } from "@/server/people";
import { listPosts } from "@/server/posts";
import { requireUser } from "@/server/session";

const TABS = [
  { kind: "posts", name: "Posts", empty: "No posts yet." },
  { kind: "replies", name: "Replies", empty: "No replies yet." },
  { kind: "media", name: "Media", empty: "No media yet." },
] as const;

export async function generateMetadata({ params }: PageProps<"/u/[handle]">): Promise<Metadata> {
  return { title: `@${decodeURIComponent((await params).handle)}` };
}

export default async function ProfilePage({ params, searchParams }: PageProps<"/u/[handle]">) {
  const user = await requireUser();
  const parsed = handleSchema.safeParse((await params).handle);
  if (!parsed.success) notFound();
  const handle = parsed.data;
  const requested = (await searchParams).tab;
  const tab = TABS.find(({ kind }) => kind === requested) ?? TABS[0];
  const feed = { kind: tab.kind, handle };

  const [profile, first] = await Promise.all([getProfile(user.id, handle), listPosts(user.id, feed, null)]);
  if (!profile) notFound();

  const List = tab.kind === "media" ? MediaGrid : PostList;
  return (
    <>
      <ProfileHeader profile={profile} />
      <div className="mt-4 border-b-2 border-line">
        <Tabs
          label="Profile"
          tabs={TABS.map(({ kind, name }) => ({
            name,
            href: kind === "posts" ? `/u/${handle}` : `/u/${handle}?tab=${kind}`,
            active: kind === tab.kind,
          }))}
        />
      </div>
      <List key={tab.kind} feed={feed} first={first} empty={<Empty>{tab.empty}</Empty>} />
    </>
  );
}
