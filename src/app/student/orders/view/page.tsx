"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Check, MapPin } from "lucide-react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { FLOW, STATUS_LABEL, canCancel } from "@/lib/orderStatus";
import { fmtTime, windowTime } from "@/lib/time";
import { money } from "@/lib/pricing";
import { itemTitle } from "@/data/seed";
import { Avatar, BackLink, EmptyState, StatusPill, btn } from "@/components/ui";

const COLORS = ["#1F6F4A", "#4B2E83", "#F59E0B", "#EF4444", "#10B981", "#3B82F6"];
// ponytail: fixed confetti layout so render stays pure; 24 pieces is plenty.
const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  dx: `${Math.round(Math.cos((i / 24) * Math.PI * 2) * (90 + (i % 4) * 30))}px`,
  dy: `${Math.round(Math.sin((i / 24) * Math.PI * 2) * (90 + (i % 3) * 35))}px`,
  color: COLORS[i % COLORS.length],
}));

export default function OrderDetailPage() {
  return (
    <Suspense>
      <OrderDetail />
    </Suspense>
  );
}

function OrderDetail() {
  const id = useSearchParams().get("id");
  const { orders, restaurants, bags, dropWindows, pickupSpots, advanceOrder, cancelOrder } = useAppStore();
  const now = useNow();
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("new")) return;
    params.delete("new");
    window.history.replaceState(null, "", `${window.location.pathname}?${params}`);
    const show = setTimeout(() => setCelebrate(true), 0);
    const hide = setTimeout(() => setCelebrate(false), 2200);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, []);

  const o = orders.find((x) => x.id === id);
  if (!o)
    return (
      <div className="space-y-4 p-4">
        <BackLink href="/student/orders">Orders</BackLink>
        <EmptyState icon="🧾" title="Order not found" />
      </div>
    );

  const r = restaurants.find((x) => x.id === o.restaurantId)!;
  const w = dropWindows.find((x) => x.id === o.dropWindowId)!;
  const spot = pickupSpots.find((x) => x.id === o.pickupSpotId)!;
  const reached = FLOW.indexOf(o.status);
  const stamp = (s: string) => o.statusHistory.filter((h) => h.status === s).at(-1)?.at;

  return (
    <div className="space-y-5 p-4 pb-28">
      <BackLink href="/student/orders">Orders</BackLink>
      <div className="flex items-center gap-3">
        <Avatar r={r} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-stone-500">Order {o.id}</p>
          <h1 className="text-xl font-extrabold">{r.name}</h1>
        </div>
        <StatusPill status={o.status} />
      </div>

      {o.status !== "cancelled" && o.status !== "collected" && (
        <section className={`rounded-3xl p-5 text-center text-white ${o.status === "delivered" ? "bg-brand" : "bg-accent"}`}>
          <p className="text-sm font-semibold opacity-90">Your pickup code</p>
          <p className="mt-1 text-6xl font-black tracking-[0.2em] tabular-nums" aria-label={`Pickup code ${o.pickupCode.split("").join(" ")}`}>{o.pickupCode}</p>
          <p className="mt-2 text-sm opacity-90">
            {o.status === "delivered" ? "It's at your pickup spot. Show this code." : `${w.label} at ${spot.name}`}
          </p>
        </section>
      )}

      {o.status === "delivered" && (
        <button className={btn("primary", "lg")} onClick={() => advanceOrder(o.id, "student")}>
          <Check className="size-5" aria-hidden /> I got it
        </button>
      )}

      {o.status === "cancelled" ? (
        <EmptyState icon="🚫" title="This order was cancelled">The bag went back on the shelf for someone else.</EmptyState>
      ) : (
        <ol className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70" aria-label="Order progress">
          {FLOW.map((s, i) => {
            const done = i <= reached;
            const at = stamp(s);
            return (
              <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
                {i < FLOW.length - 1 && <span className={`absolute top-7 left-[13px] h-[calc(100%-24px)] w-0.5 ${i < reached ? "bg-brand" : "bg-stone-200"}`} aria-hidden />}
                <span className={`z-10 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-brand text-white" : "bg-stone-100 text-stone-400 ring-1 ring-stone-200"} ${i === reached ? "ring-4 ring-brand/20" : ""}`}>
                  {done ? <Check className="size-4" aria-hidden /> : i + 1}
                </span>
                <div className="flex-1 pt-0.5">
                  <p className={done ? "font-semibold" : "text-stone-500"}>{STATUS_LABEL[s]}</p>
                  {at && <p className="text-xs text-stone-500">{fmtTime(at)}</p>}
                </div>
                <span className="sr-only">{done ? "done" : "pending"}</span>
              </li>
            );
          })}
        </ol>
      )}

      <section className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <div className="flex gap-3">
          <MapPin className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
          <div>
            <p className="font-semibold">{spot.name}</p>
            <p className="text-sm text-stone-600">{w.label} · arrives around {fmtTime(windowTime(w, now))}</p>
            <p className="mt-1 text-sm text-stone-600">{spot.instructions}</p>
          </div>
        </div>
      </section>

      <section className="space-y-1 rounded-2xl bg-white p-4 text-sm ring-1 ring-stone-200/70">
        {o.items.map((i) => (
          <div key={i.bagId} className="flex justify-between">
            <span>{i.qty}× {itemTitle(bags, i.bagId)}</span>
            <span>{money(i.qty * i.unitPrice)}</span>
          </div>
        ))}
        <div className="flex justify-between text-stone-600"><span>Delivery</span><span>{o.deliveryFee ? money(o.deliveryFee) : "Free"}</span></div>
        <div className="flex justify-between border-t border-stone-100 pt-1 font-bold"><span>Total</span><span>{money(o.total)}</span></div>
        <p className="pt-1 font-semibold text-brand">You saved {money(o.savings)}</p>
      </section>

      {canCancel(o) && (
        <button className={btn("danger", "lg")} onClick={() => cancelOrder(o.id)}>Cancel order</button>
      )}

      {celebrate && (
        <div className="pointer-events-none absolute inset-0 z-50 grid place-items-center bg-white/70 backdrop-blur-[2px]" role="status">
          <div className="relative grid place-items-center">
            {CONFETTI.map((c, i) => (
              <span
                key={i}
                className="absolute size-2.5 rounded-sm"
                style={{ background: c.color, animation: "confetti 1.1s ease-out forwards", ["--dx" as string]: c.dx, ["--dy" as string]: c.dy }}
              />
            ))}
            <span className="grid size-24 animate-pop place-items-center rounded-full bg-brand text-white shadow-xl">
              <Check className="size-12" strokeWidth={3} aria-hidden />
            </span>
            <p className="absolute top-28 animate-rise text-lg font-bold whitespace-nowrap text-brand-dark">Order placed!</p>
          </div>
        </div>
      )}
    </div>
  );
}
