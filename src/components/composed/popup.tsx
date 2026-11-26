"use client";

import { AnimatePresence } from "motion/react";
import { ReactNode, createContext } from "react";
import { ClientOnly } from "@/components/ui/client-only";
import { useLocalStorage } from "@/hooks/use-local-storage";

export const PopupContext = createContext<{
  hidePopup: () => void;
}>({
  hidePopup: () => {},
});

/** Renders `children` until dismissed via `PopupContext.hidePopup`; dismissal persists in localStorage under `storageKey`. */
export function Popup({
  children,
  storageKey,
}: {
  children: ReactNode;
  storageKey: string;
}) {
  const [hidden, setHidden] = useLocalStorage(storageKey, false);

  return (
    <ClientOnly>
      <PopupContext.Provider value={{ hidePopup: () => setHidden(true) }}>
        <AnimatePresence>{!hidden && children}</AnimatePresence>
      </PopupContext.Provider>
    </ClientOnly>
  );
}
