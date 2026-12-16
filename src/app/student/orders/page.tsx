"use client";
import Link from "next/link";
import { format } from "date-fns";
import { useAppStore } from "@/store/useAppStore";
import { ACTIVE } from "@/lib/orderStatus";
import { money } from "@/lib/pricing";
import { itemTitle } from "@/data/seed";
import { Avatar, EmptyState, StatusPill } from "@/components/ui";
import type { Order } from "@/types";

export default function Orders() {
  const { orders, student } = useAppStore();
  const mine = orders.filter((o) => o.studentId === student.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const active = mine.filter((o) => ACTIVE.includes(o.status));
  const past = mine.filter((o) => !ACTIVE.includes(o.status));

  return (
    <div className="space-y-6 p-4 pb-28">
      <h1 className="text-2xl font-extrabold">Orders</h1>
      <section className="space-y-3">
        <h2 className="text-sm font-bold tracking-wider text-stone-500 uppercase">Active</h2>
        {active.length ? active.map((o) => <OrderRow key={o.id} o={o} />) : <EmptyState icon="🛵" title="No active orders">Grab something from tonight&apos;s feed.</EmptyState>}
      </section>
      {past.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold tracking-wider text-stone-500 uppercase">Past</h2>
          {past.map((o) => <OrderRow key={o.id} o={o} />)}
        </section>
      )}
    </div>
  );
}

function OrderRow({ o }: { o: Order }) {
  const { restaurants, bags, dropWindows } = useAppStore();
  const r = restaurants.find((x) => x.id === o.restaurantId)!;
  const w = dropWindows.find((x) => x.id === o.dropWindowId);
  return (
    <Link href={`/student/orders/view?id=${o.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/70 hover:shadow-md">
      <Avatar r={r} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{o.items.map((i) => `${i.qty > 1 ? `${i.qty}× ` : ""}${itemTitle(bags, i.bagId)}`).join(", ")}</p>
        <p className="truncate text-sm text-stone-500">{r.name} · {format(new Date(o.createdAt), "EEE MMM d")} · {w?.label}</p>
      </div>
      <div className="flex flex-col items-end gap-1">
        <StatusPill status={o.status} />
        <span className="text-sm font-semibold">{money(o.total)}</span>
      </div>
    </Link>
  );
}
