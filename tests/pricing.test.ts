import { describe, expect, it } from "vitest";
import { discountPercent, money, payout, priceOrder } from "@/lib/pricing";

describe("pricing", () => {
  const items = [
    { bagId: "a", qty: 2, unitPrice: 5.99, originalUnitPrice: 18 },
    { bagId: "b", qty: 1, unitPrice: 3.49, originalUnitPrice: 10 },
  ];

  it("totals an order with delivery fee", () => {
    expect(priceOrder(items, false)).toEqual({ subtotal: 15.47, deliveryFee: 1.49, total: 16.96, savings: 30.53 });
  });

  it("waives delivery with a pass", () => {
    const p = priceOrder(items, true);
    expect(p.deliveryFee).toBe(0);
    expect(p.total).toBe(15.47);
  });

  it("computes discount percent", () => {
    expect(discountPercent({ price: 5.99, originalPrice: 18 })).toBe(67);
    expect(discountPercent({ price: 5, originalPrice: 0 })).toBe(0);
  });

  it("payout keeps 85%", () => {
    expect(payout(10)).toBe(8.5);
    expect(payout(5.99)).toBe(5.09);
  });

  it("formats money", () => {
    expect(money(12.5)).toBe("$12.50");
  });
});
