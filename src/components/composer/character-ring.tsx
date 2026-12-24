import { MAX_BODY } from "@/lib/limits";

const CIRCUMFERENCE = 2 * Math.PI * 12;

export function CharacterRing({ length }: { length: number }) {
  const remaining = MAX_BODY - length;
  const used = Math.min(length / MAX_BODY, 1);
  return (
    <div className="flex items-center gap-3">
      <span role="status" className={`text-[13px] font-black ${remaining < 0 ? "text-accent" : "text-muted"}`}>
        {remaining <= 20 && (
          <>
            {remaining}
            <span className="sr-only"> characters left</span>
          </>
        )}
      </span>
      <svg aria-hidden width="30" height="30" viewBox="0 0 30 30" fill="none" strokeWidth="3">
        <circle cx="15" cy="15" r="12" className="stroke-line" />
        <circle
          cx="15"
          cy="15"
          r="12"
          className="stroke-accent transition-[stroke-dashoffset] duration-150"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - used)}
          transform="rotate(-90 15 15)"
        />
      </svg>
    </div>
  );
}
