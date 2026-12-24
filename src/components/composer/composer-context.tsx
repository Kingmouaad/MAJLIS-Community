"use client";

import { createContext, useContext, useState } from "react";
import type { Person } from "@/lib/types";
import { Composer } from "./composer";

const ComposerContext = createContext<() => void>(() => {});

/** Opens the composer from anywhere in the app. */
export const useOpenComposer = () => useContext(ComposerContext);

export function ComposerProvider({ me, children }: { me: Person; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <ComposerContext value={() => setOpen(true)}>
      {children}
      {open && <Composer handle={me.handle} avatar={me.avatar} onClose={() => setOpen(false)} />}
    </ComposerContext>
  );
}
