const SEAT = "M198.3 83.4A182 182 0 0 1 313.7 83.4L256 176Z";

/**
 * The logo: eight seats seen from above. The empty room between them is an eight-point star,
 * and one seat is pulled out, waiting for you. The same drawing is in src/app/icon.svg.
 * Always decorative: the word MAJLIS or a message is written next to it.
 */
export function Mark({ className = "", filled = false }: { className?: string; /** Someone sits down: the open seat slides in. */ filled?: boolean }) {
  return (
    <svg aria-hidden viewBox="34 34 444 444" strokeWidth={14} strokeLinejoin="round" className={`mark flex-none ${className}`}>
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45} 256 256)`} style={{ "--i": i } as React.CSSProperties}>
          <path d={SEAT} className={i === 1 ? (filled ? "seat-open seat-taken" : "seat-open") : "seat"} />
        </g>
      ))}
    </svg>
  );
}
