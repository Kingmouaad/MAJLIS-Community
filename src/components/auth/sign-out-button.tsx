"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { Icon } from "@/components/ui/icon";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({ showLabel = false }: { showLabel?: boolean }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    const { error } = await authClient.signOut();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load drops everything the last user left in memory
    if (!error) return window.location.assign("/sign-in");
    setBusy(false);
    toast("Could not sign out. Try again.");
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      aria-label="Sign out"
      title="Sign out"
      className={`btn btn-secondary ${showLabel ? "" : "size-9 flex-none p-0"}`}
    >
      <Icon name="signout" size={16} />
      {showLabel && "Sign out"}
    </button>
  );
}
