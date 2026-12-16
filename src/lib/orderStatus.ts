import type { Order, OrderStatus } from "@/types";

export const FLOW: OrderStatus[] = ["placed", "accepted", "packed", "picked_up", "delivered", "collected"];

export type Actor = "restaurant" | "ops" | "student" | "demo";

/** Which statuses each actor may move forward from. */
const ACTOR_FROM: Record<Actor, OrderStatus[]> = {
  restaurant: ["placed", "accepted"],
  ops: ["packed", "picked_up"],
  student: ["delivered"],
  demo: FLOW.slice(0, -1),
};

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: "Placed",
  accepted: "Restaurant accepted",
  packed: "Packed",
  picked_up: "On the way",
  delivered: "At your pickup spot",
  collected: "Collected",
  cancelled: "Cancelled",
};

export const ACTIVE: OrderStatus[] = ["placed", "accepted", "packed", "picked_up", "delivered"];

export function nextStatus(s: OrderStatus): OrderStatus | null {
  const i = FLOW.indexOf(s);
  return i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1] : null;
}

export const canAdvance = (order: Order, actor: Actor = "demo") =>
  nextStatus(order.status) !== null && ACTOR_FROM[actor].includes(order.status);

function withStatus(order: Order, status: OrderStatus, at: Date): Order {
  return { ...order, status, statusHistory: [...order.statusHistory, { status, at: at.toISOString() }] };
}

export function advance(order: Order, at: Date, actor: Actor = "demo"): Order {
  if (!canAdvance(order, actor)) throw new Error(`${actor} cannot advance order from ${order.status}`);
  return withStatus(order, nextStatus(order.status)!, at);
}

export const canCancel = (order: Order) => order.status === "placed" || order.status === "accepted";

export function cancel(order: Order, at: Date): Order {
  if (!canCancel(order)) throw new Error(`Cannot cancel order in ${order.status}`);
  return withStatus(order, "cancelled", at);
}
