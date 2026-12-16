"use client";
import { useAppStore, useNow } from "@/store/useAppStore";
import { courierArrivesAt, fmtTime } from "@/lib/time";
import { money, payout } from "@/lib/pricing";
import { itemTitle } from "@/data/seed";
import { StatusPill, btn } from "./ui";
import type { Order } from "@/types";

export function RestaurantOrderRow({ o, fresh }: { o: Order; fresh?: boolean }) {
  const { bags, dropWindows, pickupSpots, advanceOrder } = useAppStore();
  const now = useNow();
  const w = dropWindows.find((x) => x.id === o.dropWindowId)!;
  const spot = pickupSpots.find((x) => x.id === o.pickupSpotId);
  const action = o.status === "placed" ? "Accept" : o.status === "accepted" ? "Mark packed" : null;

  return (
    <li className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl p-3 ring-1 ring-stone-200 ${fresh ? "animate-new" : ""}`}>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-semibold">
          <span className="font-mono">{o.id}</span>
          <StatusPill status={o.status} />
          {fresh && <span className="rounded bg-red-600 px-1.5 text-[10px] font-bold tracking-wide text-white uppercase">New</span>}
        </p>
        <p className="text-sm">{o.items.map((i) => `${i.qty}× ${itemTitle(bags, i.bagId)}`).join(", ")}</p>
        <p className="text-xs text-stone-500">
          {w.label} → {spot?.name} · Courier arrives ~{fmtTime(courierArrivesAt(w, now))}
        </p>
      </div>
      <span className="text-sm font-semibold text-stone-700" title="Your payout after platform fee">{money(payout(o.subtotal))}</span>
      {action && (
        <button className={btn(o.status === "placed" ? "accent" : "primary", "sm")} onClick={() => advanceOrder(o.id, "restaurant")}>
          {action}
        </button>
      )}
    </li>
  );
}
