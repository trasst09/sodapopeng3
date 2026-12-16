"use client";
import { useSyncExternalStore, type ReactNode } from "react";
import { useAppStore, useStoreSync } from "@/store/useAppStore";

const subscribe = (cb: () => void) => useAppStore.persist.onFinishHydration(cb);

/** Waits for localStorage to load so server and client render the same thing. */
export function StoreGate({ children }: { children: ReactNode }) {
  useStoreSync();
  const hydrated = useSyncExternalStore(subscribe, () => useAppStore.persist.hasHydrated(), () => false);
  if (!hydrated)
    return (
      <div className="grid min-h-dvh place-items-center" aria-busy="true">
        <div className="size-8 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
        <span className="sr-only">Loading</span>
      </div>
    );
  return children;
}
