"use client";

import { Empty } from "@/components/ui/empty";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <div role="alert">
      <Empty title="Something went wrong">
        <p>This page could not be loaded. Nothing you wrote was lost.</p>
        <button type="button" className="btn btn-primary mt-4" onClick={retry}>Try again</button>
      </Empty>
    </div>
  );
}
