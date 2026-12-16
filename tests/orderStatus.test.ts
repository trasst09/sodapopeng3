import { describe, expect, it } from "vitest";
import { advance, canAdvance, cancel, canCancel } from "@/lib/orderStatus";
import { createOrder } from "@/lib/orders";
import { makeSeed } from "@/data/seed";
import { atTime, todayStr } from "@/lib/time";
import type { Order, OrderStatus } from "@/types";

const order = (status: OrderStatus) => ({ id: "SH-1", status, statusHistory: [] }) as unknown as Order;
const at = new Date("2026-03-10T18:00:00");

describe("order status", () => {
  it("walks the full flow", () => {
    let o = order("placed");
    for (const s of ["accepted", "packed", "picked_up", "delivered", "collected"]) {
      o = advance(o, at);
      expect(o.status).toBe(s);
    }
    expect(o.statusHistory).toHaveLength(5);
    expect(() => advance(o, at)).toThrow();
  });

  it("enforces who can do what", () => {
    expect(canAdvance(order("placed"), "restaurant")).toBe(true);
    expect(canAdvance(order("packed"), "restaurant")).toBe(false);
    expect(canAdvance(order("packed"), "ops")).toBe(true);
    expect(canAdvance(order("delivered"), "ops")).toBe(false);
    expect(canAdvance(order("delivered"), "student")).toBe(true);
    expect(() => advance(order("placed"), at, "student")).toThrow();
  });

  it("cancels only from placed or accepted", () => {
    expect(cancel(order("accepted"), at).status).toBe("cancelled");
    expect(canCancel(order("packed"))).toBe(false);
    expect(() => cancel(order("packed"), at)).toThrow();
    expect(canAdvance(order("cancelled"))).toBe(false);
  });
});

describe("createOrder", () => {
  const real = new Date();
  const seed = makeSeed(real);
  const day = todayStr(real);
  const input = { studentId: "s1", hasPass: false, items: [{ bagId: "b1", qty: 2 }], dropWindowId: "d1", pickupSpotId: "p2" };

  it("lowers quantity and prices the order", () => {
    const r = createOrder(seed, input, atTime(day, "17:10"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.bags.find((b) => b.id === "b1")!.quantityLeft).toBe(4);
    expect(seed.bags.find((b) => b.id === "b1")!.quantityLeft).toBe(6); // pure
    expect(r.order).toMatchObject({ subtotal: 11.98, deliveryFee: 1.49, total: 13.47, savings: 24.02, status: "placed" });
    expect(r.order.pickupCode).toMatch(/^\d{4}$/);
  });

  it("refuses after the cutoff", () => {
    const r = createOrder(seed, input, atTime(day, "17:16"));
    expect(r).toMatchObject({ ok: false });
  });

  it("refuses more than is left", () => {
    expect(createOrder(seed, { ...input, items: [{ bagId: "b1", qty: 7 }] }, atTime(day, "17:00")).ok).toBe(false);
  });

  it("refuses mixing restaurants", () => {
    expect(createOrder(seed, { ...input, items: [{ bagId: "b1", qty: 1 }, { bagId: "b3", qty: 1 }] }, atTime(day, "17:00")).ok).toBe(false);
  });

  it("refuses a window the bag won't be ready for", () => {
    expect(createOrder(seed, { ...input, items: [{ bagId: "b6", qty: 1 }] }, atTime(day, "17:00")).ok).toBe(false);
  });
});
