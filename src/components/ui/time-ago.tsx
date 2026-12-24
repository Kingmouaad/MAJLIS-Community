import { shortTime } from "@/lib/format";

/** A minute can pass between the server's render and the browser's. That mismatch is expected. */
export function TimeAgo({ date }: { date: Date }) {
  return (
    <time dateTime={date.toISOString()} suppressHydrationWarning>
      {shortTime(date)}
    </time>
  );
}
