import { AVATARS } from "@/lib/avatars";

/** Decorative: the person's name is always written next to it. */
export function Avatar({ avatar, size }: { avatar: number; size: number }) {
  return (
    <span
      aria-hidden
      className="block flex-none"
      style={{ width: size, height: size, background: AVATARS[avatar] ?? AVATARS[0] }}
    />
  );
}
