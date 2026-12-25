import Link from "next/link";
import { ComposeButton } from "@/components/composer/compose-button";
import { Avatar } from "@/components/ui/avatar";
import { TimeAgo } from "@/components/ui/time-ago";
import type { Voice } from "@/lib/types";

/** Odd, so that one seat faces you. */
export const ROOM_SEATS = 7;

/** The majlis from above: whoever spoke lately sits along the wall, and the place in front is yours. */
export function Room({ voices, me }: { voices: Voice[]; me: string }) {
  const [latest] = voices;
  return (
    <section
      aria-label="Lately in the room"
      className="@container relative h-[196px] overflow-hidden border-b-2 border-line bg-[radial-gradient(ellipse_60%_85%_at_50%_100%,color-mix(in_srgb,var(--lamp)_38%,transparent),transparent)] [--rx:min(41cqw,246px)] [--ry:128px] md:h-[212px] md:[--ry:142px]"
    >
      <ul>
        {voices.map((voice, i) => {
          const { handle, name, image, spokeAt } = voice;
          // Half an ellipse, from the left wall over the far wall to the right one.
          const angle = Math.PI * (voices.length === 1 ? 0.5 : i / (voices.length - 1));
          const x = -Math.cos(angle).toFixed(3);
          const y = Math.sin(angle).toFixed(3);
          return (
            <li
              key={handle}
              className="absolute -translate-x-1/2 translate-y-1/2"
              style={{ left: `calc(50% + ${x} * var(--rx))`, bottom: `calc(32px + ${y} * var(--ry))` }}
            >
              <Link href={`/u/${handle}`} title={name} className="group block p-0.5">
                {/* Cushions turn towards the middle. Faces stay upright. */}
                <span className="block transition-transform duration-300 group-hover:scale-110" style={{ rotate: image ? undefined : `${(angle * 180) / Math.PI - 90}deg` }}>
                  <Avatar person={voice} size={42} />
                </span>
                <span className="sr-only">{name}, spoke <TimeAgo date={spokeAt} /> ago</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center gap-3 text-center">
        <p className="max-w-[210px] text-[13px] leading-snug text-muted md:max-w-xs">
          {!latest ? (
            "The room is yours. Say something first."
          ) : latest.handle === me ? (
            <><b className="font-black text-ink">You</b> spoke last. <br />The room is listening.</>
          ) : (
            <><b className="font-black text-ink">{latest.name}</b> spoke last. <br />There is a seat for you.</>
          )}
        </p>
        <ComposeButton className="btn btn-primary pointer-events-auto min-h-11 px-5">Share a reflection</ComposeButton>
      </div>
    </section>
  );
}
