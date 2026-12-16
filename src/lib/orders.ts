import { ORDER_ID_PREFIX } from "@/config/brand";
import type { Bag, CartItem, DropWindow, Order } from "@/types";
import { priceOrder } from "./pricing";
import { isWindowOpen, isWindowReachable, todayStr } from "./time";

export interface CreateOrderInput {
  studentId: string;
  hasPass: boolean;
  items: CartItem[];
  dropWindowId: string;
  pickupSpotId: string;
}

type Result = { ok: true; order: Order; bags: Bag[] } | { ok: false; error: string };

const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join("");

export function newOrderId(existing: Order[]) {
  let id: string;
  do id = `${ORDER_ID_PREFIX}-${1000 + Math.floor(Math.random() * 9000)}`;
  while (existing.some((o) => o.id === id));
  return id;
}

/** Validates and builds an order. Returns updated bags with quantities lowered. Pure. */
export function createOrder(
  state: { bags: Bag[]; dropWindows: DropWindow[]; orders: Order[] },
  input: CreateOrderInput,
  now: Date,
): Result {
  if (input.items.length === 0) return { ok: false, error: "Your cart is empty." };
  const window = state.dropWindows.find((w) => w.id === input.dropWindowId);
  if (!window) return { ok: false, error: "Pick a drop time." };
  if (!input.pickupSpotId) return { ok: false, error: "Pick a pickup spot." };
  if (!isWindowOpen(window, now)) return { ok: false, error: `Orders for the ${window.label} are closed.` };

  const bags = state.bags.map((b) => ({ ...b }));
  let restaurantId = "";
  for (const item of input.items) {
    const bag = bags.find((b) => b.id === item.bagId);
    if (!bag) return { ok: false, error: "A bag in your cart is no longer listed." };
    if (!Number.isInteger(item.qty) || item.qty < 1) return { ok: false, error: "Invalid quantity." };
    if (restaurantId && bag.restaurantId !== restaurantId) return { ok: false, error: "One restaurant per order." };
    restaurantId = bag.restaurantId;
    if (bag.quantityLeft < item.qty) return { ok: false, error: `Only ${bag.quantityLeft} left of ${bag.title}.` };
    if (!isWindowReachable(bag, window, now)) return { ok: false, error: `${bag.title} won't be ready for the ${window.label}.` };
    bag.quantityLeft -= item.qty;
  }

  const items = input.items.map((i) => {
    const bag = state.bags.find((b) => b.id === i.bagId)!;
    return { bagId: i.bagId, qty: i.qty, unitPrice: bag.price, originalUnitPrice: bag.originalPrice };
  });
  const at = now.toISOString();
  const order: Order = {
    id: newOrderId(state.orders),
    studentId: input.studentId,
    restaurantId,
    items,
    dropWindowId: window.id,
    pickupSpotId: input.pickupSpotId,
    ...priceOrder(items, input.hasPass),
    status: "placed",
    statusHistory: [{ status: "placed", at }],
    pickupCode: digits(4),
    createdAt: at,
    date: todayStr(now),
  };
  return { ok: true, order, bags };
}
