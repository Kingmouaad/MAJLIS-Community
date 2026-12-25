import { useId } from "react";
import { AVATARS, type Tile } from "@/lib/avatars";

function Weave({ tile }: { tile: Tile }) {
  return (
    <>
      <rect width="40" height="40" fill={tile.ground} />
      {tile.layers.map(([colour, path]) => <path key={colour} fill={colour} d={path} />)}
    </>
  );
}

/** Decorative: the person's name is always written next to it. */
export function Avatar({ avatar, size }: { avatar: number; size: number }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" width={size} height={size} className="block flex-none">
      <Weave tile={AVATARS[avatar] ?? AVATARS[0]} />
    </svg>
  );
}

/** The same tile woven into a strip of cloth, for the top of a profile. */
export function TileBand({ avatar, className }: { avatar: number; className: string }) {
  const id = useId();
  return (
    <svg aria-hidden className={`block w-full ${className}`}>
      <pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse">
        <Weave tile={AVATARS[avatar] ?? AVATARS[0]} />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
