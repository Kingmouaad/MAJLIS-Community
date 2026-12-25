import Link from "next/link";
import { Mark } from "@/components/ui/mark";

/** For addresses that match no page. A missing post or person has its own message inside the app. */
export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-6 text-center">
      <Mark className="size-28" />
      <h1 className="mt-3 text-3xl">There is no room here</h1>
      <p className="text-muted">The address may be mistyped, or the page is gone.</p>
      <Link href="/" className="btn btn-primary mt-3">Back to MAJLIS</Link>
    </main>
  );
}
