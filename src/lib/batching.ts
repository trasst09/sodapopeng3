import type { DropBatch, Order } from "@/types";

export interface Batch extends DropBatch {
  restaurantIds: string[];
}

const PENDING = ["placed", "accepted", "packed"];

/** Group the day's non-cancelled orders by (drop window, pickup spot). */
export function getBatches(orders: Order[], date: string): Batch[] {
  const map = new Map<string, Batch>();
  for (const o of orders) {
    if (o.date !== date || o.status === "cancelled") continue;
    const key = `${o.dropWindowId}|${o.pickupSpotId}`;
    const b = map.get(key) ?? { dropWindowId: o.dropWindowId, pickupSpotId: o.pickupSpotId, orders: [], restaurantIds: [] };
    b.orders.push(o);
    if (!b.restaurantIds.includes(o.restaurantId)) b.restaurantIds.push(o.restaurantId);
    map.set(key, b);
  }
  return [...map.values()].sort(
    (a, b) => a.dropWindowId.localeCompare(b.dropWindowId) || a.pickupSpotId.localeCompare(b.pickupSpotId),
  );
}

/** Courier can collect once every not-yet-collected order in the batch is packed. */
export function canPickUp(b: DropBatch) {
  const pending = b.orders.filter((o) => PENDING.includes(o.status));
  return pending.length > 0 && pending.every((o) => o.status === "packed");
}

export function canDeliver(b: DropBatch) {
  return b.orders.some((o) => o.status === "picked_up") && !b.orders.some((o) => PENDING.includes(o.status));
}

export const isBatchDone = (b: DropBatch) => b.orders.every((o) => o.status === "delivered" || o.status === "collected");
