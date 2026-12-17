"use client";
import Link from "next/link";
import { useState } from "react";
import { Bike, CheckCircle2, MapPin, PackageCheck } from "lucide-react";
import { useAppStore, useNow } from "@/store/useAppStore";
import { canDeliver, canPickUp, getBatches, isBatchDone, type Batch } from "@/lib/batching";
import { courierArrivesAt, fmtTime, isWindowOpen, todayStr } from "@/lib/time";
import { APP_NAME } from "@/config/brand";
import { LazyMap, type Pin } from "@/components/Map";
import { Avatar, EmptyState, Logo, StatusPill, btn } from "@/components/ui";

const key = (b: Pick<Batch, "dropWindowId" | "pickupSpotId">) => `${b.dropWindowId}|${b.pickupSpotId}`;

export default function OpsBoard() {
  const { orders, dropWindows, pickupSpots, restaurants, advanceBatch } = useAppStore();
  const now = useNow();
  const batches = getBatches(orders, todayStr(now));
  const [selected, setSelected] = useState<string | null>(null);
  const sel = batches.find((b) => key(b) === selected) ?? batches.find((b) => !isBatchDone(b)) ?? batches[0];

  const rById = Object.fromEntries(restaurants.map((r) => [r.id, r]));
  const spot = sel && pickupSpots.find((p) => p.id === sel.pickupSpotId)!;
  const stops = sel ? sel.restaurantIds.map((id) => rById[id]) : [];
  const pins: Pin[] = sel && spot
    ? [
        ...stops.map((r) => ({ id: r.id, lat: r.lat, lng: r.lng, glyph: r.emoji, label: r.name, kind: "restaurant" as const })),
        { id: spot.id, lat: spot.lat, lng: spot.lng, glyph: "📍", label: spot.name, kind: "spot" as const },
      ]
    : [];
  const route: [number, number][] = pins.map((p) => [p.lat, p.lng]);

  return (
    <div className="min-h-dvh">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-brand/10 bg-white/80 px-5 py-4 backdrop-blur">
        <div className="flex items-center gap-5">
          <Link href="/" aria-label={`${APP_NAME} home`}><Logo /></Link>
          <div className="flex items-center gap-2 border-l border-brand/15 pl-5">
            <Bike className="size-6 text-accent" aria-hidden />
            <h1 className="text-3xl">Ops · Tonight&apos;s drops</h1>
          </div>
        </div>
        <p className="text-sm font-semibold text-stone-600 tabular-nums">{fmtTime(now)} · {batches.length} batches · {batches.reduce((n, b) => n + b.orders.length, 0)} orders</p>
      </header>

      <div className="grid gap-6 p-5 xl:grid-cols-[1fr_380px]">
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {dropWindows.map((w) => {
            const col = batches.filter((b) => b.dropWindowId === w.id);
            return (
              <section key={w.id} className="rounded-2xl bg-brand/5 p-3" aria-labelledby={`col-${w.id}`}>
                <div className="mb-3 flex items-baseline justify-between px-1">
                  <h2 id={`col-${w.id}`} className="font-display text-2xl leading-none text-brand uppercase">{w.label}</h2>
                  <span className="text-xs font-semibold text-stone-500">{isWindowOpen(w, now) ? "Taking orders" : "Orders closed"}</span>
                </div>
                <p className="mb-3 px-1 text-xs text-stone-500">Courier at restaurants ~{fmtTime(courierArrivesAt(w, now))}</p>
                <div className="space-y-3">
                  {col.length === 0 && <p className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-sm text-stone-500">No orders yet</p>}
                  {col.map((b) => {
                    const s = pickupSpots.find((p) => p.id === b.pickupSpotId)!;
                    const done = isBatchDone(b);
                    const isSel = sel && key(sel) === key(b);
                    return (
                      <article key={key(b)} className={`rounded-xl bg-white p-3 shadow-sm ring-2 transition ${isSel ? "ring-accent" : "ring-transparent"} ${done ? "opacity-70" : ""}`}>
                        <button onClick={() => setSelected(key(b))} className="flex w-full items-start gap-2 text-left" aria-label={`Show route for ${s.name}`}>
                          <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold leading-snug">{s.name}</span>
                            <span className="text-xs text-stone-500">{b.orders.length} order{b.orders.length === 1 ? "" : "s"} · {s.area}</span>
                          </span>
                        </button>
                        <ul className="mt-3 space-y-1.5">
                          {b.restaurantIds.map((rid) => (
                            <li key={rid} className="flex items-center gap-2 text-sm">
                              <Avatar r={rById[rid]} size="sm" />
                              <span className="min-w-0 flex-1 truncate">{rById[rid].name}</span>
                              <span className="flex flex-wrap justify-end gap-1">
                                {b.orders.filter((o) => o.restaurantId === rid).map((o) => <StatusPill key={o.id} status={o.status} label={o.id} />)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3">
                          {done ? (
                            <p className="flex items-center gap-1.5 text-sm font-semibold text-brand"><CheckCircle2 className="size-4" aria-hidden /> Delivered</p>
                          ) : canDeliver(b) ? (
                            <button className={`${btn("primary", "sm")} w-full`} onClick={() => advanceBatch(b.dropWindowId, b.pickupSpotId, "delivered")}>Mark delivered</button>
                          ) : (
                            <button className={`${btn("accent", "sm")} w-full`} disabled={!canPickUp(b)} onClick={() => advanceBatch(b.dropWindowId, b.pickupSpotId, "picked_up")} title={canPickUp(b) ? "" : "Waiting on restaurants to pack every order"}>
                              <PackageCheck className="size-4" aria-hidden /> {canPickUp(b) ? "Mark picked up" : "Waiting on packing"}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <aside className="xl:sticky xl:top-5 xl:self-start">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-200/70">
            <h2 className="font-bold">Route</h2>
            {sel && spot ? (
              <>
                <p className="text-sm text-stone-600">{dropWindows.find((w) => w.id === sel.dropWindowId)?.label} → {spot.name}</p>
                <div className="mt-3"><LazyMap pins={pins} lines={[route]} className="h-80" /></div>
                <ol className="mt-3 space-y-1 text-sm">
                  {stops.map((r, i) => <li key={r.id}><span className="font-bold text-accent">{i + 1}.</span> {r.name} <span className="text-stone-500">· {r.address}</span></li>)}
                  <li><span className="font-bold text-accent">{stops.length + 1}.</span> Drop at {spot.name}</li>
                </ol>
              </>
            ) : (
              <div className="mt-3"><EmptyState icon="🗺️" title="No batches yet">Orders get grouped into drops here. Try “Simulate orders” on the demo page.</EmptyState></div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
