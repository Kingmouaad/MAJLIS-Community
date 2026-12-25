"use client";

import { useRouter } from "next/navigation";
import { Icon } from "./icon";

export function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Back"
      className="btn btn-secondary size-9 flex-none p-0 max-md:size-11"
      // Opened from a shared link there is nothing to go back to.
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
    >
      <Icon name="back" />
    </button>
  );
}
