"use client";
import Link from "next/link";
import { useState } from "react";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { todayStr, fmtTime } from "@/lib/time";
import { money, payout } from "@/lib/pricing";
import { Card, EmptyState, btn } from "@/components/ui";
import { RestaurantOrderRow } from "@/components/RestaurantOrderRow";

export default function Dashboard() {
  const { restaurants, currentRestaurantId, bags, orders, removeBag } = useAppStore();
  const now = useNow();
  const today = todayStr(now);
  const r = restaurants.find((x) => x.id === currentRestaurantId)!;
  // Orders already here on first render don't pulse; anything that arrives later does.
  const [seen] = useState(() => new Set(orders.map((o) => o.id)));

  const myBags = bags.filter((b) => b.restaurantId === r.id && b.date === today);
  const myOrders = orders.filter((o) => o.restaurantId === r.id && o.date === today && o.status !== "cancelled");
  const incoming = myOrders.filter((o) => o.status === "placed" || o.status === "accepted").sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // stable: store keeps newest first
  const recovered = payout(myOrders.reduce((s, o) => s + o.subtotal, 0));
  const sold = myOrders.reduce((n, o) => n + o.items.reduce((m, i) => m + i.qty, 0), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-stone-500">{fmtTime(now)} · Tonight</p>
          <h1 className="text-5xl">{r.name}</h1>
        </div>
        <Link href="/restaurant/post" className={btn("primary")}><PlusCircle className="size-5" aria-hidden /> Post surplus</Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card hero>
          <p className="text-sm opacity-90">Money recovered today</p>
          <p className="font-display text-5xl leading-none">{money(recovered)}</p>
          <p className="text-xs opacity-80">Your payout after the platform fee</p>
        </Card>
        <Card>
          <p className="text-sm text-stone-600">Bags sold</p>
          <p className="font-display text-5xl leading-none">{sold}<span className="text-lg text-stone-400"> / {myBags.reduce((n, b) => n + b.quantityTotal, 0)}</span></p>
        </Card>
        <Card>
          <p className="text-sm text-stone-600">Need action</p>
          <p className="font-display text-5xl leading-none text-accent">{incoming.length}</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <h2 className="font-display text-3xl leading-none text-brand uppercase">Incoming orders</h2>
          {incoming.length ? (
            <ul className="mt-3 space-y-2">
              {incoming.map((o) => <RestaurantOrderRow key={o.id} o={o} fresh={!seen.has(o.id)} />)}
            </ul>
          ) : (
            <div className="mt-3"><EmptyState icon="🔔" title="No orders waiting">New orders pop in here the moment a student checks out.</EmptyState></div>
          )}
        </Card>

        <Card className="xl:col-span-2">
          <h2 className="font-display text-3xl leading-none text-brand uppercase">Tonight&apos;s listings</h2>
          {myBags.length ? (
            <ul className="mt-3 divide-y divide-stone-100">
              {myBags.map((b) => (
                <li key={b.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{b.title}</p>
                    <p className="text-sm text-stone-500">{money(b.price)} · ready {fmtTime(b.readyAt)}</p>
                  </div>
                  <span className={`text-sm font-semibold tabular-nums ${b.quantityLeft === 0 ? "text-stone-400" : b.quantityLeft <= 2 ? "text-red-700" : ""}`}>
                    {b.quantityLeft === 0 ? "Sold out" : `${b.quantityLeft}/${b.quantityTotal} left`}
                  </span>
                  <Link href={`/restaurant/post?edit=${b.id}`} aria-label={`Edit ${b.title}`} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-ink"><Pencil className="size-4" /></Link>
                  <button aria-label={`Remove ${b.title}`} onClick={() => confirm(`Remove "${b.title}" from tonight's listings?`) && removeBag(b.id)} className="rounded-lg p-2 text-stone-500 hover:bg-red-50 hover:text-red-700"><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3"><EmptyState icon="🍱" title="Nothing posted yet"><Link href="/restaurant/post" className="font-semibold text-brand underline">Post your first bag</Link></EmptyState></div>
          )}
        </Card>
      </div>
    </div>
  );
}
