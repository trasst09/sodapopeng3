"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreditCard, Minus, Plus, Trash2 } from "lucide-react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { cutoffAt, fmtTime, isWindowOpen, isWindowReachable } from "@/lib/time";
import { money, priceOrder } from "@/lib/pricing";
import { PASS_NAME, PASS_PRICE } from "@/config/brand";
import { LazyMap } from "@/components/Map";
import { Avatar, BackLink, EmptyState, btn } from "@/components/ui";

export default function Checkout() {
  const router = useRouter();
  const { cart, bags, restaurants, dropWindows, pickupSpots, student, setCartQty, removeFromCart, placeOrder } = useAppStore();
  const now = useNow();
  const [windowId, setWindowId] = useState<string | null>(null);
  const [spotId, setSpotId] = useState(student.defaultPickupSpotId);
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const lines = cart.flatMap((c) => {
    const bag = bags.find((b) => b.id === c.bagId);
    return bag ? [{ ...c, bag }] : [];
  });
  if (placing) return null; // cart just emptied; we're navigating to the order
  if (!lines.length)
    return (
      <div className="space-y-4 p-4">
        <BackLink href="/student">Today</BackLink>
        <EmptyState icon="🛍️" title="Your cart is empty">
          <Link href="/student" className="font-semibold text-brand underline">Browse tonight&apos;s bags</Link>
        </EmptyState>
      </div>
    );

  const r = restaurants.find((x) => x.id === lines[0].bag.restaurantId)!;
  const windows = dropWindows.map((w) => {
    const open = isWindowOpen(w, now);
    const reachable = lines.every((l) => isWindowReachable(l.bag, w, now));
    return { w, ok: open && reachable, note: !open ? "Orders closed" : !reachable ? "Bag not ready in time" : `Order by ${fmtTime(cutoffAt(w, now))}` };
  });
  const chosen = windows.find((x) => x.w.id === windowId && x.ok)?.w.id ?? windows.find((x) => x.ok)?.w.id;
  const items = lines.map((l) => ({ bagId: l.bagId, qty: l.qty, unitPrice: l.bag.price, originalUnitPrice: l.bag.originalPrice }));
  const p = priceOrder(items, student.hasPass);

  const submit = () => {
    if (!chosen) return setError("No drop windows are open for this cart.");
    const res = placeOrder(chosen, spotId);
    if (!res.ok) return setError(res.error);
    setPlacing(true);
    router.push(`/student/orders/view?id=${res.order.id}&new=1`);
  };

  return (
    <div className="space-y-6 p-4 pb-8">
      <div>
        <BackLink href="/student">Keep browsing</BackLink>
        <h1 className="mt-2 text-2xl font-extrabold">Checkout</h1>
      </div>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Avatar r={r} size="sm" />
          <p className="font-semibold">{r.name}</p>
        </div>
        <ul className="divide-y divide-stone-100">
          {lines.map((l) => (
            <li key={l.bagId} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{l.bag.title}</p>
                <p className="text-sm text-stone-500">{money(l.bag.price)} each</p>
              </div>
              <div className="flex items-center rounded-lg ring-1 ring-stone-300">
                <button aria-label={`Fewer ${l.bag.title}`} className="p-1.5" onClick={() => setCartQty(l.bagId, l.qty - 1)}><Minus className="size-4" /></button>
                <span className="w-6 text-center font-semibold tabular-nums">{l.qty}</span>
                <button aria-label={`More ${l.bag.title}`} className="p-1.5 disabled:opacity-30" disabled={l.qty >= l.bag.quantityLeft} onClick={() => setCartQty(l.bagId, l.qty + 1)}><Plus className="size-4" /></button>
              </div>
              <button aria-label={`Remove ${l.bag.title}`} className="p-1.5 text-stone-400 hover:text-red-600" onClick={() => removeFromCart(l.bagId)}><Trash2 className="size-4" /></button>
            </li>
          ))}
        </ul>
      </section>

      <fieldset>
        <legend className="font-bold">Drop time</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {windows.map(({ w, ok, note }) => (
            <label key={w.id} className={`relative rounded-xl p-3 ring-2 transition ${!ok ? "cursor-not-allowed bg-stone-100 text-stone-400 ring-transparent" : chosen === w.id ? "cursor-pointer bg-brand-soft ring-brand" : "cursor-pointer bg-white ring-stone-200 hover:ring-stone-300"}`}>
              <input type="radio" name="window" className="sr-only" value={w.id} disabled={!ok} checked={chosen === w.id} onChange={() => setWindowId(w.id)} />
              <span className="block font-semibold">{w.label}</span>
              <span className="text-xs">{note}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-bold">Pickup spot</legend>
        <div className="mt-2 space-y-2">
          {pickupSpots.map((s) => (
            <label key={s.id} className={`flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-2 ${spotId === s.id ? "bg-accent-soft ring-accent" : "bg-white ring-stone-200 hover:ring-stone-300"}`}>
              <input type="radio" name="spot" value={s.id} checked={spotId === s.id} onChange={() => setSpotId(s.id)} className="mt-1 accent-accent" />
              <span>
                <span className="block font-semibold">{s.name}</span>
                <span className="text-xs text-stone-600">{s.area}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="mt-3">
          <LazyMap
            className="h-44"
            pins={pickupSpots.map((s) => ({ id: s.id, lat: s.lat, lng: s.lng, glyph: "📍", label: s.name, kind: "spot", dim: s.id !== spotId }))}
            onPinClick={setSpotId}
          />
        </div>
      </fieldset>

      <section className="space-y-2 rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <Row label="Subtotal" value={money(p.subtotal)} />
        <Row label="Delivery" value={student.hasPass ? `Free with ${PASS_NAME}` : money(p.deliveryFee)} />
        {!student.hasPass && <p className="text-xs text-accent">Free with {PASS_NAME} ({money(PASS_PRICE)}/mo) — turn it on in Profile.</p>}
        <div className="border-t border-stone-100 pt-2">
          <Row label={<span className="font-bold">Total</span>} value={<span className="text-lg font-extrabold">{money(p.total)}</span>} />
        </div>
        <p className="rounded-xl bg-brand-soft px-3 py-2 text-center font-bold text-brand-dark">You&apos;re saving {money(p.savings)} 🎉</p>
      </section>

      <div className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
        <CreditCard className="size-6 text-accent" aria-hidden />
        <div className="flex-1">
          <p className="font-semibold">Husky Card ••• 4417</p>
          <p className="text-xs text-stone-500">Demo payment. Nothing is charged.</p>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

      <button className={btn("primary", "lg")} onClick={submit} disabled={!chosen}>
        {chosen ? `Place order · ${money(p.total)}` : "No drops open for this cart"}
      </button>
    </div>
  );
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <span className="text-stone-600">{label}</span>
      <span>{value}</span>
    </div>
  );
}
