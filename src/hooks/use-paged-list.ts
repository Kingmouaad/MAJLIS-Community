"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { mergeFirstPage } from "@/lib/pagination";
import type { Page } from "@/lib/types";

/** Page one comes from the server component; the rest is loaded and kept here. */
export function usePagedList<T extends { id: string; createdAt: Date }>(
  first: Page<T>,
  load: (cursor: string) => Promise<Page<T>>,
) {
  const [state, setState] = useState({ first, loaded: first });
  const [failed, setFailed] = useState(false);
  const [loading, startTransition] = useTransition();

  // The server sent page one again, for example after a new post.
  if (state.first !== first) setState({ first, loaded: mergeFirstPage(first, state.loaded) });

  const { items, nextCursor } = state.loaded;

  function loadMore() {
    if (!nextCursor || loading) return;
    setFailed(false);
    startTransition(async () => {
      try {
        const page = await load(nextCursor);
        startTransition(() =>
          setState(({ first, loaded }) => {
            const known = new Set(loaded.items.map((item) => item.id));
            const added = page.items.filter((item) => !known.has(item.id));
            return { first, loaded: { items: [...loaded.items, ...added], nextCursor: page.nextCursor } };
          }),
        );
      } catch (error) {
        unstable_rethrow(error);
        setFailed(true);
      }
    });
  }

  const remove = (id: string) =>
    setState(({ first, loaded }) => ({
      first,
      loaded: { ...loaded, items: loaded.items.filter((item) => item.id !== id) },
    }));

  return { items, hasMore: nextCursor !== null, loading, failed, loadMore, remove };
}
