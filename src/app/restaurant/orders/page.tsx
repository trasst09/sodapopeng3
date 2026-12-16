"use client";
import { useState } from "react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { todayStr } from "@/lib/time";
import { Card, EmptyState } from "@/components/ui";
import { RestaurantOrderRow } from "@/components/RestaurantOrderRow";
import type { OrderStatus } from "@/types";

const TABS: { key: string; label: string; statuses: OrderStatus[] }[] = [
  { key: "todo", label: "To do", statuses: ["placed", "accepted"] },
  { key: "ready", label: "Waiting for courier", statuses: ["packed"] },
  { key: "done", label: "Handed off", statuses: ["picked_up", "delivered", "collected"] },
  { key: "cancelled", label: "Cancelled", statuses: ["cancelled"] },
];

export default function RestaurantOrders() {
  const { orders, currentRestaurantId } = useAppStore();
  const today = todayStr(useNow());
  const [tab, setTab] = useState("todo");
  const [seen] = useState(() => new Set(orders.map((o) => o.id)));
  const mine = orders.filter((o) => o.restaurantId === currentRestaurantId && o.date === today);
  const statuses = TABS.find((t) => t.key === tab)!.statuses;
  const shown = mine.filter((o) => statuses.includes(o.status)).sort((a, b) => a.dropWindowId.localeCompare(b.dropWindowId) || b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="text-3xl font-extrabold">Orders</h1>
      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => {
          const n = mine.filter((o) => t.statuses.includes(o.status)).length;
          return (
            <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === t.key ? "bg-ink text-white" : "bg-white ring-1 ring-stone-300 hover:bg-stone-50"}`}>
              {t.label} <span className="opacity-70">{n}</span>
            </button>
          );
        })}
      </div>
      <Card>
        {shown.length ? (
          <ul className="space-y-2">{shown.map((o) => <RestaurantOrderRow key={o.id} o={o} fresh={!seen.has(o.id)} />)}</ul>
        ) : (
          <EmptyState icon="📋" title="Nothing here">Orders for tonight will show up as students check out.</EmptyState>
        )}
      </Card>
    </div>
  );
}
