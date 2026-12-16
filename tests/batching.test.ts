import { describe, expect, it } from "vitest";
import { canDeliver, canPickUp, getBatches } from "@/lib/batching";
import type { Order, OrderStatus } from "@/types";

const o = (id: string, w: string, p: string, r: string, status: OrderStatus = "placed", date = "2026-03-10") =>
  ({ id, dropWindowId: w, pickupSpotId: p, restaurantId: r, status, date }) as Order;

describe("batching", () => {
  const orders = [
    o("1", "d1", "p2", "r1"),
    o("2", "d1", "p2", "r3"),
    o("3", "d1", "p2", "r1"),
    o("4", "d2", "p2", "r1"),
    o("5", "d1", "p1", "r1", "cancelled"),
    o("6", "d1", "p2", "r1", "placed", "2026-03-09"),
  ];

  it("groups today's non-cancelled orders by window and spot", () => {
    const b = getBatches(orders, "2026-03-10");
    expect(b.map((x) => [x.dropWindowId, x.pickupSpotId, x.orders.length])).toEqual([["d1", "p2", 3], ["d2", "p2", 1]]);
    expect(b[0].restaurantIds).toEqual(["r1", "r3"]);
  });

  it("can pick up only when all are packed", () => {
    expect(canPickUp({ dropWindowId: "d1", pickupSpotId: "p2", orders: [o("1", "d1", "p2", "r1", "packed"), o("2", "d1", "p2", "r1", "accepted")] })).toBe(false);
    expect(canPickUp({ dropWindowId: "d1", pickupSpotId: "p2", orders: [o("1", "d1", "p2", "r1", "packed"), o("2", "d1", "p2", "r1", "packed")] })).toBe(true);
  });

  it("can deliver once everything is picked up", () => {
    expect(canDeliver({ dropWindowId: "d1", pickupSpotId: "p2", orders: [o("1", "d1", "p2", "r1", "picked_up")] })).toBe(true);
    expect(canDeliver({ dropWindowId: "d1", pickupSpotId: "p2", orders: [o("1", "d1", "p2", "r1", "picked_up"), o("2", "d1", "p2", "r1", "packed")] })).toBe(false);
  });
});
