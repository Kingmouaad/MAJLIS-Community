"use client";

import { useEffect, useRef } from "react";
import { PostSkeleton } from "./skeleton";

/** Loads the next page when it scrolls near. It is also a button, for keyboards and retries. */
export function LoadMore({ loading, failed, onLoad }: { loading: boolean; failed: boolean; onLoad: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loading || failed) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onLoad(), {
      rootMargin: "700px",
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [loading, failed, onLoad]);

  return (
    <div ref={ref}>
      {loading ? (
        <PostSkeleton />
      ) : (
        <div className="p-5 text-center text-sm text-muted">
          {failed && <p className="mb-2" role="alert">That did not load.</p>}
          <button type="button" className="btn btn-secondary" onClick={onLoad}>
            {failed ? "Try again" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
