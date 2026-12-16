"use client";
import dynamic from "next/dynamic";

export type { Pin } from "./MapView";

export const LazyMap = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="h-72 w-full animate-pulse rounded-2xl bg-stone-200" />,
});
