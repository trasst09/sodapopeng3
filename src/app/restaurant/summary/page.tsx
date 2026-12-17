"use client";
import { useAppStore, useNow } from "@/store/useAppStore";
import { todayStr } from "@/lib/time";
import { money, payout } from "@/lib/pricing";
import { PLATFORM_FEE_RATE } from "@/config/brand";
import { Card } from "@/components/ui";

const KG_PER_MEAL = 0.4; // rough weight of a restaurant meal

export default function Summary() {
  const { restaurants, currentRestaurantId, bags, orders, dropWindows } = useAppStore();
  const today = todayStr(useNow());
  const r = restaurants.find((x) => x.id === currentRestaurantId)!;
  const myBags = bags.filter((b) => b.restaurantId === r.id && b.date === today);
  const myOrders = orders.filter((o) => o.restaurantId === r.id && o.date === today && o.status !== "cancelled");

  const posted = myBags.reduce((n, b) => n + b.quantityTotal, 0);
  const sold = myOrders.reduce((n, o) => n + o.items.reduce((m, i) => m + i.qty, 0), 0);
  const gross = myOrders.reduce((s, o) => s + o.subtotal, 0);
  const meals = myOrders.reduce((n, o) => n + o.items.reduce((m, i) => m + i.qty * (bags.find((b) => b.id === i.bagId)?.servings ?? 1), 0), 0);
  const byWindow = dropWindows.map((w) => {
    const os = myOrders.filter((o) => o.dropWindowId === w.id);
    return { w, bags: os.reduce((n, o) => n + o.items.reduce((m, i) => m + i.qty, 0), 0), revenue: payout(os.reduce((s, o) => s + o.subtotal, 0)) };
  });
  const max = Math.max(1, ...byWindow.map((x) => x.bags));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-sm font-semibold text-stone-500">End of day · {r.name}</p>
        <h1 className="text-5xl">Tonight, you turned waste into {money(payout(gross))}</h1>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card hero>
          <p className="text-sm opacity-90">Money recovered</p>
          <p className="font-display text-5xl leading-none">{money(payout(gross))}</p>
          <p className="text-xs opacity-80">{money(gross)} sales − {Math.round(PLATFORM_FEE_RATE * 100)}% fee</p>
        </Card>
        <Card>
          <p className="text-sm text-stone-600">Bags sold</p>
          <p className="font-display text-5xl leading-none">{sold} <span className="text-lg text-stone-400">of {posted}</span></p>
          <div className="mt-2 h-2 rounded-full bg-stone-100" aria-hidden><div className="h-2 rounded-full bg-brand" style={{ width: `${posted ? (sold / posted) * 100 : 0}%` }} /></div>
        </Card>
        <Card>
          <p className="text-sm text-stone-600">Meals saved</p>
          <p className="font-display text-5xl leading-none text-brand">{meals}</p>
        </Card>
        <Card>
          <p className="text-sm text-stone-600">Food kept out of the trash</p>
          <p className="font-display text-5xl leading-none text-brand">{(meals * KG_PER_MEAL).toFixed(1)} kg</p>
          <p className="text-xs text-stone-500">Estimate, ~{KG_PER_MEAL} kg per meal</p>
        </Card>
      </div>

      <Card>
        <h2 className="font-display text-3xl leading-none text-brand uppercase">Sales by drop window</h2>
        <div className="mt-6 flex h-56 items-end gap-4 sm:gap-8" role="img" aria-label={byWindow.map((x) => `${x.w.label}: ${x.bags} bags`).join(", ")}>
          {byWindow.map(({ w, bags: n, revenue }) => (
            <div key={w.id} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="text-sm font-bold tabular-nums">{n}</span>
              <div className="w-full max-w-20 rounded-t-xl bg-brand transition-all" style={{ height: `${(n / max) * 100}%`, minHeight: n ? 8 : 2, opacity: n ? 1 : 0.2 }} />
              <span className="text-center text-xs font-semibold text-stone-600">{w.label.replace(" drop", "")}</span>
              <span className="text-xs text-stone-500">{money(revenue)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
