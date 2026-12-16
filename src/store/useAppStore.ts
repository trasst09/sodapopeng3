"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { nanoid } from "nanoid";
import { useEffect, useMemo, useState } from "react";
import { makeSeed } from "@/data/seed";
import { createOrder } from "@/lib/orders";
import { advance, canAdvance, canCancel, cancel, type Actor } from "@/lib/orderStatus";
import { availableWindows, nowFrom, todayStr } from "@/lib/time";
import { round2 } from "@/lib/pricing";
import type { Bag, Order, OrderStatus } from "@/types";

type Seed = ReturnType<typeof makeSeed>;
export type NewBag = Omit<Bag, "id" | "restaurantId" | "postedAt" | "date" | "quantityLeft">;
type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };

interface Actions {
  addToCart: (bagId: string, qty: number, opts?: { replace?: boolean }) => "ok" | "other-restaurant";
  setCartQty: (bagId: string, qty: number) => void;
  removeFromCart: (bagId: string) => void;
  clearCart: () => void;
  placeOrder: (dropWindowId: string, pickupSpotId: string) => Result<{ order: Order }>;
  postBag: (bag: NewBag) => Bag;
  updateBag: (id: string, patch: Partial<NewBag>) => void;
  removeBag: (id: string) => void;
  advanceOrder: (orderId: string, actor?: Actor) => void;
  advanceBatch: (dropWindowId: string, pickupSpotId: string, to: OrderStatus) => void;
  advanceAll: () => void;
  cancelOrder: (orderId: string) => void;
  setDemoTime: (clock: Seed["demoClock"]) => void;
  setRestaurant: (id: string) => void;
  updateStudent: (patch: Partial<Seed["student"]>) => void;
  resetDemo: () => void;
  simulateRandomOrders: (n: number) => number;
}

