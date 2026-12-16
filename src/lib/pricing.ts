import { DELIVERY_FEE, PLATFORM_FEE_RATE } from "@/config/brand";
import type { Bag, OrderItem } from "@/types";

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function priceOrder(items: OrderItem[], hasPass: boolean) {
  const subtotal = round2(items.reduce((s, i) => s + i.qty * i.unitPrice, 0));
  const original = round2(items.reduce((s, i) => s + i.qty * i.originalUnitPrice, 0));
  const deliveryFee = hasPass ? 0 : DELIVERY_FEE;
  return { subtotal, deliveryFee, total: round2(subtotal + deliveryFee), savings: round2(original - subtotal) };
}

export function discountPercent(bag: Pick<Bag, "price" | "originalPrice">) {
  if (!(bag.originalPrice > 0)) return 0;
  return Math.round((1 - bag.price / bag.originalPrice) * 100);
}

export const payout = (subtotal: number) => round2(subtotal * (1 - PLATFORM_FEE_RATE));

const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (n: number) => fmt.format(round2(n));
