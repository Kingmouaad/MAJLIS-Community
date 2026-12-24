import { SignOutButton } from "@/components/auth/sign-out-button";
import { Avatar } from "@/components/ui/avatar";
import { BackButton } from "@/components/ui/back-button";
import { CountUp } from "@/components/ui/count-up";
import { Icon } from "@/components/ui/icon";
import { monthAndYear, plural } from "@/lib/format";
import type { ProfileView } from "@/lib/types";
import { EditProfile } from "./edit-profile";
import { FollowButton } from "./follow-button";

export function ProfileHeader({ profile }: { profile: ProfileView }) {
  const { handle, name, avatar, bio } = profile;
  return (
    <>
      <div className="page-header flex items-center gap-4 px-4 py-3">
        <BackButton />
        <div className="min-w-0">
          <h1 className="truncate text-[19px]">{name}</h1>
          <p className="text-xs text-muted">{plural(profile.postCount, "post")}</p>
        </div>
      </div>
      <section aria-label="About" className="px-5 pt-5">
        <div className="flex items-start justify-between gap-4">
          <Avatar avatar={avatar} size={84} />
          {profile.isMe ? (
            <div className="flex flex-wrap justify-end gap-2">
              <EditProfile name={name} bio={bio} avatar={avatar} />
              <div className="md:hidden"><SignOutButton showLabel /></div>
            </div>
          ) : (
            <FollowButton handle={handle} followed={profile.followed} />
          )}
        </div>
        <p className="mt-3.5 break-words text-[22px] font-black leading-tight">{name}</p>
        <p className="text-sm text-muted">@{handle}</p>
        {bio && <p className="mt-3 max-w-[480px] whitespace-pre-wrap break-words">{bio}</p>}
        <p className="mt-3 flex items-center gap-2 text-[13px] text-muted">
          <Icon name="calendar" size={15} /> Joined {monthAndYear(profile.joinedAt)}
        </p>
        <p className="mt-3 flex gap-5 text-sm">
          <span><b className="font-black"><CountUp value={profile.followingCount} /></b> <span className="text-muted">Following</span></span>
          <span><b className="font-black"><CountUp value={profile.followerCount} /></b> <span className="text-muted">{profile.followerCount === 1 ? "Follower" : "Followers"}</span></span>
        </p>
      </section>
    </>
  );
}
