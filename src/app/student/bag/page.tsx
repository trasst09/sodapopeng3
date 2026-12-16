"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Gift, Minus, Plus, Star, Users } from "lucide-react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { availableWindows, bagAvailability, fmtHM, fmtTime } from "@/lib/time";
import { discountPercent, money, round2 } from "@/lib/pricing";
import { Avatar, BackLink, DietaryTags, EmptyState, btn } from "@/components/ui";

export default function BagDetailPage() {
  return (
    <Suspense>
      <BagDetail />
    </Suspense>
  );
}

function BagDetail() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { bags, restaurants, dropWindows, cart, addToCart } = useAppStore();
  const now = useNow();
  const [qty, setQty] = useState(1);
  const [conflict, setConflict] = useState(false);

  const bag = bags.find((b) => b.id === id);
  const r = restaurants.find((x) => x.id === bag?.restaurantId);
  if (!bag || !r)
    return (
      <div className="space-y-4 p-4">
        <BackLink href="/student">Today</BackLink>
        <EmptyState icon="🫙" title="This bag is gone">It may have been removed by the restaurant.</EmptyState>
      </div>
    );

  const avail = bagAvailability(bag, dropWindows, now);
  const inCart = cart.find((c) => c.bagId === bag.id)?.qty ?? 0;
  const max = Math.max(0, bag.quantityLeft - inCart);
  const q = Math.min(qty, Math.max(1, max));
  const windows = availableWindows(bag, dropWindows, now);
  const cartRestaurant = restaurants.find((x) => x.id === bags.find((b) => b.id === cart[0]?.bagId)?.restaurantId);

  const add = (replace = false) => {
    if (addToCart(bag.id, q, { replace }) === "other-restaurant") return setConflict(true);
    router.push("/student");
  };

  return (
    <div>
      <div className="bg-brand-soft px-4 pt-4 pb-6">
        <BackLink href="/student">Today</BackLink>
        <div className="mt-4 flex items-center gap-3">
          <Avatar r={r} size="lg" />
          <div>
            <p className="font-semibold">{r.name}</p>
            <p className="flex items-center gap-1 text-sm text-stone-600">
              <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden /> {r.rating.toFixed(1)} · {r.cuisine} · {r.address}
            </p>
          </div>
        </div>
      </div>

      <div className="-mt-3 space-y-5 rounded-t-3xl bg-cream px-4 pt-5">
        <div>
          {bag.type === "surprise" && (
            <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
              <Gift className="size-3.5" aria-hidden /> Surprise bag
            </span>
          )}
          <h1 className="text-2xl font-extrabold leading-tight">{bag.title}</h1>
          <p className="mt-2 text-stone-700">{bag.description}</p>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-white p-4 ring-1 ring-stone-200/70">
          <div>
            <p className="text-3xl font-extrabold text-brand">{money(bag.price)}</p>
            <p className="text-sm text-stone-500"><span className="line-through">{money(bag.originalPrice)}</span> · save {money(round2(bag.originalPrice - bag.price))}</p>
          </div>
          <span className="rounded-xl bg-brand px-3 py-2 text-2xl font-extrabold text-white">-{discountPercent(bag)}%</span>
        </div>

        {bag.contentsHint?.length ? (
          <section>
            <h2 className="font-bold">What might be inside</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {bag.contentsHint.map((c) => (
                <li key={c} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-stone-200">{c}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-white p-3 ring-1 ring-stone-200/70">
            <dt className="text-stone-500">Servings</dt>
            <dd className="flex items-center gap-1 font-semibold"><Users className="size-4" aria-hidden /> About {bag.servings}</dd>
          </div>
          <div className="rounded-xl bg-white p-3 ring-1 ring-stone-200/70">
            <dt className="text-stone-500">Ready at</dt>
            <dd className="font-semibold">{fmtTime(bag.readyAt)}</dd>
          </div>
          <div className="col-span-2 rounded-xl bg-white p-3 ring-1 ring-stone-200/70">
            <dt className="text-stone-500">Drops it can make</dt>
            <dd className="font-semibold">{windows.length ? windows.map((w) => fmtHM(w.time)).join(" · ") : "None left tonight"}</dd>
          </div>
        </dl>

        <DietaryTags tags={bag.dietaryTags} />

        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Packed fresh from today&apos;s kitchen. The restaurant decides what&apos;s safe to sell, and it should be eaten tonight.
        </p>
      </div>

      <div className="sticky bottom-0 z-20 mt-6 border-t border-stone-200 bg-white p-4">
        {avail !== "available" ? (
          <button className={btn("primary", "lg")} disabled>{avail === "sold_out" ? "Sold out for tonight" : "Too late for today's drops"}</button>
        ) : max === 0 ? (
          <button className={btn("primary", "lg")} disabled>All {bag.quantityLeft} are in your cart</button>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-xl ring-1 ring-stone-300">
              <button aria-label="Fewer" className="p-3 disabled:opacity-30" disabled={q <= 1} onClick={() => setQty(q - 1)}><Minus className="size-5" /></button>
              <span className="w-8 text-center text-lg font-bold tabular-nums" aria-live="polite">{q}</span>
              <button aria-label="More" className="p-3 disabled:opacity-30" disabled={q >= max} onClick={() => setQty(q + 1)}><Plus className="size-5" /></button>
            </div>
            <button className={btn("primary", "lg")} onClick={() => add()}>Add · {money(q * bag.price)}</button>
          </div>
        )}
      </div>

      {conflict && (
        <div className="absolute inset-0 z-40 flex items-end bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="conflict-title">
          <div className="w-full animate-rise rounded-3xl bg-white p-5 shadow-xl">
            <h2 id="conflict-title" className="text-lg font-bold">Start a new cart?</h2>
            <p className="mt-1 text-stone-600">
              Your cart has bags from {cartRestaurant?.name ?? "another restaurant"}. Orders come from one restaurant at a time.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button className={btn("ghost")} onClick={() => setConflict(false)} autoFocus>Keep cart</button>
              <button className={btn("primary")} onClick={() => add(true)}>Start new cart</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