export type AppState = Seed & Actions;

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      const now = () => nowFrom(get().demoClock);

      /** Apply status changes; credit the student's stats when their order is collected. */
      const applyOrders = (next: Order[]) => {
        const s = get();
        let { totalSaved, mealsRescued } = s.student;
        for (const o of next) {
          const prev = s.orders.find((p) => p.id === o.id);
          if (o.status === "collected" && prev?.status !== "collected" && o.studentId === s.student.id) {
            totalSaved = round2(totalSaved + o.savings);
            mealsRescued += o.items.reduce((n, i) => n + i.qty * (s.bags.find((b) => b.id === i.bagId)?.servings ?? 1), 0);
          }
        }
        set({ orders: next, student: { ...s.student, totalSaved, mealsRescued } });
      };

      return {
        ...makeSeed(),

        addToCart: (bagId, qty, opts) => {
          const { cart, bags } = get();
          const bag = bags.find((b) => b.id === bagId);
          if (!bag) return "ok";
          const cartRestaurant = bags.find((b) => b.id === cart[0]?.bagId)?.restaurantId;
          if (cartRestaurant && cartRestaurant !== bag.restaurantId && !opts?.replace) return "other-restaurant";
          const base = cartRestaurant && cartRestaurant !== bag.restaurantId ? [] : cart;
          const existing = base.find((c) => c.bagId === bagId);
          const newQty = Math.min(bag.quantityLeft, (existing?.qty ?? 0) + qty);
          set({ cart: existing ? base.map((c) => (c.bagId === bagId ? { ...c, qty: newQty } : c)) : [...base, { bagId, qty: newQty }] });
          return "ok";
        },
        setCartQty: (bagId, qty) =>
          set({ cart: qty <= 0 ? get().cart.filter((c) => c.bagId !== bagId) : get().cart.map((c) => (c.bagId === bagId ? { ...c, qty } : c)) }),
        removeFromCart: (bagId) => set({ cart: get().cart.filter((c) => c.bagId !== bagId) }),
        clearCart: () => set({ cart: [] }),

        placeOrder: (dropWindowId, pickupSpotId) => {
          const s = get();
          const r = createOrder(s, { studentId: s.student.id, hasPass: s.student.hasPass, items: s.cart, dropWindowId, pickupSpotId }, now());
          if (!r.ok) return r;
          set({ bags: r.bags, orders: [r.order, ...s.orders], cart: [] });
          return { ok: true, order: r.order };
        },

        postBag: (input) => {
          const s = get();
          const n = now();
          const bag: Bag = { ...input, id: nanoid(8), restaurantId: s.currentRestaurantId, quantityLeft: input.quantityTotal, postedAt: n.toISOString(), date: todayStr(n) };
          set({ bags: [bag, ...s.bags] });
          return bag;
        },
        updateBag: (id, patch) =>
          set({
            bags: get().bags.map((b) => {
              if (b.id !== id) return b;
              const sold = b.quantityTotal - b.quantityLeft;
              const next = { ...b, ...patch };
              return { ...next, quantityLeft: Math.max(0, next.quantityTotal - sold) };
            }),
          }),
        removeBag: (id) => set({ bags: get().bags.filter((b) => b.id !== id), cart: get().cart.filter((c) => c.bagId !== id) }),

        advanceOrder: (orderId, actor = "demo") =>
          applyOrders(get().orders.map((o) => (o.id === orderId && canAdvance(o, actor) ? advance(o, now(), actor) : o))),
        advanceBatch: (dropWindowId, pickupSpotId, to) => {
          const today = todayStr(now());
          applyOrders(
            get().orders.map((o) =>
              o.date === today && o.dropWindowId === dropWindowId && o.pickupSpotId === pickupSpotId && canAdvance(o, "ops") && FLOW_NEXT[o.status] === to
                ? advance(o, now(), "ops")
                : o,
            ),
          );
        },
        advanceAll: () => {
          const today = todayStr(now());
          applyOrders(get().orders.map((o) => (o.date === today && canAdvance(o) ? advance(o, now()) : o)));
        },
        cancelOrder: (orderId) => {
          const s = get();
          const order = s.orders.find((o) => o.id === orderId);
          if (!order || !canCancel(order)) return;
          set({
            orders: s.orders.map((o) => (o.id === orderId ? cancel(o, now()) : o)),
            bags: s.bags.map((b) => {
              const item = order.items.find((i) => i.bagId === b.id);
              return item ? { ...b, quantityLeft: Math.min(b.quantityTotal, b.quantityLeft + item.qty) } : b;
            }),
          });
        },

        setDemoTime: (demoClock) => set({ demoClock }),
        setRestaurant: (currentRestaurantId) => set({ currentRestaurantId }),
        updateStudent: (patch) => set({ student: { ...get().student, ...patch } }),
        resetDemo: () => set({ ...makeSeed(), demoClock: get().demoClock }),

        simulateRandomOrders: (n) => {
          let placed = 0;
          for (let i = 0; i < n * 5 && placed < n; i++) {
            const s = get();
            const t = now();
            const options = s.bags.filter((b) => b.quantityLeft > 0 && availableWindows(b, s.dropWindows, t).length);
            if (!options.length) break;
            const bag = pick(options);
            const r = createOrder(
              s,
              { studentId: `sim-${nanoid(5)}`, hasPass: Math.random() < 0.3, items: [{ bagId: bag.id, qty: 1 }], dropWindowId: pick(availableWindows(bag, s.dropWindows, t)).id, pickupSpotId: pick(s.pickupSpots).id },
              t,
            );
            if (r.ok) {
              set({ bags: r.bags, orders: [r.order, ...s.orders] });
              placed++;
            }
          }
          return placed;
        },
      };
    },
    {
      name: "second-helping",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

const FLOW_NEXT: Partial<Record<OrderStatus, OrderStatus>> = { packed: "picked_up", picked_up: "delivered" };

/** Re-sync when another tab writes, and roll the seed over to a new day. (Hydration itself happens on store creation.) */
export function useStoreSync() {
  useEffect(() => {
    if (useAppStore.getState().seedDate !== todayStr()) useAppStore.getState().resetDemo();
    const onStorage = (e: StorageEvent) => {
      if (e.key === useAppStore.persist.getOptions().name) void useAppStore.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

/** Current demo time; ticks every 15s so real-time mode stays fresh. */
export function useNow() {
  const clock = useAppStore((s) => s.demoClock);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15_000);
    return () => clearInterval(id);
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => nowFrom(clock), [clock, tick]);
}

